import React, { useEffect, useRef } from 'react'
import { useStore } from '../../store/useStore'
import { Chart, registerables } from 'chart.js'
Chart.register(...registerables)

const CHART_DEFAULTS = {
  responsive: true, maintainAspectRatio: false,
  animation: { duration: 700 },
  plugins: { legend: { labels: { color:'#00aa2b', font:{ family:'JetBrains Mono', size:10 }, boxWidth:12 } } },
  scales: {
    x: { ticks:{ color:'#004420', font:{family:'JetBrains Mono',size:9} }, grid:{ color:'rgba(0,51,16,0.3)' }, border:{ color:'#003310' } },
    y: { ticks:{ color:'#004420', font:{family:'JetBrains Mono',size:9} }, grid:{ color:'rgba(0,51,16,0.3)' }, border:{ color:'#003310' }, beginAtZero:true },
  }
}

function HChart({ id, type, data, height=200 }) {
  const ref = useRef(null)
  const inst = useRef(null)
  useEffect(() => {
    if (!ref.current) return
    inst.current?.destroy()
    inst.current = new Chart(ref.current, { type, data, options: type==='doughnut'
      ? { ...CHART_DEFAULTS, scales:undefined, plugins:{ legend:{ labels:{ color:'#00aa2b', font:{family:'JetBrains Mono',size:10} } } } }
      : CHART_DEFAULTS })
    return () => inst.current?.destroy()
  }, [data])
  return <div style={{ height }}><canvas ref={ref} /></div>
}

export default function AnalyticsTab() {
  const { processes, result, algo, quantum } = useStore()

  if (!result || !processes.length) {
    return (
      <div style={{ height:'100%', display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:16 }}>
        <div style={{ fontSize:32, color:'var(--green-dark)' }}>📊</div>
        <div style={{ fontSize:11, color:'var(--green-dark)', letterSpacing:3 }}>NO SIMULATION DATA</div>
        <div style={{ fontSize:9, color:'var(--green-dark)' }}>Run a simulation in the SIMULATION tab first</div>
      </div>
    )
  }

  const pids = processes.map(p=>p.id)
  const colors = processes.map(p=>p.color)
  const colorsAlpha = processes.map(p=>p.color+'80')

  const wtData = {
    labels: pids,
    datasets: [{ label:'Waiting Time', data:pids.map(id=>Math.max(0,result.wt[id]||0)), backgroundColor:colorsAlpha, borderColor:colors, borderWidth:2 }]
  }
  const tatData = {
    labels: pids,
    datasets: [{ label:'Turnaround Time', data:pids.map(id=>result.tat[id]||0), backgroundColor:'#ffaa0030', borderColor:'#ffaa00', borderWidth:2, fill:true, tension:0.4, pointBackgroundColor:'#ffaa00', pointRadius:4 }]
  }
  const btWtData = {
    labels: pids,
    datasets: [
      { label:'Burst Time', data:pids.map(id=>processes.find(p=>p.id===id)?.burstTime||0), backgroundColor:'#00ff4140', borderColor:'#00ff41', borderWidth:2 },
      { label:'Wait Time',  data:pids.map(id=>Math.max(0,result.wt[id]||0)), backgroundColor:'#ffaa0040', borderColor:'#ffaa00', borderWidth:2 },
    ]
  }
  const utilData = {
    labels: ['CPU BUSY','IDLE'],
    datasets: [{ data:[Math.round(result.cpuUtil), Math.max(0,100-Math.round(result.cpuUtil))],
      backgroundColor:['#00ff4150','#0a0a0a'], borderColor:['#00ff41','#003310'], borderWidth:2 }]
  }

  const stats = [
    { l:'AVG WAITING',    v:result.avgWt.toFixed(2),        u:'units', c:'var(--amber)' },
    { l:'AVG TURNAROUND', v:result.avgTat.toFixed(2),       u:'units', c:'var(--cyan)' },
    { l:'CPU UTILIZATION',v:`${result.cpuUtil.toFixed(1)}%`, u:'',     c:'var(--green)' },
    { l:'THROUGHPUT',     v:result.throughput.toFixed(3),   u:'p/u',   c:'var(--red)' },
    { l:'TOTAL TIME',     v:result.totalTime,               u:'units', c:'var(--green-dim)' },
    { l:'PROCESSES',      v:processes.length,               u:'tasks', c:'var(--green-dim)' },
  ]

  return (
    <div style={{ height:'100%', overflowY:'auto', padding:'20px 24px' }}>
      <div style={{ marginBottom:20 }}>
        <div style={{ fontSize:11, color:'var(--green-dim)', letterSpacing:3 }}>
          ANALYTICS REPORT — {algo}{algo==='RR'?` (Q=${quantum})`:''} — {processes.length} PROCESSES
        </div>
      </div>

      {/* Metric cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(6,1fr)', gap:10, marginBottom:24 }}>
        {stats.map((s,i)=>(
          <div key={i} style={{ border:`1px solid ${s.c}25`, padding:'12px 14px', background:'rgba(0,0,0,0.4)' }}>
            <div style={{ fontSize:8, color:'var(--green-dark)', letterSpacing:2, marginBottom:4 }}>{s.l}</div>
            <div style={{ fontSize:22, fontWeight:800, color:s.c, lineHeight:1 }}>{s.v}</div>
            {s.u && <div style={{ fontSize:8, color:'var(--green-dark)', marginTop:3 }}>{s.u}</div>}
          </div>
        ))}
      </div>

      {/* Charts grid */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:20 }}>
        <div className="panel" style={{ padding:0, overflow:'hidden' }}>
          <div className="panel-header">[ WAITING TIME / PROCESS ]</div>
          <div style={{ padding:16 }}><HChart type="bar" data={wtData} height={200} /></div>
        </div>
        <div className="panel" style={{ padding:0, overflow:'hidden' }}>
          <div className="panel-header">[ TURNAROUND TIME / PROCESS ]</div>
          <div style={{ padding:16 }}><HChart type="line" data={tatData} height={200} /></div>
        </div>
        <div className="panel" style={{ padding:0, overflow:'hidden' }}>
          <div className="panel-header">[ BURST vs WAIT TIME COMPARISON ]</div>
          <div style={{ padding:16 }}><HChart type="bar" data={btWtData} height={200} /></div>
        </div>
        <div className="panel" style={{ padding:0, overflow:'hidden' }}>
          <div className="panel-header">[ CPU UTILIZATION ]</div>
          <div style={{ padding:16, display:'flex', gap:20, alignItems:'center' }}>
            <div style={{ width:200, height:200 }}><HChart type="doughnut" data={utilData} height={200} /></div>
            <div>
              <div style={{ fontSize:36, fontWeight:800, color:'var(--green)', lineHeight:1 }}>{result.cpuUtil.toFixed(1)}%</div>
              <div style={{ fontSize:9, color:'var(--green-dark)', marginTop:4 }}>CPU UTILIZATION</div>
              <div style={{ fontSize:22, fontWeight:700, color:'var(--amber)', marginTop:12 }}>{result.throughput.toFixed(3)}</div>
              <div style={{ fontSize:9, color:'var(--green-dark)' }}>THROUGHPUT (proc/unit)</div>
              <div style={{ fontSize:22, fontWeight:700, color:'var(--cyan)', marginTop:12 }}>{result.totalTime}</div>
              <div style={{ fontSize:9, color:'var(--green-dark)' }}>TOTAL COMPLETION TIME</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
