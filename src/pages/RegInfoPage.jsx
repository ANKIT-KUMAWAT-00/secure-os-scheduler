import React, { useState } from 'react'
import { useStore, PAGES } from '../store/useStore'
import { TopBar, BottomBar, ScanLine, GlitchTitle, StepIndicator } from '../components/UI'

export default function RegInfoPage() {
  const setPage = useStore(s => s.setPage)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [err, setErr] = useState('')

  // Store in sessionStorage to pass between registration pages
  const proceed = () => {
    if (!name.trim()) { setErr('OPERATOR NAME is required'); return }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErr('Enter a valid EMAIL ADDRESS for OTP delivery'); return
    }
    sessionStorage.setItem('reg_name', name.trim())
    sessionStorage.setItem('reg_email', email.trim())
    setPage(PAGES.REGISTER_FACE)
  }

  return (
    <div className="page" style={{ background: 'var(--bg)' }}>
      <ScanLine />
      <TopBar left="AUTH::REGISTER" right="STEP 1 / 4 — USER IDENTITY" statusColor="var(--amber)" />

      <div className="flex-1 center overflow-auto" style={{ padding: '24px 16px' }}>
        <div style={{ width: 560, maxWidth: '95vw' }}>

          {/* Warning banner */}
          <div style={{ border: '1px solid var(--red)', padding: '10px 16px', marginBottom: 28, textAlign: 'center' }}>
            <div style={{ fontSize: 10, color: 'var(--red)', letterSpacing: 3, fontWeight: 700 }}>
              ⚠  NO USER PROFILE FOUND — INITIATING REGISTRATION PROTOCOL  ⚠
            </div>
          </div>

          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <GlitchTitle size={22}>USER ENROLLMENT SYSTEM</GlitchTitle>
            <div style={{ fontSize: 10, color: 'var(--green-dim)', letterSpacing: 2, marginTop: 10 }}>
              BIOMETRIC + GESTURE + OTP  ///  MULTI-FACTOR REGISTRATION
            </div>
          </div>

          {/* Step indicator */}
          <div style={{ marginBottom: 28, overflowX: 'auto' }}>
            <StepIndicator steps={['USER INFO', 'FACE SCAN', 'GESTURE DEF', 'OTP VERIFY']} current={0} />
          </div>

          {/* Form */}
          <div className="panel-bright corners" style={{ padding: 32 }}>
            <div className="corner-bl" /><div className="corner-br" />
            <div className="panel-header">[ STEP 1 — OPERATOR IDENTITY ]</div>
            <div style={{ padding: '24px 0 0' }}>

              <div style={{ marginBottom: 20 }}>
                <label className="input-label">OPERATOR NAME:</label>
                <input className="input" placeholder="Enter your full name..."
                  value={name} onChange={e => { setName(e.target.value); setErr('') }}
                  onKeyDown={e => e.key === 'Enter' && proceed()} />
              </div>

              <div style={{ marginBottom: 28 }}>
                <label className="input-label">EMAIL ADDRESS (OTP will be sent here):</label>
                <input className="input" type="email" placeholder="your.email@example.com"
                  value={email} onChange={e => { setEmail(e.target.value); setErr('') }}
                  onKeyDown={e => e.key === 'Enter' && proceed()} />
                <div style={{ fontSize: 9, color: 'var(--cyan)', marginTop: 6 }}>
                  {'>'} A 6-digit OTP will be sent to this email via EmailJS
                </div>
              </div>

              {err && (
                <div style={{ color: 'var(--red)', fontSize: 10, marginBottom: 16, padding: '8px 12px', border: '1px solid var(--red)' }}>
                  ⚠  {err}
                </div>
              )}

              <div style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid var(--green-dark)', padding: '12px 16px', marginBottom: 24, fontSize: 10, lineHeight: 2, color: 'var(--green-dark)' }}>
                {'>'} Biometric data encrypted with AES-256-GCM<br />
                {'>'} OTP delivered via EmailJS (real email)<br />
                {'>'} Data stored locally — never transmitted to servers
              </div>

              <button className="btn btn-green btn-full btn-lg" onClick={proceed}>
                PROCEED TO FACE REGISTRATION  →
              </button>
            </div>
          </div>
        </div>
      </div>

      <BottomBar text="> REGISTRATION MODE ACTIVE — ENTER CREDENTIALS TO BEGIN ENROLLMENT" />
    </div>
  )
}
