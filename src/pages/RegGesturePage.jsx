import React, { useState } from 'react'
import { useStore, PAGES } from '../store/useStore'
import { TopBar, BottomBar, ScanLine, GestureSVG, StepIndicator } from '../components/UI'

export const GESTURES = [
  { id:'OPEN_PALM', label:'OPEN PALM',   desc:'All 5 fingers fully extended', fingers:[1,1,1,1,1] },
  { id:'FIST',      label:'FIST',        desc:'All fingers closed tightly',   fingers:[0,0,0,0,0] },
  { id:'VICTORY',   label:'VICTORY ✌',  desc:'Index + Middle raised',        fingers:[0,1,1,0,0] },
  { id:'POINT',     label:'POINT ☝',    desc:'Only index finger raised',     fingers:[0,1,0,0,0] },
  { id:'THREE',     label:'THREE  ✋',   desc:'Index, Middle, Ring raised',   fingers:[0,1,1,1,0] },
  { id:'THUMBSUP',  label:'THUMBS UP 👍',desc:'Only thumb extended',         fingers:[1,0,0,0,0] },
  { id:'PINCH',     label:'PINCH 🤏',   desc:'Thumb + Index only',           fingers:[1,1,0,0,0] },
  { id:'ROCK',      label:'ROCK 🤘',    desc:'Index + Pinky raised',         fingers:[0,1,0,0,1] },
]

export default function RegGesturePage() {
  const setPage = useStore(s => s.setPage)
  const [selected, setSelected] = useState(null)
  const [confirmed, setConfirmed] = useState(false)

  const proceed = () => {
    if (!selected) return
    sessionStorage.setItem('reg_gesture', selected)
    setPage(PAGES.REGISTER_OTP)
  }

  const g = GESTURES.find(x => x.id === selected)

  return (
    <div className="page" style={{ background: 'var(--bg)' }}>
      <ScanLine />
      <TopBar left="AUTH::GESTURE" right="STEP 3 / 4 — GESTURE PASSWORD" statusColor="var(--amber)" />

      <div className="flex-1 center overflow-auto" style={{ padding:'24px 16px' }}>
        <div style={{ width: 820, maxWidth: '95vw' }}>

          <div style={{ marginBottom: 22, overflowX:'auto' }}>
            <StepIndicator steps={['USER INFO','FACE SCAN','GESTURE DEF','OTP VERIFY']} current={2} />
          </div>

          <div style={{ border:'1px solid var(--red)', padding:'10px 20px', marginBottom:24, textAlign:'center' }}>
            <span style={{ fontSize:10, color:'var(--red)', fontWeight:700, letterSpacing:2 }}>
              ⚠  YOUR GESTURE ACTS AS YOUR PASSWORD — CHOOSE A UNIQUE & MEMORABLE PATTERN  ⚠
            </span>
          </div>

          <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:20 }}>

            {/* Gesture grid */}
            <div className="panel-bright corners">
              <div className="corner-bl" /><div className="corner-br" />
              <div className="panel-header">[ SELECT YOUR GESTURE PASSWORD ]</div>
              <div style={{ padding:20 }}>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:12 }}>
                  {GESTURES.map(gesture => (
                    <div key={gesture.id}
                      className={`gesture-card ${selected === gesture.id ? 'selected' : ''}`}
                      onClick={() => { setSelected(gesture.id); setConfirmed(false) }}>
                      <div style={{ display:'flex', justifyContent:'center', marginBottom:8 }}>
                        <GestureSVG fingers={gesture.fingers} size={52} active={selected === gesture.id} />
                      </div>
                      <div style={{ fontSize:10, fontWeight:700, color: selected === gesture.id ? 'var(--green)' : 'var(--amber)', marginBottom:3 }}>
                        {gesture.label}
                      </div>
                      <div style={{ fontSize:8, color:'var(--green-dark)' }}>{gesture.desc}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right panel */}
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>

              {/* Preview */}
              <div className="panel corners" style={{ flex:1 }}>
                <div className="corner-bl" /><div className="corner-br" />
                <div className="panel-header">[ GESTURE PREVIEW ]</div>
                <div style={{ padding:20, display:'flex', flexDirection:'column', alignItems:'center', gap:16, flex:1 }}>
                  {selected ? (
                    <>
                      <GestureSVG fingers={g.fingers} size={100} active={true} />
                      <div style={{ textAlign:'center' }}>
                        <div style={{ fontSize:13, fontWeight:800, color:'var(--green)', marginBottom:4 }}>{g.label}</div>
                        <div style={{ fontSize:10, color:'var(--green-dim)' }}>{g.desc}</div>
                      </div>
                      <div style={{ width:'100%', border:'1px solid var(--green-dark)', padding:'10px 14px' }}>
                        <div style={{ fontSize:9, color:'var(--green-dark)', marginBottom:6 }}>GESTURE HASH (PREVIEW):</div>
                        <div style={{ fontSize:9, color:'var(--cyan)', wordBreak:'break-all' }}>
                          {btoa(selected).padEnd(32,'=').substring(0,32)}...
                        </div>
                      </div>
                    </>
                  ) : (
                    <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', color:'var(--green-dark)', fontSize:10 }}>
                      SELECT A GESTURE FROM THE LEFT
                    </div>
                  )}
                </div>
              </div>

              {/* Confirm */}
              <div className="panel" style={{ padding:20 }}>
                {selected && !confirmed && (
                  <div style={{ marginBottom:12 }}>
                    <div style={{ fontSize:10, color:'var(--amber)', marginBottom:10 }}>
                      ⚠ Confirm you will remember this gesture:
                    </div>
                    <button className="btn btn-amber btn-full" style={{ fontSize:11 }}
                      onClick={() => setConfirmed(true)}>
                      ✓ YES, I WILL REMEMBER THIS
                    </button>
                  </div>
                )}
                <button className="btn btn-green btn-full" style={{ fontSize:11 }}
                  onClick={proceed} disabled={!selected || !confirmed}>
                  {confirmed ? 'LOCK GESTURE & SEND OTP  →' : 'CONFIRM GESTURE FIRST'}
                </button>
                {selected && confirmed && (
                  <div style={{ fontSize:9, color:'var(--green)', marginTop:8, textAlign:'center' }}>
                    ✓ GESTURE CONFIRMED — READY TO PROCEED
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <BottomBar text="> MEDIAPIPE HANDS ENGINE READY — DEFINE YOUR GESTURE UNLOCK PATTERN" />
    </div>
  )
}
