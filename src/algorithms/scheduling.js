export const ALGO_INFO = {
  FCFS:     { label: 'FCFS',     full: 'First Come First Serve',         preemptive: false },
  SJF:      { label: 'SJF',      full: 'Shortest Job First',             preemptive: false },
  SRTF:     { label: 'SRTF',     full: 'Shortest Remaining Time First',  preemptive: true  },
  RR:       { label: 'RR',       full: 'Round Robin',                    preemptive: true  },
  PRIORITY: { label: 'PRIORITY', full: 'Priority Scheduling',            preemptive: false },
  MLFQ:     { label: 'MLFQ',     full: 'Multi-Level Feedback Queue',     preemptive: true  },
}

function metrics(procs, gantt) {
  const n = procs.length
  const totalTime = gantt.at(-1)?.end ?? 0
  const busy = gantt.filter(g => g.pid !== 'IDLE').reduce((s,g) => s+(g.end-g.start), 0)
  const wt = {}, tat = {}
  procs.forEach(p => {
    const last = gantt.filter(g => g.pid === p.id).at(-1)
    const comp = last ? last.end : 0
    tat[p.id] = comp - p.arrivalTime
    wt[p.id]  = tat[p.id] - p.burstTime
  })
  const avgWt  = Object.values(wt).reduce((a,b)=>a+b,0) / n
  const avgTat = Object.values(tat).reduce((a,b)=>a+b,0) / n
  const cpuUtil = totalTime ? (busy/totalTime)*100 : 0
  const throughput = totalTime ? n/totalTime : 0
  return { wt, tat, avgWt, avgTat, cpuUtil, throughput, totalTime }
}

function nextArrival(procs) {
  const undone = procs.filter(p => !p.done)
  return undone.length ? Math.min(...undone.map(p=>p.arrivalTime)) : Infinity
}

// FCFS
export function fcfs(procs) {
  const sorted = [...procs].sort((a,b)=>a.arrivalTime-b.arrivalTime)
  const gantt = []; let t = 0
  for (const p of sorted) {
    if (t < p.arrivalTime) { gantt.push({ pid:'IDLE', start:t, end:p.arrivalTime }); t=p.arrivalTime }
    gantt.push({ pid:p.id, start:t, end:t+p.burstTime, color:p.color }); t+=p.burstTime
  }
  return { gantt, ...metrics(procs, gantt) }
}

// SJF non-preemptive
export function sjf(procs) {
  const ps = procs.map(p=>({...p, done:false}))
  const gantt = []; let t=0; let done=0
  while (done < ps.length) {
    const avail = ps.filter(p=>!p.done && p.arrivalTime<=t)
    if (!avail.length) { const na=nextArrival(ps); gantt.push({pid:'IDLE',start:t,end:na}); t=na; continue }
    avail.sort((a,b)=>a.burstTime-b.burstTime)
    const p=avail[0]; gantt.push({pid:p.id,start:t,end:t+p.burstTime,color:p.color}); t+=p.burstTime; p.done=true; done++
  }
  return { gantt, ...metrics(procs, gantt) }
}

// SRTF preemptive
export function srtf(procs) {
  const ps = procs.map(p=>({...p, rem:p.burstTime, done:false}))
  const gantt=[]; let t=0; let done=0; let lastPid=null
  while (done < ps.length) {
    const avail = ps.filter(p=>!p.done && p.arrivalTime<=t)
    if (!avail.length) { const na=nextArrival(ps); if(lastPid!=='IDLE') gantt.push({pid:'IDLE',start:t,end:na}); else gantt.at(-1).end=na; t=na; lastPid='IDLE'; continue }
    avail.sort((a,b)=>a.rem-b.rem)
    const p=avail[0]
    if (lastPid!==p.id) gantt.push({pid:p.id,start:t,end:t+1,color:p.color}); else gantt.at(-1).end=t+1
    p.rem--; if(!p.rem){p.done=true;done++} t++; lastPid=p.id
  }
  // merge same adjacent
  return { gantt: mergeSame(gantt), ...metrics(procs, mergeSame(gantt)) }
}

// Round Robin
export function rr(procs, q=4) {
  const ps=[...procs].map(p=>({...p,rem:p.burstTime,done:false})).sort((a,b)=>a.arrivalTime-b.arrivalTime)
  const gantt=[]; let t=0; let idx=0; let done=0; const queue=[]
  while(idx<ps.length && ps[idx].arrivalTime<=t) queue.push(ps[idx++])
  while(done<ps.length) {
    if(!queue.length) { const na=nextArrival(ps.filter(p=>!p.done)); gantt.push({pid:'IDLE',start:t,end:na}); t=na; while(idx<ps.length && ps[idx].arrivalTime<=t) queue.push(ps[idx++]); continue }
    const p=queue.shift(); const exec=Math.min(q,p.rem)
    gantt.push({pid:p.id,start:t,end:t+exec,color:p.color}); t+=exec; p.rem-=exec
    while(idx<ps.length && ps[idx].arrivalTime<=t) queue.push(ps[idx++])
    if(p.rem>0) queue.push(p); else {p.done=true;done++}
  }
  return { gantt, ...metrics(procs, gantt) }
}

// Priority non-preemptive
export function priority(procs) {
  const ps=procs.map(p=>({...p,done:false}))
  const gantt=[]; let t=0; let done=0
  while(done<ps.length) {
    const avail=ps.filter(p=>!p.done&&p.arrivalTime<=t)
    if(!avail.length){const na=nextArrival(ps); gantt.push({pid:'IDLE',start:t,end:na}); t=na; continue}
    avail.sort((a,b)=>(a.priority||999)-(b.priority||999))
    const p=avail[0]; gantt.push({pid:p.id,start:t,end:t+p.burstTime,color:p.color}); t+=p.burstTime; p.done=true; done++
  }
  return { gantt, ...metrics(procs, gantt) }
}

// MLFQ — 3 queues: RR(q=4), RR(q=8), FCFS
export function mlfq(procs) {
  const QS=[4,8,Infinity]
  const ps=procs.map(p=>({...p,rem:p.burstTime,ql:0,done:false})).sort((a,b)=>a.arrivalTime-b.arrivalTime)
  const qs=[[],[],[]]
  let t=0,idx=0,done=0
  while(idx<ps.length && ps[idx].arrivalTime<=t) qs[0].push(ps[idx++])
  const gantt=[]; let iters=0
  while(done<ps.length && iters<10000) {
    iters++
    let found=false
    for(let qi=0;qi<3;qi++) {
      if(!qs[qi].length) continue
      found=true
      const p=qs[qi].shift(); const q=QS[qi]; const exec=Math.min(q===Infinity?p.rem:q, p.rem)
      gantt.push({pid:p.id,start:t,end:t+exec,color:p.color,ql:qi}); t+=exec; p.rem-=exec
      while(idx<ps.length && ps[idx].arrivalTime<=t) qs[0].push(ps[idx++])
      if(p.rem>0) { const nq=Math.min(qi+1,2); p.ql=nq; qs[nq].push(p) }
      else {p.done=true;done++}
      break
    }
    if(!found) {
      if(idx<ps.length){const na=ps[idx].arrivalTime; gantt.push({pid:'IDLE',start:t,end:na}); t=na; while(idx<ps.length&&ps[idx].arrivalTime<=t) qs[0].push(ps[idx++])}
      else break
    }
  }
  const mg=mergeSame(gantt)
  return { gantt:mg, ...metrics(procs, mg) }
}

function mergeSame(gantt) {
  const out=[]
  for(const g of gantt) {
    if(out.length && out.at(-1).pid===g.pid) out.at(-1).end=g.end
    else out.push({...g})
  }
  return out
}

export function runAlgo(algo, procs, q=4) {
  if(!procs?.length) return null
  switch(algo) {
    case 'FCFS': return fcfs(procs)
    case 'SJF':  return sjf(procs)
    case 'SRTF': return srtf(procs)
    case 'RR':   return rr(procs,q)
    case 'PRIORITY': return priority(procs)
    case 'MLFQ': return mlfq(procs)
    default: return fcfs(procs)
  }
}

export function randomProcs(n=5, colors) {
  return Array.from({length:n},(_,i)=>({
    id:`P${i+1}`,
    arrivalTime: Math.floor(Math.random()*8),
    burstTime: Math.floor(Math.random()*9)+2,
    priority: Math.floor(Math.random()*5)+1,
    color: colors[i % colors.length],
  }))
}
