import React, { useEffect, useRef } from 'react'
import { useStore } from '../../store/useStore'

const TYPE_COLORS = {
  info:'var(--green-dim)', success:'var(--green)', error:'var(--red)',
  warn:'var(--amber)', context:'var(--cyan)', system:'var(--green-dark)'
}

export default function TerminalTab() {
  const { logs, clearLogs } = useStore()
  const ref = useRef(null)

  useEffect(() => { if(ref.current) ref.current.scrollTop=ref.current.scrollHeight }, [logs])

  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column', padding:'14px 16px', gap:10 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink:0 }}>
        <div style={{ fontSize:9, color:'var(--green-dim)', letterSpacing:3 }}>
          LIVE EVENT TERMINAL — {logs.length} EVENTS
        </div>
        <div style={{ display:'flex', gap:8 }}>
          <button className="btn btn-red btn-sm" onClick={clearLogs}>CLEAR TERMINAL</button>
        </div>
      </div>

      <div ref={ref} className="terminal" style={{ flex:1, overflowY:'auto' }}>
        {logs.length===0 && (
          <div style={{ color:'var(--green-dark)', fontSize:11 }}>
            {'>'} TERMINAL READY — AWAITING SIMULATION EVENTS...<span className="cursor" />
          </div>
        )}
        {logs.map(l=>(
          <div key={l.id} className="fade-up term-line" style={{ color:TYPE_COLORS[l.type]||TYPE_COLORS.info }}>
            <span className="term-ts">[{l.ts}]</span>
            <span>{l.msg}</span>
          </div>
        ))}
        {logs.length>0 && <div style={{ color:'var(--green)', fontSize:11 }}><span className="cursor" /></div>}
      </div>

      {/* Legend */}
      <div style={{ flexShrink:0, display:'flex', gap:16, padding:'8px 0', borderTop:'1px solid var(--green-dark)' }}>
        {Object.entries(TYPE_COLORS).map(([t,c])=>(
          <div key={t} style={{ display:'flex', alignItems:'center', gap:4 }}>
            <div style={{ width:8, height:8, background:c, borderRadius:'50%' }} />
            <span style={{ fontSize:8, color:c, letterSpacing:1 }}>{t.toUpperCase()}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
