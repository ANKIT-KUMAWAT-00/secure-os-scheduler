import React, { useState, useRef, useEffect } from 'react'

import { useStore, COLORS } from "../../store/useStore";
import { runAlgo, randomProcs, ALGO_INFO } from "../../algorithms/scheduling";
import { ProgressBar, MetricCard } from "../../components/UI";

export default function SimTab() {
  const ALGOS = Object.keys(ALGO_INFO);   // ✅ ADD THIS LINE HERE
  const { processes, setProcesses, clearProcesses, algo, setAlgo, quantum, setQuantum,
          result, setResult, animStep, setAnimStep, running, setRunning, paused, setPaused,
          log, nextColor, addProcess, removeProcess } = useStore()


  const [inputMode, setInputMode] = useState('AUTO')
  const [form, setForm] = useState({ pid:'', at:'', bt:'', pri:'' })
  const [formErr, setFormErr] = useState('')
  const ivRef = useRef(null)
  const stepRef = useRef(0)

  useEffect(() => {
    if (!processes.length) {
      const procs = randomProcs(5, COLORS)
      setProcesses(procs)
      log('5 processes auto-generated', 'system')
    }
  }, [])

  const stop = () => { clearInterval(ivRef.current); ivRef.current=null; setRunning(false); setPaused(false) }
  const reset = () => { stop(); setAnimStep(0); stepRef.current=0; setResult(null); log('Simulation reset','warn') }

  const run = () => {
    if (!processes.length) { log('ERROR: No processes','error'); return }
    stop()
    log(`━━━ ${algo} ${algo==='RR'?`(Q=${quantum})`:''} ━━━`, 'system')
    const res = runAlgo(algo, processes, quantum)
    if (!res) return
    setResult(res)
    setAnimStep(0); stepRef.current=0
    setRunning(true); setPaused(false)

    log(`Avg WT: ${res.avgWt.toFixed(2)} | Avg TAT: ${res.avgTat.toFixed(2)} | CPU: ${res.cpuUtil.toFixed(1)}%`, 'success')

    ivRef.current = setInterval(() => {
      stepRef.current++
      const s = stepRef.current
      setAnimStep(s)
      const b = res.gantt[s-1]
      if (b) {
        if (b.pid==='IDLE') log(`[t=${b.start}→${b.end}] CPU IDLE`, 'system')
        else if (s>1 && res.gantt[s-2].pid!==b.pid && res.gantt[s-2].pid!=='IDLE')
          log(`[t=${b.start}] CONTEXT SWITCH → ${b.pid}`, 'context')
        else log(`[t=${b.start}→${b.end}] EXECUTING ${b.pid} (dur=${b.end-b.start})`, 'info')
      }
      if (s >= res.gantt.length) { stop(); log('━━━ SIMULATION COMPLETE ━━━','success') }
    }, 400)
  }

  const togglePause = () => {
    if (!result) return
    if (paused) {
      // resume
      setPaused(false); setRunning(true)
      ivRef.current = setInterval(() => {
        stepRef.current++
        setAnimStep(stepRef.current)
        if (stepRef.current >= result.gantt.length) stop()
      }, 400)
    } else {
      clearInterval(ivRef.current); setPaused(true); setRunning(false)
    }
  }

  const handleAdd = () => {
    if (!form.pid||form.at===''||form.bt===''){setFormErr('PID, AT, BT required');return}
    if (processes.find(p=>p.id===form.pid.toUpperCase())){setFormErr('PID exists');return}
    addProcess({ id:form.pid.toUpperCase(), arrivalTime:+form.at, burstTime:+form.bt, priority:+form.pri||1, color:nextColor() })
    log(`Process ${form.pid.toUpperCase()} added | AT=${form.at} BT=${form.bt}`, 'info')
    setForm({pid:'',at:'',bt:'',pri:''}); setFormErr('')
  }

  // Render gantt
  const ganttSlice = result ? result.gantt.slice(0, animStep) : []
  const totalTime = result?.totalTime || 1

  return (
    <div style={{ display:'grid', gridTemplateColumns:'260px 1fr', gap:0, height:'100%', overflow:'hidden' }}>

      {/* ── LEFT SIDEBAR — Process input ── */}
      <div style={{ borderRight:'1px solid var(--green-dark)', display:'flex', flexDirection:'column', overflow:'hidden' }}>
        <div className="panel-header">[ PROCESS_INPUT ]</div>
        <div style={{ flex:1, overflowY:'auto', padding:14, display:'flex', flexDirection:'column', gap:12 }}>

          {/* Mode toggle */}
          <div style={{ display:'flex', gap:0 }}>
            {['AUTO','MANUAL'].map(m=>(
              <button key={m} onClick={()=>setInputMode(m)} style={{
                flex:1, padding:'6px', fontSize:9, fontFamily:'JetBrains Mono', cursor:'pointer',
                border:`1px solid ${inputMode===m?'var(--green)':'var(--green-dark)'}`,
                background:inputMode===m?'rgba(0,255,65,0.08)':'transparent',
                color:inputMode===m?'var(--green)':'var(--green-dark)',
                letterSpacing:1, fontWeight:inputMode===m?700:400, transition:'all 0.15s'
              }}>{m}</button>
            ))}
          </div>

          {inputMode==='AUTO' && (
            <button className="btn btn-amber btn-full btn-sm" onClick={()=>{
              clearProcesses(); reset()
              const procs=randomProcs(Math.floor(Math.random()*4)+4,COLORS)
              setProcesses(procs); log(`AUTO: ${procs.length} processes generated`,'system')
            }}>⚡ GENERATE PROCESSES</button>
          )}

          {inputMode==='MANUAL' && (
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {[{k:'pid',lbl:'PROCESS ID',ph:'P6'},{k:'at',lbl:'ARRIVAL TIME',ph:'0',t:'number'},{k:'bt',lbl:'BURST TIME',ph:'5',t:'number'},{k:'pri',lbl:'PRIORITY (1=high)',ph:'1',t:'number'}].map(f=>(
                <div key={f.k}>
                  <label className="input-label">{f.lbl}:</label>
                  <input className="input" style={{fontSize:11}} type={f.t||'text'} placeholder={f.ph}
                    value={form[f.k]} onChange={e=>setForm(p=>({...p,[f.k]:e.target.value}))} />
                </div>
              ))}
              {formErr && <div style={{color:'var(--red)',fontSize:9}}>{formErr}</div>}
              <button className="btn btn-green btn-full btn-sm" onClick={handleAdd}>+ ADD PROCESS</button>
              <button className="btn btn-red btn-full btn-sm" onClick={()=>{clearProcesses();reset();log('All cleared','warn')}}>CLEAR ALL</button>
            </div>
          )}

          {/* Process table */}
          <div>
            <div style={{fontSize:9,color:'var(--green-dark)',marginBottom:6,letterSpacing:2}}>PROCESS TABLE ({processes.length})</div>
            <div style={{overflowX:'auto'}}>
              <table className="htable">
                <thead><tr><th>PID</th><th>AT</th><th>BT</th><th>PRI</th><th>✕</th></tr></thead>
                <tbody>
                  {processes.map((p,i)=>(
                    <tr key={p.id}>
                      <td><span style={{color:p.color,fontWeight:700,display:'flex',alignItems:'center',gap:4,justifyContent:'center'}}>
                        <span style={{width:6,height:6,borderRadius:'50%',background:p.color,flexShrink:0,display:'inline-block'}}/>
                        {p.id}
                      </span></td>
                      <td>{p.arrivalTime}</td><td>{p.burstTime}</td><td>{p.priority}</td>
                      <td><button onClick={()=>{removeProcess(p.id);log(`${p.id} removed`,'warn')}}
                        style={{background:'none',border:'none',color:'var(--red)',cursor:'pointer',fontSize:11,fontFamily:'JetBrains Mono'}}>✕</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Algo */}
          <div>
            <div style={{fontSize:9,color:'var(--green-dark)',marginBottom:6,letterSpacing:2}}>ALGORITHM:</div>
            <div style={{display:'flex',flexWrap:'wrap',gap:4}}>
              {ALGOS.map(a=>(
                <div key={a} className={`algo-pill ${algo===a?'active':''}`}
                  onClick={()=>{setAlgo(a);log(`Algorithm: ${a}`,'info')}}>{a}</div>
              ))}
            </div>
            {algo==='RR' && (
              <div style={{display:'flex',alignItems:'center',gap:8,marginTop:8}}>
                <span style={{fontSize:9,color:'var(--green-dim)'}}>QUANTUM:</span>
                <input className="input" type="number" min="1" max="20" style={{width:60,fontSize:11,textAlign:'center'}}
                  value={quantum} onChange={e=>setQuantum(+e.target.value||1)} />
              </div>
            )}
            <div style={{fontSize:9,color:'var(--green-dark)',marginTop:4}}>{ALGO_INFO[algo]?.full}</div>
          </div>

          {/* Run controls */}
          <div style={{display:'flex',flexDirection:'column',gap:6}}>
            <button className="btn btn-green btn-full" style={{fontSize:11}} onClick={run} disabled={running&&!paused}>
              {running&&!paused?'▶ RUNNING...':'▶ RUN SIMULATION'}
            </button>
            <div style={{display:'flex',gap:6}}>
              <button className="btn btn-amber" style={{flex:1,fontSize:10}} onClick={togglePause} disabled={!running&&!paused}>
                {paused?'▶ RESUME':'⏸ PAUSE'}
              </button>
              <button className="btn btn-red" style={{flex:1,fontSize:10}} onClick={reset}>↺ RESET</button>
            </div>
          </div>
        </div>
      </div>

      {/* ── RIGHT — Gantt + Queue + Metrics ── */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
        {/* Gantt */}
        <div style={{ padding:'14px 16px', borderBottom:'1px solid var(--green-dark)', flexShrink:0 }}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10}}>
            <span style={{fontSize:9,color:'var(--green-dim)',letterSpacing:2}}>[ GANTT CHART :: {algo}{algo==='RR'?` Q=${quantum}`:''} ]</span>
            {result && <span style={{fontSize:9,color:'var(--green-dark)'}}>{animStep}/{result.gantt.length} BLOCKS</span>}
          </div>

          {/* Gantt visual */}
          <div style={{ border:'1px solid var(--green-dark)', background:'#000', padding:'10px 0', marginBottom:8, overflowX:'auto' }}>
            {!result && (
              <div style={{height:40,display:'flex',alignItems:'center',justifyContent:'center',color:'var(--green-dark)',fontSize:10}}>
                RUN SIMULATION TO SEE GANTT CHART
              </div>
            )}
            {result && (
              <div style={{ minWidth:'max-content', padding:'0 12px' }}>
                {/* Blocks row */}
                <div className="gantt-row">
                  {ganttSlice.map((b,i)=>{
                    const w = Math.max(((b.end-b.start)/totalTime)*800, 20)
                    return (
                      <div key={i} className={`gantt-block ${b.pid==='IDLE'?'gantt-idle':''}`}
                        style={{ width:w, background:b.pid==='IDLE'?undefined:b.color, flexShrink:0 }}>
                        {b.pid}
                      </div>
                    )
                  })}
                  {running && <div style={{width:2,background:'var(--green)',boxShadow:'0 0 8px var(--green)',flexShrink:0}} />}
                </div>
                {/* Time axis */}
                <div style={{display:'flex',position:'relative',height:18,minWidth:'max-content'}}>
                  {result.gantt.slice(0,animStep+1).map((b,i)=>{
                    const left = (b.start/totalTime)*800
                    return (
                      <div key={i} style={{position:'absolute',left:12+left,fontSize:8,color:'var(--green-dark)',transform:'translateX(-50%)'}}>{b.start}</div>
                    )
                  })}
                  {ganttSlice.length>0 && (
                    <div style={{position:'absolute',left:12+(ganttSlice.at(-1).end/totalTime)*800,fontSize:8,color:'var(--green-dim)',transform:'translateX(-50%)'}}>
                      {ganttSlice.at(-1).end}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Ready queue */}
          {result && (
            <div style={{display:'flex',gap:6,alignItems:'center',flexWrap:'wrap'}}>
              <span style={{fontSize:9,color:'var(--green-dark)'}}>QUEUE:</span>
              {processes.map(p=>{
                const active = ganttSlice.at(-1)?.pid===p.id
                return (
                  <div key={p.id} style={{
                    padding:'2px 8px', border:`1px solid ${active?p.color:'var(--green-dark)'}`,
                    color:active?p.color:'var(--green-dark)', fontSize:9, fontWeight:active?800:400,
                    background:active?`${p.color}15`:undefined, transition:'all 0.2s'
                  }}>{active?'▶ ':''}{p.id}</div>
                )
              })}
              {ganttSlice.length>0 && (
                <span style={{fontSize:9,color:'var(--amber)',marginLeft:8,fontWeight:700}}>
                  → EXECUTING: {ganttSlice.at(-1)?.pid} @ t={ganttSlice.at(-1)?.end}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Metrics */}
        {result && (
          <div style={{ padding:'14px 16px', borderBottom:'1px solid var(--green-dark)', flexShrink:0 }}>
            <div style={{fontSize:9,color:'var(--green-dark)',marginBottom:10,letterSpacing:2}}>PERFORMANCE METRICS:</div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:10}}>
              <MetricCard label="AVG WAIT TIME" value={result.avgWt.toFixed(2)} unit="units" color="var(--amber)" />
              <MetricCard label="AVG TURNAROUND" value={result.avgTat.toFixed(2)} unit="units" color="var(--cyan)" />
              <MetricCard label="CPU UTILIZATION" value={`${result.cpuUtil.toFixed(1)}%`} unit="efficiency" color="var(--green)" />
              <MetricCard label="THROUGHPUT" value={result.throughput.toFixed(3)} unit="proc/unit" color="var(--red)" />
            </div>
          </div>
        )}

        {/* Per-process metrics table */}
        {result && (
          <div style={{ flex:1, overflowY:'auto', padding:'14px 16px' }}>
            <div style={{fontSize:9,color:'var(--green-dark)',marginBottom:8,letterSpacing:2}}>PER-PROCESS METRICS:</div>
            <table className="htable">
              <thead><tr><th>PID</th><th>ARRIVAL</th><th>BURST</th><th>COMPLETION</th><th>WAIT TIME</th><th>TURNAROUND</th><th>STATUS</th></tr></thead>
              <tbody>
                {processes.map(p=>{
                  const comp = result.gantt.filter(g=>g.pid===p.id).at(-1)?.end || 0
                  const wt = result.wt[p.id] ?? '-'
                  const tat = result.tat[p.id] ?? '-'
                  const shown = result.gantt.slice(0,animStep).some(g=>g.pid===p.id)
                  return (
                    <tr key={p.id}>
                      <td><span style={{color:p.color,fontWeight:700}}>{p.id}</span></td>
                      <td>{p.arrivalTime}</td>
                      <td>{p.burstTime}</td>
                      <td>{shown?comp:'-'}</td>
                      <td style={{color:shown?'var(--amber)':undefined}}>{shown?wt:'-'}</td>
                      <td style={{color:shown?'var(--cyan)':undefined}}>{shown?tat:'-'}</td>
                      <td><span style={{color:shown?'var(--green)':'var(--green-dark)',fontSize:9}}>{shown?'✓ DONE':'PENDING'}</span></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {!result && (
          <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',color:'var(--green-dark)',fontSize:10,letterSpacing:2}}>
            SELECT AN ALGORITHM AND CLICK RUN
          </div>
        )}
      </div>
    </div>
  )
}
