import React, { useEffect, useState } from 'react'
import { useStore } from '../store/useStore'
import { ScanLine, GlitchTitle } from '../components/UI'

const LINES = [
  { t: 0,    color: 'var(--green)',     text: 'BIOS v4.2.1 — SECURE BOOT SEQUENCE INITIATED' },
  { t: 180,  color: 'var(--green-dim)', text: 'CPU: AI-CORE-X1 @ 4.20GHz ............. [ONLINE]' },
  { t: 360,  color: 'var(--green-dim)', text: 'RAM: 32768 MB DDR5 — INTEGRITY CHECK .... [PASS]' },
  { t: 520,  color: 'var(--green-dim)', text: 'STORAGE: NVME 2TB — SMART STATUS ........ [OK]' },
  { t: 700,  color: 'var(--amber)',     text: 'LOADING BIOMETRIC ENGINE ................. [...]' },
  { t: 920,  color: 'var(--green)',     text: 'FACE RECOGNITION MODULE .................. [ARMED]' },
  { t: 1100, color: 'var(--green)',     text: 'GESTURE DETECTION MODULE ................. [ARMED]' },
  { t: 1280, color: 'var(--cyan)',      text: 'ENCRYPTION: AES-256-GCM .................. [ACTIVE]' },
  { t: 1460, color: 'var(--cyan)',      text: 'OTP ENGINE: EMAILJS v4 ................... [READY]' },
  { t: 1640, color: 'var(--green)',     text: 'OS SCHEDULER ENGINE v4.2 ................. [READY]' },
  { t: 1820, color: 'var(--green-dim)', text: '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━' },
  { t: 2000, color: 'var(--amber)',     text: 'SCANNING USER DATABASE ...' },
]

export default function BootPage() {
  const loadProfile = useStore(s => s.loadProfile)
  const [visible, setVisible] = useState([])
  const [done, setDone] = useState(false)

  useEffect(() => {
    const timers = LINES.map((l, i) =>
      setTimeout(() => setVisible(p => [...p, i]), l.t)
    )
    const fin = setTimeout(() => { setDone(true); setTimeout(loadProfile, 500) }, 2600)
    return () => { timers.forEach(clearTimeout); clearTimeout(fin) }
  }, [])

  return (
    <div className="page center" style={{ background: 'var(--bg)' }}>
      <ScanLine />
      <div style={{ width: 680, maxWidth: '94vw' }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ fontSize: 10, color: 'var(--green-dark)', letterSpacing: 5, marginBottom: 10 }}>
            ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          </div>
          <GlitchTitle size={28}>SECURE OS SCHEDULER</GlitchTitle>
          <div style={{ fontSize: 11, color: 'var(--amber)', letterSpacing: 3, marginTop: 10 }}>
            AI-BASED MULTI-FACTOR AUTHENTICATION SYSTEM  v4.2
          </div>
          <div style={{ fontSize: 10, color: 'var(--green-dark)', letterSpacing: 5, marginTop: 10 }}>
            ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
          </div>
        </div>

        {/* Boot log */}
        <div className="panel" style={{ padding: '20px 24px', minHeight: 320 }}>
          <div className="panel-header">[ SYSTEM_BOOT_LOG ]</div>
          <div style={{ padding: '16px 4px' }}>
            {LINES.map((l, i) => visible.includes(i) && (
              <div key={i} className="fade-up" style={{
                fontSize: 11, color: l.color,
                marginBottom: 5, display: 'flex', gap: 10,
                animationDelay: `${i * 0.02}s`
              }}>
                <span style={{ color: 'var(--green-dark)', flexShrink: 0 }}>{'>'}</span>
                <span>{l.text}</span>
              </div>
            ))}
            {!done
              ? <div style={{ fontSize: 11, color: 'var(--green)', marginTop: 4 }}><span className="cursor" /></div>
              : <div className="fade-up" style={{ fontSize: 12, color: 'var(--green)', fontWeight: 700, marginTop: 8 }}>
                  {'>'} SYSTEM READY — REDIRECTING TO IDENTITY VERIFICATION...
                </div>
            }
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: 16, fontSize: 9, color: 'var(--green-dark)', letterSpacing: 3 }}>
          ☠  UNAUTHORIZED ACCESS WILL BE PROSECUTED  ///  CLEARANCE LEVEL 5 REQUIRED
        </div>
      </div>
    </div>
  )
}
