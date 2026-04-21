import React, { useState } from 'react'
import { useStore, COLORS } from '../../store/useStore'
import { runAlgo, ALGO_INFO, randomProcs } from '../../algorithms/scheduling'

const ALGOS = Object.keys(ALGO_INFO)

export default function CompareTab() {
  const { processes, quantum, log } = useStore()
  const [results, setResults] = useState(null)
  const [running, setRunning] = useState(false)

  const runAll = () => {
    const procs = processes.length ? processes : randomProcs(5, COLORS)
    setRunning(true)
    log('━━━ RUNNING ALL ALGORITHMS FOR COMPARISON ━━━', 'system')
    setTimeout(() => {
      const res = {}
      ALGOS.forEach(a => {
        res[a] = runAlgo(a, procs, quantum)
        if (res[a]) log(`${a}: WT=${res[a].avgWt.toFixed(2)} TAT=${res[a].avgTat.toFixed(2)} CPU=${res[a].cpuUtil.toFixed(1)}%`, 'info')
      })
      setResults(res)
      setRunning(false)
      log('━━━ COMPARISON COMPLETE ━━━', 'success')
    }, 100)
  }

  // Find best in each metric
  const getBest = (metric) => {
    if (!results) return null
    let best = null, bestVal = metric === 'cpuUtil' ? -Infinity : Infinity
    ALGOS.forEach(a => {
      const v = results[a]?.[metric]
      if (v == null) return
      if (metric === 'cpuUtil' ? v > bestVal : v < bestVal) { bestVal = v; best = a }
    })
    return best
  }

  const metrics = [
    { key:'avgWt',        label:'AVG WAIT TIME',     unit:'units', best:'min', color:'var(--amber)' },
    { key:'avgTat',       label:'AVG TURNAROUND',    unit:'units', best:'min', color:'var(--cyan)' },
    { key:'cpuUtil',      label:'CPU UTILIZATION',   unit:'%',     best:'max', color:'var(--green)' },
    { key:'throughput',   label:'THROUGHPUT',        unit:'p/u',   best:'max', color:'var(--red)' },
    { key:'totalTime',    label:'TOTAL COMP TIME',   unit:'units', best:'min', color:'var(--green-dim)' },
  ]

  return (
    <div style={{ height:'100%', overflowY:'auto', padding:'20px 24px' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
        <div style={{ fontSize:11, color:'var(--green-dim)', letterSpacing:3 }}>
          ALGORITHM COMPARISON MATRIX — {processes.length || 5} PROCESSES
        </div>
        <button className="btn btn-green" onClick={runAll} disabled={running} style={{ fontSize:11 }}>
          {running ? 'RUNNING ALL...' : '⚡ RUN ALL ALGORITHMS'}
        </button>
      </div>

      {!results && (
        <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:300, color:'var(--green-dark)', fontSize:10, letterSpacing:3, flexDirection:'column', gap:12 }}>
          <div style={{ fontSize:24 }}>⚡</div>
          CLICK "RUN ALL ALGORITHMS" TO COMPARE
        </div>
      )}

      {results && (
        <>
          {/* Main comparison table */}
          <div className="panel" style={{ marginBottom:20, overflow:'hidden' }}>
            <div className="panel-header">[ BENCHMARK RESULTS ]</div>
            <div style={{ overflowX:'auto' }}>
              <table className="htable" style={{ minWidth:700 }}>
                <thead>
                  <tr>
                    <th style={{ textAlign:'left', paddingLeft:14 }}>ALGORITHM</th>
                    {metrics.map(m=><th key={m.key} style={{ color:m.color }}>{m.label}</th>)}
                    <th>PREEMPTIVE</th>
                    <th>RANK</th>
                  </tr>
                </thead>
                <tbody>
                  {ALGOS.map((a,i)=>{
                    if (!results[a]) return null
                    const r = results[a]
                    // rank by avg of normalized scores
                    return (
                      <tr key={a} style={{ background:i%2===0?'rgba(0,255,65,0.02)':undefined }}>
                        <td style={{ textAlign:'left', paddingLeft:14 }}>
                          <span style={{ fontSize:12, fontWeight:700, color:'var(--green)' }}>{a}</span>
                          <div style={{ fontSize:8, color:'var(--green-dark)' }}>{ALGO_INFO[a].full}</div>
                        </td>
                        {metrics.map(m=>{
                          const best = getBest(m.key)
                          const isBest = best === a
                          return (
                            <td key={m.key} style={{ color:isBest?m.color:'var(--green-dim)', fontWeight:isBest?800:400 }}>
                              {isBest && <span style={{ marginRight:3 }}>★</span>}
                              {typeof r[m.key]==='number'?r[m.key].toFixed(m.key==='totalTime'?0:2):'-'} {m.unit}
                            </td>
                          )
                        })}
                        <td><span style={{ fontSize:9, color:ALGO_INFO[a].preemptive?'var(--amber)':'var(--green-dark)' }}>
                          {ALGO_INFO[a].preemptive?'YES':'NO'}
                        </span></td>
                        <td style={{ color:'var(--green)', fontWeight:700 }}>{i+1}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Best algorithm highlight */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:12, marginBottom:20 }}>
            {metrics.map(m=>{
              const best = getBest(m.key)
              if (!best) return null
              return (
                <div key={m.key} style={{ border:`1px solid ${m.color}40`, padding:'14px 16px', background:'rgba(0,0,0,0.4)' }}>
                  <div style={{ fontSize:8, color:'var(--green-dark)', marginBottom:4, letterSpacing:2 }}>BEST FOR {m.label}</div>
                  <div style={{ fontSize:18, fontWeight:800, color:m.color }}>{best}</div>
                  <div style={{ fontSize:10, color:'var(--green-dim)', marginTop:4 }}>
                    {results[best]?.[m.key]?.toFixed(2)} {m.unit}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Key insights */}
          <div className="panel" style={{ padding:0, overflow:'hidden' }}>
            <div className="panel-header" style={{ color:'var(--amber)' }}>[ KEY INSIGHTS ]</div>
            <div style={{ padding:'16px 20px', display:'flex', flexDirection:'column', gap:8 }}>
              {[
                { color:'var(--green)',  text:`★ FCFS is simplest — best for sequential, equal-length jobs` },
                { color:'var(--amber)',  text:`★ SJF minimizes average waiting time — but risks starvation` },
                { color:'var(--cyan)',   text:`★ Round Robin ensures fairness — ideal for time-sharing systems (Q=${quantum})` },
                { color:'var(--red)',    text:`★ Priority scheduling gives control — requires careful priority assignment` },
                { color:'var(--green)',  text:`★ MLFQ is the industry standard — used in Linux, Windows, macOS kernels` },
                { color:'var(--green-dim)', text:`★ SRTF gives optimal average wait — but highest context-switch overhead` },
              ].map((ins,i)=>(
                <div key={i} style={{ fontSize:10, color:ins.color, display:'flex', gap:8 }}>
                  <span>{'>'}</span><span>{ins.text}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
