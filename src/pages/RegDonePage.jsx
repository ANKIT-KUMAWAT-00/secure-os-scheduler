import React, { useEffect } from 'react'
import { useStore, PAGES } from '../store/useStore'
import { TopBar, BottomBar, ScanLine, GlitchTitle } from '../components/UI'
import { GESTURES } from './RegGesturePage'

export default function RegDonePage() {
  const { profile, setPage } = useStore()
  const g = GESTURES.find(x => x.id === profile?.gesture)

  useEffect(() => {
    const t = setTimeout(() => setPage(PAGES.LOGIN), 4000)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="page" style={{ background:'var(--bg)' }}>
      <ScanLine />
      <TopBar left="AUTH::COMPLETE" right="REGISTRATION SUCCESSFUL" statusColor="var(--green)" />

      <div className="flex-1 center">
        <div style={{ width:580, maxWidth:'94vw', textAlign:'center' }}>

          {/* Big check */}
          <div className="glow-green" style={{ fontSize:72, marginBottom:20, animation:'fadeUp 0.5s ease' }}>✓</div>
          <GlitchTitle size={26}>USER REGISTERED SUCCESSFULLY</GlitchTitle>
          <div style={{ fontSize:11, color:'var(--amber)', letterSpacing:3, marginTop:12, marginBottom:32 }}>
            SYSTEM LOCKED — REDIRECTING TO LOGIN IN 4 SECONDS...
          </div>

          {/* Profile summary */}
          <div className="panel-bright" style={{ padding:0, marginBottom:24, textAlign:'left' }}>
            <div className="panel-header">[ REGISTRATION SUMMARY ]</div>
            <div style={{ padding:'20px 24px', display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
              {[
                { l:'OPERATOR NAME', v: profile?.name,        c:'var(--green)' },
                { l:'EMAIL',         v: profile?.email,       c:'var(--amber)' },
                { l:'FACE DATA',     v:'STORED (AES-256-GCM)',c:'var(--cyan)' },
                { l:'GESTURE KEY',   v: g?.label || profile?.gesture, c:'var(--green)' },
                { l:'FACE ID',       v: profile?.faceId,      c:'var(--cyan)' },
                { l:'ENROLLED AT',   v: new Date(profile?.createdAt).toLocaleString(), c:'var(--green-dim)' },
              ].map((item,i)=>(
                <div key={i} style={{ border:'1px solid var(--green-dark)', padding:'8px 12px' }}>
                  <div style={{ fontSize:8, color:'var(--green-dark)', marginBottom:3 }}>{item.l}</div>
                  <div style={{ fontSize:11, fontWeight:600, color:item.c }}>{item.v}</div>
                </div>
              ))}
            </div>
          </div>

          <button className="btn btn-green btn-full btn-lg" onClick={() => setPage(PAGES.LOGIN)}>
            PROCEED TO LOGIN NOW  →
          </button>
        </div>
      </div>

      <BottomBar text="> PROFILE SECURED — ALL BIOMETRIC DATA ENCRYPTED — SYSTEM LOCKED" color="var(--green)" />
    </div>
  )
}
