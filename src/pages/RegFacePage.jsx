import React, { useState, useRef, useEffect } from 'react'
import * as faceapi from 'face-api.js'
import '@tensorflow/tfjs-backend-webgl'
import { useStore, PAGES } from '../store/useStore'
import { TopBar, BottomBar, ScanLine, ProgressBar, FaceSVG, StepIndicator } from '../components/UI'

export default function RegFacePage() {
  const setPage = useStore(s => s.setPage)

  const videoRef = useRef(null)
  const streamRef = useRef(null)

  const verifiedRef = useRef(false)
  const lastEARRef = useRef(0)

  const [webcam, setWebcam] = useState(false)
  const [done, setDone] = useState(false)
  const [pct, setPct] = useState(0)
  const [error, setError] = useState("")

  // ✅ Load models
  useEffect(() => {
    const init = async () => {
      try {
        const MODEL_URL = "/models"

        await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL)
        await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL)

        console.log("Models loaded ✅")
      } catch (err) {
        console.error("INIT ERROR ❌", err)
      }
    }

    init()
  }, [])

  // ✅ Start camera
  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 320, height: 240, facingMode: "user" }
        })

        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }

        streamRef.current = stream
        setWebcam(true)

        console.log("Camera started ✅")
      } catch (err) {
        console.error("Camera error ❌:", err)
        setError(err.message)
      }
    }

    startCamera()

    return () => {
      streamRef.current?.getTracks().forEach(t => t.stop())
    }
  }, [])

  // 👁️ EAR calculation
  const getEAR = (eye) => {
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
    const A = dist(eye[1], eye[5])
    const B = dist(eye[2], eye[4])
    const C = dist(eye[0], eye[3])
    return (A + B) / (2.0 * C)
  }

  // 🔥 TURNSTILE-LEVEL DETECTION (FAST)
  useEffect(() => {
    let interval

    if (webcam) {
      interval = setInterval(async () => {
        if (!videoRef.current || videoRef.current.readyState !== 4) return

        try {
          const detection = await faceapi
            .detectSingleFace(
              videoRef.current,
              new faceapi.TinyFaceDetectorOptions()
            )
            .withFaceLandmarks()

          if (!detection) {
            setPct(0)
            return
          }

          if (detection.detection.score < 0.8) return

          const leftEye = detection.landmarks.getLeftEye()
          const rightEye = detection.landmarks.getRightEye()

          const leftEAR = getEAR(leftEye)
          const rightEAR = getEAR(rightEye)

          const avgEAR = (leftEAR + rightEAR) / 2

          console.log("EAR:", avgEAR)

          // 🔄 progress
          setPct(prev => Math.min(prev + 3, 90))

          // ⚡ ADVANCED BLINK DETECTION
          const drop = lastEARRef.current - avgEAR

const suddenDrop = drop > 0.025   // 👈 reduced sensitivity
const eyeClosed = avgEAR < 0.24   // 👈 relaxed threshold

          if (!verifiedRef.current && suddenDrop && eyeClosed) {
            console.log("⚡ INSTANT BLINK DETECTED")
            console.log("REAL FACE VERIFIED ✅")

            verifiedRef.current = true
            setPct(100)
            setDone(true)

            // 🛑 stop camera
            streamRef.current?.getTracks().forEach(track => track.stop())

            // 🛑 stop loop
            clearInterval(interval)

            // 🚀 instant navigation
            setPage(PAGES.REGISTER_GESTURE)
          }

          lastEARRef.current = avgEAR

        } catch (err) {
          console.error("Detection error ❌", err)
        }

      }, 120) // ⚡ faster = instant feel
    }

    return () => clearInterval(interval)
  }, [webcam])

  return (
    <div className="page" style={{ background: 'var(--bg)' }}>
      <ScanLine />
      <TopBar left="AUTH::BIOMETRIC" right="STEP 2 / 4 — FACE CAPTURE" statusColor="var(--amber)" />

      <div className="flex-1 center overflow-auto" style={{ padding: '24px 16px' }}>
        <div style={{ width: 820, maxWidth: '95vw' }}>

          <StepIndicator steps={['USER INFO', 'FACE SCAN', 'GESTURE DEF', 'OTP VERIFY']} current={1} />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginTop: 20 }}>

            {/* LEFT */}
            <div className="panel-bright corners">
              <div className="panel-header">[ FACIAL BIOMETRIC CAPTURE ]</div>

              <div style={{ padding: 20 }}>
                <div className="cam-frame" style={{ aspectRatio: '4/3', position: 'relative' }}>

                  {webcam ? (
                    <video ref={videoRef} autoPlay muted playsInline style={{ width: '100%', height: '100%' }} />
                  ) : (
                    <div style={{ textAlign: "center" }}>
                      <FaceSVG />
                      <div style={{ color: "red" }}>{error}</div>
                    </div>
                  )}

                  {!done && webcam && <div className="scan-line" />}

                  {done && (
                    <div style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'rgba(0,20,0,0.8)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <h2 style={{ color: 'lime' }}>✅ VERIFIED</h2>
                    </div>
                  )}
                </div>

                <ProgressBar pct={pct} />

                <div style={{ marginTop: 10 }}>
                  👉 Blink once to verify instantly
                </div>
              </div>
            </div>

            {/* RIGHT */}
            <div className="panel" style={{ padding: 20 }}>
              <div>
                {'>'} Fast face detection<br />
                {'>'} Instant blink verification<br />
                {'>'} No delay system
              </div>

              <button
                className="btn btn-green btn-full"
                disabled={!done}
                onClick={() => setPage(PAGES.REGISTER_GESTURE)}
              >
                {done ? "PROCEED →" : "WAITING..."}
              </button>
            </div>

          </div>
        </div>
      </div>

      <BottomBar text="> TURNSTILE-LEVEL FACE AUTH ACTIVE" />
    </div>
  )
}