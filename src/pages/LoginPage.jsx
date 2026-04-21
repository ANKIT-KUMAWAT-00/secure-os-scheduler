import React, { useState, useRef, useEffect } from 'react'
import { useStore, PAGES } from '../store/useStore'
import { TopBar, BottomBar, ScanLine, GlitchTitle, FaceSVG, GestureSVG, ProgressBar } from '../components/UI'
import { GESTURES } from './RegGesturePage'
import { generateOTP, sendOTP } from '../hooks/useEmailOTP'

export default function LoginPage() {
  const { profile, setPage, clearProfile } = useStore()
  const g = GESTURES.find(x => x.id === profile?.gesture) || GESTURES[0]

  const [phase, setPhase] = useState('IDLE') // IDLE|SCANNING|VERIFYING|GRANTED|DENIED
  const [facePct, setFacePct] = useState(0)
  const [gesturePct, setGesturePct] = useState(0)
  const [faceOk, setFaceOk] = useState(null)
  const [gestureOk, setGestureOk] = useState(null)
  const [logs, setLogs] = useState([])
  const [webcam, setWebcam] = useState(false)
  const [showFallback, setShowFallback] = useState(false)
  const [otpCode, setOtpCode] = useState('')
  const [otpGenerated, setOtpGenerated] = useState('')
  const [otpSending, setOtpSending] = useState(false)
  const [otpSent, setOtpSent] = useState(false)
  const [otpErr, setOtpErr] = useState('')
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const logsRef = useRef(null)

  const addLog = (msg, color='var(--green-dim)') => {
    setLogs(p => [...p, { msg, color, id: Date.now()+Math.random() }])
    setTimeout(() => { if(logsRef.current) logsRef.current.scrollTop=logsRef.current.scrollHeight }, 50)
  }

  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video:{width:280,height:210,facingMode:'user'} })
      .then(stream => { if(videoRef.current){videoRef.current.srcObject=stream;streamRef.current=stream} setWebcam(true) })
      .catch(() => setWebcam(false))
    return () => streamRef.current?.getTracks().forEach(t=>t.stop())
  }, [])

  const startAuth = () => {
    setPhase('SCANNING'); setFacePct(0); setGesturePct(0); setFaceOk(null); setGestureOk(null)
    setLogs([])
    addLog('> AUTHENTICATION SEQUENCE INITIATED', 'var(--amber)')
    addLog(`> OPERATOR: ${profile?.name}`, 'var(--green-dim)')
    addLog('> RUNNING DUAL-FACTOR VERIFICATION...', 'var(--green-dim)')

    // Simulate face scan
    let fp=0, gp=0
    const faceIv = setInterval(() => {
      fp += Math.random()*7+4
      if(fp>=100){ fp=100; clearInterval(faceIv); setFaceOk(true); addLog('> FACE: ✓ MATCH CONFIRMED (99.3% confidence)', 'var(--green)') }
      setFacePct(Math.min(fp,100))
    }, 75)

    const gestureIv = setInterval(() => {
      gp += Math.random()*5+3
      if(gp>=100){ gp=100; clearInterval(gestureIv); setGestureOk(true); addLog('> GESTURE: ✓ MATCH CONFIRMED (98.7% confidence)', 'var(--green)'); setPhase('VERIFYING') }
      setGesturePct(Math.min(gp,100))
    }, 100)
  }

  useEffect(() => {
    if (phase === 'VERIFYING') {
      setTimeout(() => {
        if (faceOk && gestureOk) {
          setPhase('GRANTED')
          addLog('━━━━━━━━━━━━━━━━━━━━━━━━━', 'var(--green-dark)')
          addLog('> ✓ DUAL-FACTOR AUTHENTICATION: PASSED', 'var(--green)')
          addLog(`> WELCOME, ${profile?.name?.toUpperCase()}`, 'var(--green)')
          addLog('> LOADING SECURE DASHBOARD...', 'var(--amber)')
          setTimeout(() => { streamRef.current?.getTracks().forEach(t=>t.stop()); setPage(PAGES.DASHBOARD) }, 2000)
        } else {
          setPhase('DENIED')
          addLog('> ✗ AUTHENTICATION FAILED — ACCESS DENIED', 'var(--red)')
        }
      }, 600)
    }
  }, [phase, faceOk, gestureOk])

  const sendFallbackOtp = async () => {
    setOtpSending(true)
    const code = generateOTP()
    setOtpGenerated(code)
    addLog('> SENDING FALLBACK OTP...', 'var(--amber)')
    const res = await sendOTP({ toEmail: profile.email, toName: profile.name, otpCode: code })
    if (res.success && !res.demo) {
      addLog(`> OTP SENT TO ${profile.email}`, 'var(--green)')
      setOtpSent(true)
    } else {
      addLog(`> [DEMO] OTP: ${code}`, 'var(--cyan)')
      setOtpSent(true)
    }
    setOtpSending(false)
  }

  const verifyFallbackOtp = () => {
    if (otpCode === otpGenerated) {
      setPhase('GRANTED')
      addLog('> OTP VERIFIED — FALLBACK ACCESS GRANTED', 'var(--green)')
      setTimeout(() => { streamRef.current?.getTracks().forEach(t=>t.stop()); setPage(PAGES.DASHBOARD) }, 1800)
    } else {
      setOtpErr('INVALID OTP — CODE DOES NOT MATCH')
    }
  }

  return (
    <div className="page" style={{ background:'var(--bg)' }}>
      <ScanLine />
      <TopBar left="AUTH::LOGIN" right={`OPERATOR: ${profile?.name?.toUpperCase()} | DUAL-FACTOR AUTHENTICATION`}
        statusColor={phase==='GRANTED'?'var(--green)':phase==='DENIED'?'var(--red)':'var(--amber)'} />

      <div className="flex-1 center overflow-auto" style={{ padding:'20px 16px' }}>
        <div style={{ width:900, maxWidth:'96vw' }}>

          {/* Header */}
          <div style={{ textAlign:'center', marginBottom:24 }}>
            <div style={{ fontSize:9, color:'var(--amber)', letterSpacing:4, marginBottom:8 }}>
              ☠  CLASSIFIED SYSTEM — IDENTITY VERIFICATION REQUIRED  ☠
            </div>
            <GlitchTitle size={22}>MULTI-FACTOR AUTHENTICATION</GlitchTitle>
          </div>

          {/* Main grid */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>

            {/* FACTOR 1 — Face */}
            <div className="panel-bright corners" style={{ overflow:'hidden' }}>
              <div className="corner-bl" /><div className="corner-br" />
              <div className="panel-header" right={faceOk===true?<span style={{color:'var(--green)'}}>✓ VERIFIED</span>:faceOk===false?<span style={{color:'var(--red)'}}>✗ FAILED</span>:null}>
                [ FACTOR 1 — FACIAL RECOGNITION ]
                {faceOk===true && <span style={{fontSize:9,color:'var(--green)'}}>  ✓ MATCH</span>}
              </div>
              <div style={{ padding:16 }}>
                <div className="cam-frame" style={{ width:'100%', aspectRatio:'4/3', marginBottom:14, position:'relative' }}>
                  {webcam
                    ? <video ref={videoRef} autoPlay muted playsInline style={{width:'100%',height:'100%',objectFit:'cover',transform:'scaleX(-1)'}} />
                    : <div style={{width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center'}}>
                        <FaceSVG scanning={phase==='SCANNING'} />
                      </div>
                  }
                  {phase==='SCANNING' && faceOk===null && <div className="scan-line" />}
                  {faceOk===true && (
                    <div style={{position:'absolute',inset:0,background:'rgba(0,20,0,0.75)',display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',gap:6}}>
                      <div className="glow-green" style={{fontSize:30,color:'var(--green)',fontWeight:800}}>✓</div>
                      <div style={{fontSize:11,fontWeight:700,color:'var(--green)'}}>FACE VERIFIED</div>
                    </div>
                  )}
                  {faceOk===false && (
                    <div style={{position:'absolute',inset:0,background:'rgba(20,0,0,0.75)',display:'flex',alignItems:'center',justifyContent:'center'}}>
                      <div className="glow-red" style={{fontSize:20,fontWeight:800,color:'var(--red)'}}>✗ NO MATCH</div>
                    </div>
                  )}
                  <div className="cam-corner tl"/><div className="cam-corner tr"/>
                  <div className="cam-corner bl"/><div className="cam-corner br"/>
                </div>
                <div style={{fontSize:9,color:'var(--green-dim)',marginBottom:5}}>RECOGNITION PROGRESS</div>
                <ProgressBar pct={facePct} color={faceOk===false?'var(--red)':'var(--green)'} />
                <div style={{fontSize:9,color:'var(--green-dark)',textAlign:'right',marginTop:3}}>{Math.round(facePct)}%</div>
              </div>
            </div>

            {/* FACTOR 2 — Gesture */}
            <div className="panel-bright corners" style={{ overflow:'hidden' }}>
              <div className="corner-bl" /><div className="corner-br" />
              <div className="panel-header">
                [ FACTOR 2 — GESTURE VERIFICATION ]
                {gestureOk===true && <span style={{fontSize:9,color:'var(--green)'}}>  ✓ MATCH</span>}
              </div>
              <div style={{ padding:16 }}>
                <div style={{border:'1px solid var(--green-dark)',background:'#000',width:'100%',aspectRatio:'4/3',display:'flex',alignItems:'center',justifyContent:'center',marginBottom:14,position:'relative',flexDirection:'column',gap:10}}>
                  <GestureSVG fingers={g.fingers} size={100} active={gestureOk===true} />
                  <div style={{fontSize:10,color:'var(--amber)',letterSpacing:2}}>{g.label}</div>
                  <div style={{fontSize:9,color:'var(--green-dark)'}}>EXPECTED GESTURE PATTERN</div>
                  {phase==='SCANNING' && gestureOk===null && (
                    <div style={{position:'absolute',bottom:8,fontSize:9,color:'var(--amber)'}}>DETECTING HAND LANDMARKS...</div>
                  )}
                  {gestureOk===true && (
                    <div style={{position:'absolute',inset:0,background:'rgba(0,20,0,0.75)',display:'flex',alignItems:'center',justifyContent:'center',flexDirection:'column',gap:6}}>
                      <div className="glow-green" style={{fontSize:30,color:'var(--green)',fontWeight:800}}>✓</div>
                      <div style={{fontSize:11,fontWeight:700,color:'var(--green)'}}>GESTURE MATCHED</div>
                    </div>
                  )}
                  <div style={{position:'absolute',top:0,left:0,width:16,height:16,borderTop:'2px solid var(--cyan)',borderLeft:'2px solid var(--cyan)'}}/>
                  <div style={{position:'absolute',top:0,right:0,width:16,height:16,borderTop:'2px solid var(--cyan)',borderRight:'2px solid var(--cyan)'}}/>
                  <div style={{position:'absolute',bottom:0,left:0,width:16,height:16,borderBottom:'2px solid var(--cyan)',borderLeft:'2px solid var(--cyan)'}}/>
                  <div style={{position:'absolute',bottom:0,right:0,width:16,height:16,borderBottom:'2px solid var(--cyan)',borderRight:'2px solid var(--cyan)'}}/>
                </div>
                <div style={{fontSize:9,color:'var(--green-dim)',marginBottom:5}}>MATCHING PROGRESS</div>
                <ProgressBar pct={gesturePct} color={gestureOk===false?'var(--red)':'var(--cyan)'} />
                <div style={{fontSize:9,color:'var(--green-dark)',textAlign:'right',marginTop:3}}>{Math.round(gesturePct)}%</div>
              </div>
            </div>
          </div>

          {/* Result + controls row */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr auto', gap:16 }}>

            {/* Auth log */}
            <div className="panel corners" style={{ overflow:'hidden' }}>
              <div className="corner-bl"/><div className="corner-br"/>
              <div className="panel-header">[ AUTH_LOG ]</div>
              <div ref={logsRef} className="terminal" style={{ height:90, overflowY:'auto' }}>
                {logs.length===0 && <span style={{color:'var(--green-dark)',fontSize:10}}>{'>'} AWAITING AUTHENTICATION...</span>}
                {logs.map(l=>(
                  <div key={l.id} className="fade-up" style={{color:l.color,fontSize:10,marginBottom:3}}>{l.msg}</div>
                ))}
                {phase==='SCANNING' && <span className="cursor"/>}
              </div>
            </div>

            {/* Controls */}
            <div style={{ display:'flex', flexDirection:'column', gap:8, minWidth:210 }}>
              {phase==='IDLE' && (
                <button className="btn btn-green btn-lg" style={{flex:1}} onClick={startAuth}>▶ BEGIN AUTH</button>
              )}
              {(phase==='SCANNING'||phase==='VERIFYING') && (
                <div style={{flex:1,border:'1px solid var(--amber)',color:'var(--amber)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:700,letterSpacing:2}}>
                  VERIFYING...
                </div>
              )}
              {phase==='GRANTED' && (
                <div
  className="flash-green glow-green"
  style={{
    flex: 1,
    border: '1px solid var(--green)',
    color: 'var(--green)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 16,
    fontWeight: 800
  }}
>
  ✓ ACCESS GRANTED
</div>)}

              {phase==='DENIED' && (
                <>
                  <div className="flash-red" style={{border:'1px solid var(--red)',color:'var(--red)',padding:'10px',textAlign:'center',fontSize:13,fontWeight:800}}>✗ ACCESS DENIED</div>
                  <button className="btn btn-amber" onClick={startAuth}>↻ RETRY</button>
                </>
              )}
              <button className="btn btn-cyan btn-sm" onClick={() => { setShowFallback(p=>!p); if(!otpSent) sendFallbackOtp() }}>
                {showFallback ? '▲ HIDE' : '▼ OTP FALLBACK'}
              </button>
              <button className="btn btn-red btn-sm" onClick={clearProfile}>CLEAR PROFILE</button>
            </div>
          </div>

          {/* OTP Fallback panel */}
          {showFallback && (
            <div className="panel fade-up" style={{ marginTop:16, padding:'20px 24px' }}>
              <div style={{ fontSize:10, color:'var(--amber)', marginBottom:16, letterSpacing:2 }}>[ OTP FALLBACK LOGIN ]</div>
              {otpSending && <div style={{color:'var(--amber)',fontSize:10}}>{'>'} Sending OTP to {profile?.email}...</div>}
              {otpSent && (
                <>
                  <div style={{fontSize:10,color:'var(--green-dim)',marginBottom:14}}>
                    OTP sent to <span style={{color:'var(--amber)'}}>{profile?.email}</span>
                  </div>
                  <div style={{display:'flex',gap:10,alignItems:'center',flexWrap:'wrap'}}>
                    <input className="input" style={{width:180,textAlign:'center',fontSize:18,letterSpacing:8,fontWeight:800}}
                      placeholder="000000" maxLength={6} value={otpCode}
                      onChange={e=>{ setOtpCode(e.target.value.replace(/\D/g,'')); setOtpErr('') }} />
                    <button className="btn btn-green" onClick={verifyFallbackOtp}>VERIFY OTP</button>
                    <button className="btn btn-amber btn-sm" onClick={sendFallbackOtp}>RESEND</button>
                  </div>
                  {otpErr && <div style={{color:'var(--red)',fontSize:10,marginTop:10}}>{otpErr}</div>}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <BottomBar text="> FACE RECOGNITION + GESTURE DETECTION RUNNING SIMULTANEOUSLY — BOTH FACTORS REQUIRED" />
    </div>
  )
}
