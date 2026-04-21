import React, { useState } from 'react'
import { useStore, PAGES } from '../store/useStore'
import { ScanLine } from '../components/UI'
import SimTab from './tabs/SimTab'
import AnalyticsTab from './tabs/AnalyticsTab'
import CompareTab from './tabs/CompareTab'
import TerminalTab from './tabs/TerminalTab'

const TABS = [
  { id: 'SIM',      label: '▶ SIMULATION',    badge: null },
  { id: 'ANALYTICS',label: '📊 ANALYTICS',    badge: null },
  { id: 'COMPARE',  label: '⚡ COMPARE ALGOS', badge: null },
  { id: 'TERMINAL', label: '> TERMINAL LOG',  badge: null },
]

export default function DashboardPage() {
  const { profile, setPage, clearProfile, running, paused, processes, algo, quantum, logs } = useStore()
  const [activeTab, setActiveTab] = useState('SIM')
  const [time, setTime] = useState(new Date().toLocaleTimeString('en-US', { hour12: false }))

  React.useEffect(() => {
    const iv = setInterval(() => setTime(new Date().toLocaleTimeString('en-US', { hour12: false })), 1000)
    return () => clearInterval(iv)
  }, [])

  const logout = () => {
    setPage(PAGES.LOGIN)
  }

  return (
    <div className="page" style={{ background: 'var(--bg)' }}>
      <ScanLine />

      {/* ── TOP STATUS BAR ── */}
      <div style={{
        height: 36, background: 'rgba(0,10,0,0.97)',
        borderBottom: '1px solid var(--green-dark)',
        display: 'flex', alignItems: 'center',
        padding: '0 16px', gap: 14, flexShrink: 0, zIndex: 100,
      }}>
        {/* Status dot */}
        <div style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--green)', animation: 'pulse 1.8s ease-in-out infinite', flexShrink: 0 }} />

        <span style={{ fontSize: 10, color: 'var(--green)', fontWeight: 800, letterSpacing: 2 }}>
          SECURE OS SCHEDULER v4.2
        </span>

        <span style={{ color: 'var(--green-dark)' }}>|</span>
        <span style={{ fontSize: 9, color: 'var(--amber)', letterSpacing: 1 }}>
          OPERATOR: {profile?.name?.toUpperCase()}
        </span>

        <span style={{ color: 'var(--green-dark)' }}>|</span>
        <span style={{ fontSize: 9, color: 'var(--green-dim)', letterSpacing: 1 }}>
          ALGO: {algo}{algo === 'RR' ? ` (Q=${quantum})` : ''}
        </span>

        <span style={{ color: 'var(--green-dark)' }}>|</span>
        <span style={{ fontSize: 9, color: 'var(--green-dim)' }}>
          PROCS: {processes.length}
        </span>

        <span style={{ color: 'var(--green-dark)' }}>|</span>
        <span style={{ fontSize: 9, color: running ? 'var(--amber)' : paused ? 'var(--cyan)' : 'var(--green-dark)' }}>
          {running ? '▶ RUNNING' : paused ? '⏸ PAUSED' : '■ IDLE'}
        </span>

        <span style={{ color: 'var(--green-dark)' }}>|</span>
        <span style={{ fontSize: 9, color: 'var(--green-dark)' }}>
          EVENTS: {logs.length}
        </span>

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 9, color: 'var(--green-dark)', letterSpacing: 1 }}>{time}</span>
          <button
            onClick={logout}
            style={{
              background: 'transparent', border: '1px solid var(--green-dark)',
              color: 'var(--green-dark)', fontSize: 8, padding: '3px 10px',
              fontFamily: 'JetBrains Mono', cursor: 'pointer', letterSpacing: 1,
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.target.style.borderColor = 'var(--red)'; e.target.style.color = 'var(--red)' }}
            onMouseLeave={e => { e.target.style.borderColor = 'var(--green-dark)'; e.target.style.color = 'var(--green-dark)' }}
          >
            LOGOUT
          </button>
        </div>
      </div>

      {/* ── TAB NAV ── */}
      <div className="tab-nav" style={{ display: 'flex', padding: '0 16px', gap: 0 }}>
        {TABS.map(t => (
          <button
            key={t.id}
            className={`tab-btn ${activeTab === t.id ? 'active' : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
            {t.id === 'TERMINAL' && logs.length > 0 && (
              <span style={{
                marginLeft: 6, fontSize: 8, padding: '1px 5px',
                background: 'var(--green-dark)', color: 'var(--green)',
                borderRadius: 2,
              }}>
                {logs.length}
              </span>
            )}
          </button>
        ))}

        {/* Right side info */}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12, paddingRight: 4 }}>
          <span style={{ fontSize: 8, color: 'var(--green-dark)', letterSpacing: 1 }}>
            SESSION: {profile?.email}
          </span>
        </div>
      </div>

      {/* ── TAB CONTENT ── */}
      <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
        {activeTab === 'SIM'       && <div style={{ height: '100%', overflow: 'hidden' }}><SimTab /></div>}
        {activeTab === 'ANALYTICS' && <div style={{ height: '100%', overflow: 'hidden' }}><AnalyticsTab /></div>}
        {activeTab === 'COMPARE'   && <div style={{ height: '100%', overflow: 'hidden' }}><CompareTab /></div>}
        {activeTab === 'TERMINAL'  && <div style={{ height: '100%', overflow: 'hidden' }}><TerminalTab /></div>}
      </div>

      {/* ── BOTTOM STATUS BAR ── */}
      <div style={{
        height: 24, background: 'rgba(0,8,0,0.95)',
        borderTop: '1px solid var(--green-dark)',
        display: 'flex', alignItems: 'center',
        padding: '0 16px', gap: 16, flexShrink: 0,
      }}>
        <span style={{ fontSize: 8, color: 'var(--green-dark)', letterSpacing: 1 }}>
          {'>'} SECURE OS SCHEDULER ACTIVE
        </span>
        <span style={{ color: 'var(--green-dark)', fontSize: 8 }}>|</span>
        <span style={{ fontSize: 8, color: 'var(--green-dark)' }}>ENCRYPTION: AES-256-GCM</span>
        <span style={{ color: 'var(--green-dark)', fontSize: 8 }}>|</span>
        <span style={{ fontSize: 8, color: 'var(--green-dark)' }}>SESSION MONITORED</span>
        <span style={{ color: 'var(--green-dark)', fontSize: 8 }}>|</span>
        <span style={{ fontSize: 8, color: 'var(--green-dark)' }}>
          FACE ID: {profile?.faceId}
        </span>
        <div style={{ marginLeft: 'auto', fontSize: 8, color: 'var(--green-dark)' }}>
          ☠  CLEARANCE: LEVEL 5  ///  AUTHORIZED PERSONNEL ONLY
        </div>
      </div>
    </div>
  )
}
