import React, { useState, useRef, useEffect } from 'react'
import { useStore, PAGES } from '../store/useStore'
import { TopBar, BottomBar, ScanLine, StepIndicator } from '../components/UI'
import { generateOTP, sendOTP } from '../hooks/useEmailOTP'

export default function RegOTPPage() {
  const { setPage, saveProfile } = useStore()
  const [otp, setOtp] = useState(['','','','','',''])
  const [generated, setGenerated] = useState('')
  const [status, setStatus] = useState('SENDING') // SENDING | SENT | DEMO | ERROR | VERIFYING | DONE
  const [err, setErr] = useState('')
  const [logs, setLogs] = useState([])
  const refs = useRef([])
  const sentRef = useRef(false)

  const name  = sessionStorage.getItem('reg_name')  || 'OPERATOR'
  const email = sessionStorage.getItem('reg_email') || ''
  const gesture = sessionStorage.getItem('reg_gesture') || 'OPEN_PALM'

  const addLog = (msg, color='var(--green-dim)') =>
    setLogs(p => [...p, { msg, color, id: Date.now()+Math.random() }])

  useEffect(() => {
    if (sentRef.current) return
    sentRef.current = true

    const code = generateOTP()
    setGenerated(code)

    addLog('> GENERATING 6-DIGIT OTP...', 'var(--amber)')
    addLog(`> TARGET: ${email}`, 'var(--green-dim)')
    addLog('> CONNECTING TO EMAILJS SERVICE...', 'var(--amber)')

    sendOTP({ toEmail: email, toName: name, otpCode: code }).then(res => {
      if (res.success && !res.demo) {
        addLog('> EMAIL DISPATCHED SUCCESSFULLY ✓', 'var(--green)')
        addLog(`> OTP SENT TO: ${email}`, 'var(--green)')
        addLog('> CHECK YOUR INBOX (+ SPAM FOLDER)', 'var(--cyan)')
        setStatus('SENT')
      } else if (res.success && res.demo) {
        addLog('> [DEMO MODE] EmailJS not configured yet', 'var(--amber)')
        addLog('> See src/hooks/useEmailOTP.js to set up real email', 'var(--amber)')
        addLog(`> YOUR OTP CODE: ${code}`, 'var(--cyan)')
        setStatus('DEMO')
      } else {
        addLog(`> EMAIL FAILED: ${res.error}`, 'var(--red)')
        addLog('> Showing OTP here as fallback', 'var(--amber)')
        addLog(`> YOUR OTP CODE: ${code}`, 'var(--cyan)')
        setStatus('ERROR')
      }
    })
  }, [])

  const handleChange = (i, val) => {
    if (!/^\d?$/.test(val)) return
    const next = [...otp]; next[i] = val; setOtp(next)
    if (val && i < 5) refs.current[i+1]?.focus()
    if (!val && i > 0) refs.current[i-1]?.focus()
  }

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) refs.current[i-1]?.focus()
  }

  const handlePaste = (e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g,'').slice(0,6)
    if (text.length === 6) {
      setOtp(text.split('')); refs.current[5]?.focus()
    }
  }

  const verify = () => {
    const entered = otp.join('')
    if (entered.length < 6) { setErr('Enter all 6 digits'); return }
    setStatus('VERIFYING')
    setErr('')

    setTimeout(() => {
      if (entered === generated) {
        const profile = {
          name, email, gesture,
          faceId: 'FACE_' + Date.now(),
          createdAt: new Date().toISOString(),
        }
        saveProfile(profile)
        setStatus('DONE')
        setTimeout(() => setPage(PAGES.REGISTER_DONE), 1000)
      } else {
        setStatus(status === 'SENT' ? 'SENT' : 'DEMO')
        setErr('⚠  INVALID OTP — CODE DOES NOT MATCH. TRY AGAIN.')
      }
    }, 800)
  }

  const resend = () => {
    sentRef.current = false
    setOtp(['','','','','',''])
    setErr('')
    setLogs([])
    setStatus('SENDING')
    sentRef.current = false

    const code = generateOTP()
    setGenerated(code)
    addLog('> RESENDING OTP...', 'var(--amber)')
    sendOTP({ toEmail: email, toName: name, otpCode: code }).then(res => {
      if (res.success && !res.demo) {
        addLog('> OTP RESENT SUCCESSFULLY ✓', 'var(--green)')
        setStatus('SENT')
      } else {
        addLog(`> YOUR NEW OTP: ${code}`, 'var(--cyan)')
        setStatus('DEMO')
      }
    })
  }

  const isDemo = status === 'DEMO' || status === 'ERROR'

  return (
    <div className="page" style={{ background:'var(--bg)' }}>
      <ScanLine />
      <TopBar left="AUTH::OTP" right="STEP 4 / 4 — EMAIL VERIFICATION" statusColor="var(--amber)" />

      <div className="flex-1 center overflow-auto" style={{ padding:'24px 16px' }}>
        <div style={{ width:760, maxWidth:'95vw' }}>

          <div style={{ marginBottom:22, overflowX:'auto' }}>
            <StepIndicator steps={['USER INFO','FACE SCAN','GESTURE DEF','OTP VERIFY']} current={3} />
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>

            {/* Left — status + log */}
            <div className="panel-bright corners" style={{ overflow:'hidden' }}>
              <div className="corner-bl" /><div className="corner-br" />
              <div className="panel-header">[ EMAIL OTP DELIVERY ]</div>
              <div style={{ padding:20 }}>

                {/* Email target */}
                <div style={{ border:'1px solid var(--green-dark)', padding:'10px 14px', marginBottom:16 }}>
                  <div style={{ fontSize:9, color:'var(--green-dark)', marginBottom:4 }}>SENDING OTP TO:</div>
                  <div style={{ fontSize:13, fontWeight:700, color:'var(--amber)' }}>{email}</div>
                </div>

                {/* Status badge */}
                <div style={{
                  padding:'10px 16px', marginBottom:16, textAlign:'center',
                  border:`1px solid ${status==='SENT'?'var(--green)':status==='VERIFYING'||status==='DONE'?'var(--cyan)':'var(--amber)'}`,
                  color:status==='SENT'?'var(--green)':status==='VERIFYING'||status==='DONE'?'var(--cyan)':'var(--amber)',
                  fontSize:11, fontWeight:700, letterSpacing:2,
                }}>
                  {status === 'SENDING'   && '⏳ CONNECTING TO EMAILJS...'}
                  {status === 'SENT'      && '✓ OTP SENT TO YOUR EMAIL'}
                  {status === 'DEMO'      && '⚠ DEMO MODE — SEE OTP BELOW'}
                  {status === 'ERROR'     && '⚠ EMAIL FAILED — SEE OTP BELOW'}
                  {status === 'VERIFYING' && '⏳ VERIFYING...'}
                  {status === 'DONE'      && '✓ VERIFIED — COMPLETING REGISTRATION'}
                </div>

                {/* Log */}
                <div className="terminal" style={{ height:240, overflowY:'auto' }}>
                  {logs.map((l,i) => (
                    <div key={l.id} className="fade-up" style={{ color:l.color, marginBottom:4, fontSize:10 }}>{l.msg}</div>
                  ))}
                  {(status==='SENDING') && <span className="cursor" />}
                </div>

                {/* Resend */}
                {(status==='SENT'||status==='DEMO'||status==='ERROR') && (
                  <button className="btn btn-amber btn-full btn-sm" style={{ marginTop:12, fontSize:9 }} onClick={resend}>
                    ↻ RESEND OTP
                  </button>
                )}
              </div>
            </div>

            {/* Right — OTP input */}
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              <div className="panel corners" style={{ flex:1 }}>
                <div className="corner-bl" /><div className="corner-br" />
                <div className="panel-header">[ ENTER 6-DIGIT OTP ]</div>
                <div style={{ padding:'28px 20px' }}>

                  <div style={{ textAlign:'center', marginBottom:28 }}>
                    <div style={{ fontSize:10, color:'var(--green-dim)', marginBottom:8 }}>
                      {status==='SENT'
                        ? 'Check your inbox and enter the OTP below:'
                        : 'Enter the OTP code shown in the log:'}
                    </div>
                    {isDemo && (
                      <div style={{ fontSize:9, color:'var(--cyan)', marginBottom:12, padding:'6px 12px', border:'1px solid var(--cyan)' }}>
                        💡 Set up EmailJS in src/hooks/useEmailOTP.js for real email delivery
                      </div>
                    )}
                  </div>

                  <div className="otp-wrap" style={{ marginBottom:28 }} onPaste={handlePaste}>
                    {otp.map((d,i) => (
                      <input key={i} ref={el=>refs.current[i]=el} className={`otp-box ${d?'filled':''}`}
                        maxLength={1} value={d}
                        onChange={e=>handleChange(i, e.target.value)}
                        onKeyDown={e=>handleKeyDown(i,e)}
                        disabled={status==='VERIFYING'||status==='DONE'} />
                    ))}
                  </div>

                  {err && (
                    <div style={{ color:'var(--red)', fontSize:10, textAlign:'center', marginBottom:16, padding:'8px', border:'1px solid var(--red)' }}>
                      {err}
                    </div>
                  )}

                  <button className="btn btn-green btn-full btn-lg"
                    onClick={verify}
                    disabled={otp.join('').length<6||status==='VERIFYING'||status==='DONE'||status==='SENDING'}>
                    {status==='VERIFYING' ? 'VERIFYING...' : status==='DONE' ? '✓ VERIFIED' : 'VERIFY OTP & COMPLETE REGISTRATION'}
                  </button>
                </div>
              </div>

              {/* Info box */}
              <div className="panel" style={{ padding:'16px 20px' }}>
                <div style={{ fontSize:9, color:'var(--green-dark)', lineHeight:2.2 }}>
                  {'>'} OTP is valid for 10 minutes<br />
                  {'>'} Check SPAM folder if not received<br />
                  {'>'} Use RESEND if OTP expired<br />
                  {'>'} Paste (Ctrl+V) supported
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      <BottomBar text={`> OTP ENGINE: EMAILJS v4 | TARGET: ${email} | STATUS: ${status.toUpperCase()}`} />
    </div>
  )
}
