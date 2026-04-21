import React from 'react'
import { useStore } from '../store/useStore'

export function TopBar({ left, right, statusColor = '#00ff41' }) {
  return (
    <div className="topbar">
      <div className="status-dot" style={{ background: statusColor }} />
      <span className="topbar-item text-green" style={{ fontWeight: 700, letterSpacing: 2 }}>{left}</span>
      <span className="topbar-sep">|</span>
      <span className="topbar-item text-dim">{right}</span>
      <div style={{ marginLeft: 'auto', fontSize: 9, color: 'var(--green-dark)', letterSpacing: 1 }}>
        {new Date().toLocaleTimeString('en-US', { hour12: false })}
      </div>
    </div>
  )
}

export function BottomBar({ text, color = 'var(--green-dark)' }) {
  return (
    <div style={{
      height: 28, background: 'rgba(0,10,0,0.9)',
      borderTop: '1px solid var(--green-dark)',
      display: 'flex', alignItems: 'center', padding: '0 16px',
      flexShrink: 0,
    }}>
      <span style={{ fontSize: 9, color, letterSpacing: 1 }}>{text}</span>
      <span className="cursor" style={{ fontSize: 9, marginLeft: 2, color: 'var(--green)' }} />
    </div>
  )
}

export function GlitchTitle({ children, size = 32, color = 'var(--green)' }) {
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <div style={{ fontSize: size, fontWeight: 800, color, letterSpacing: 6, lineHeight: 1 }}
        className="glow-green flicker">
        {children}
      </div>
    </div>
  )
}

export function ScanLine() {
  return <div className="scan-line" />
}

export function PanelHeader({ children, right, color }) {
  return (
    <div className="panel-header" style={color ? { color } : {}}>
      <span>{children}</span>
      {right && <span style={{ fontSize: 9 }}>{right}</span>}
    </div>
  )
}

export function ProgressBar({ pct = 0, color = 'var(--green)' }) {
  return (
    <div className="pbar-wrap">
      <div className="pbar-fill" style={{ width: `${pct}%`, background: color, color }} />
    </div>
  )
}

export function MetricCard({ label, value, unit, color = 'var(--green)' }) {
  return (
    <div className="metric-card">
      <div className="metric-lbl">{label}</div>
      <div className="metric-val" style={{ color }}>{value}</div>
      {unit && <div style={{ fontSize: 9, color: 'var(--green-dark)', marginTop: 2 }}>{unit}</div>}
    </div>
  )
}

export function StepIndicator({ steps, current }) {
  return (
    <div className="steps" style={{ flexWrap: 'wrap', gap: 0 }}>
      {steps.map((s, i) => (
        <React.Fragment key={i}>
          <div className={`step-item ${i < current ? 'done' : i === current ? 'active' : ''}`}>
            <span>{i < current ? '✓' : i + 1}</span>
            <span>{s}</span>
          </div>
          {i < steps.length - 1 && <div className={`step-connector ${i < current ? 'done' : ''}`} />}
        </React.Fragment>
      ))}
    </div>
  )
}

export function GestureSVG({ fingers, size = 60, active }) {
  const G = active ? 'var(--green)' : '#1a3a1a'
  const S = active ? 'var(--green)' : '#003310'
  return (
    <svg width={size} height={size * 1.35} viewBox="0 0 60 82">
      <rect x="10" y="52" width="40" height="26" rx="5" fill={active ? '#001800' : '#000'} stroke={S} strokeWidth="1.2" />
      {fingers.map((f, i) => {
        const x = 12 + i * 9.5; const h = f ? 36 : 14; const y = 53 - h
        return (
          <g key={i}>
            <rect x={x} y={y} width="7.5" height={h} rx="3.5" fill={f ? '#001800' : '#000'} stroke={f ? 'var(--green)' : '#003310'} strokeWidth="1" />
            <circle cx={x+3.75} cy={y-2.5} r="4.2" fill={f ? '#001800' : '#000'} stroke={f ? 'var(--green)' : '#003310'} strokeWidth="1" />
            {f && <circle cx={x+3.75} cy={y-2.5} r="1.8" fill="var(--green)" />}
          </g>
        )
      })}
    </svg>
  )
}

export function FaceSVG({ scanning }) {
  return (
    <svg width="140" height="160" viewBox="0 0 140 160">
      {/* outer ring */}
      <circle cx="70" cy="70" r="62" fill="none" stroke="var(--green-dark)" strokeWidth="1" />
      <circle cx="70" cy="70" r="54" fill="none" stroke="var(--green-dim)" strokeWidth="1.5" strokeDasharray="8 4" />
      {/* face */}
      <ellipse cx="70" cy="68" rx="36" ry="44" fill="#001500" stroke="var(--green)" strokeWidth="1.5" />
      {/* eyes */}
      <ellipse cx="56" cy="60" rx="7" ry="5" fill="var(--green)" />
      <ellipse cx="84" cy="60" rx="7" ry="5" fill="var(--green)" />
      <ellipse cx="56" cy="60" rx="3" ry="3" fill="#000" />
      <ellipse cx="84" cy="60" rx="3" ry="3" fill="#000" />
      {/* mouth */}
      <path d="M 56 82 Q 70 92 84 82" stroke="var(--green)" strokeWidth="1.5" fill="none" />
      {/* landmarks */}
      {[[-28,-22],[28,-22],[-33,8],[33,8],[0,22],[-16,-2],[16,-2],[0,-8]].map(([dx,dy],i)=>(
        <circle key={i} cx={70+dx} cy={68+dy} r="2.5" fill="var(--amber)" opacity="0.8" />
      ))}
      {/* corners */}
      {[[-54,-62],[54,-62],[-54,62],[54,62]].map(([cx,cy],i)=>(
        <g key={i}>
          <line x1={70+cx} y1={70+cy} x2={70+cx+(cx>0?-14:14)} y2={70+cy} stroke="var(--amber)" strokeWidth="2" />
          <line x1={70+cx} y1={70+cy} x2={70+cx} y2={70+cy+(cy>0?-14:14)} stroke="var(--amber)" strokeWidth="2" />
        </g>
      ))}
      {/* scan line */}
      {scanning && (
        <line x1="16" y1="70" x2="124" y2="70" stroke="var(--green)" strokeWidth="2" opacity="0.7">
          <animateTransform attributeName="transform" type="translate" values="0,-40; 0,40; 0,-40" dur="2s" repeatCount="indefinite" />
        </line>
      )}
    </svg>
  )
}
