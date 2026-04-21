# ☠ SECURE OS PROCESS SCHEDULING VISUALIZER v2.0
### AI-Based Multi-Factor Authentication + OS Simulation

```
╔══════════════════════════════════════════════════════════════╗
║   CLASSIFIED — B.TECH CSE PROJECT — CLEARANCE LEVEL 5       ║
║   Face Recognition + Gesture Password + Real Email OTP       ║
╚══════════════════════════════════════════════════════════════╝
```

---

## 🚀 QUICK START (3 commands)

```bash
cd secure-os-scheduler
npm install
npm run dev
```
Open → **http://localhost:5173**

> First `npm install` takes 1-2 minutes (downloads ~50MB of packages)

---

## 📧 SETTING UP REAL EMAIL OTP (Free — No Backend Needed)

This project uses **EmailJS** to send actual OTP emails straight from the browser.

### Step 1 — Create Free EmailJS Account
1. Go to → **https://www.emailjs.com**
2. Click "Sign Up Free" (free tier: 200 emails/month)

### Step 2 — Add Email Service
1. Dashboard → **Email Services** → **Add New Service**
2. Choose **Gmail** (or Outlook / Yahoo)
3. Click **Connect Account** → authorize your Gmail
4. Note your **Service ID** (e.g. `service_abc123`)

### Step 3 — Create Email Template
1. Dashboard → **Email Templates** → **Create New Template**
2. Set Subject: `Your OTP — Secure OS Scheduler`
3. Set Body:
   ```
   Hello {{to_name}},

   Your One-Time Password (OTP) is:

   ┌─────────────┐
   │  {{otp_code}}  │
   └─────────────┘

   This OTP is valid for 10 minutes.
   Do not share it with anyone.

   — Secure OS Scheduler System
   ```
4. **Save** the template
5. Note your **Template ID** (e.g. `template_xyz789`)

### Step 4 — Get Your Public Key
1. Dashboard → **Account** → **General**
2. Copy your **Public Key** (e.g. `AbCdEfGhIjKlMnOp`)

### Step 5 — Configure the App
Open `src/hooks/useEmailOTP.js` and replace:

```js
const SERVICE_ID  = 'YOUR_SERVICE_ID'    // → 'service_abc123'
const TEMPLATE_ID = 'YOUR_TEMPLATE_ID'   // → 'template_xyz789'
const PUBLIC_KEY  = 'YOUR_PUBLIC_KEY'    // → 'AbCdEfGhIjKlMnOp'
```

Save → **Real OTP emails will now be sent!** ✅

> **Without configuration:** App runs in DEMO MODE — OTP is shown directly in the UI console/log panel so you can still test everything.

---

## 🖥️ PAGE STRUCTURE (Separate Full-Screen Pages)

```
BOOT PAGE
  │  Animated system boot sequence
  │  Scans user database
  ▼
REGISTER — Step 1: USER INFO
  │  Enter name + email address
  ▼
REGISTER — Step 2: FACE SCAN
  │  Webcam face capture + 128-point landmark mapping
  │  Progress bar + biometric log
  ▼
REGISTER — Step 3: GESTURE DEFINITION
  │  Choose from 8 hand gestures as your password
  │  Must confirm selection before proceeding
  ▼
REGISTER — Step 4: OTP VERIFICATION
  │  Real OTP sent via EmailJS to your email
  │  6-box OTP input with paste support
  │  Resend functionality included
  ▼
REGISTER DONE
  │  Profile summary shown
  │  Auto-redirects to Login in 4 seconds
  ▼
LOGIN PAGE
  │  Face Recognition (webcam or simulation)
  │  Gesture Verification (simultaneous)
  │  OTP Fallback option
  │  Access Granted / Denied result
  ▼
DASHBOARD — 4 TABS
  ├── ▶ SIMULATION    — Process input, algorithm selector, live Gantt chart
  ├── 📊 ANALYTICS   — Chart.js graphs (WT, TAT, CPU util, throughput)
  ├── ⚡ COMPARE     — Run all 6 algorithms, comparison matrix
  └── > TERMINAL     — Live scrolling event log with color-coded types
```

---

## 📐 ALGORITHMS IMPLEMENTED

| Algorithm | Type | Description |
|-----------|------|-------------|
| **FCFS** | Non-Preemptive | First Come First Serve |
| **SJF** | Non-Preemptive | Shortest Job First |
| **SRTF** | Preemptive | Shortest Remaining Time First |
| **RR** | Preemptive | Round Robin (configurable quantum) |
| **PRIORITY** | Non-Preemptive | Priority-based scheduling |
| **MLFQ** | Preemptive | Multi-Level Feedback Queue (3 queues) |

Each algorithm outputs: Gantt chart, per-process WT/TAT, avg WT, avg TAT, CPU utilization, throughput.

---

## 🗂️ PROJECT STRUCTURE

```
secure-os-scheduler/
├── index.html
├── vite.config.js
├── package.json
└── src/
    ├── main.jsx              # React entry point
    ├── App.jsx               # SPA page router
    ├── index.css             # Full hacker theme CSS
    │
    ├── store/
    │   └── useStore.js       # Zustand global state
    │
    ├── hooks/
    │   └── useEmailOTP.js    # ← CONFIGURE EMAILJS HERE
    │
    ├── algorithms/
    │   └── scheduling.js     # All 6 scheduling algorithms
    │
    ├── components/
    │   └── UI.jsx            # Shared UI components
    │
    └── pages/
        ├── BootPage.jsx          # Boot animation
        ├── RegInfoPage.jsx       # Step 1: User info
        ├── RegFacePage.jsx       # Step 2: Face scan
        ├── RegGesturePage.jsx    # Step 3: Gesture
        ├── RegOTPPage.jsx        # Step 4: Real OTP
        ├── RegDonePage.jsx       # Registration complete
        ├── LoginPage.jsx         # Dual-factor login
        ├── DashboardPage.jsx     # Main dashboard + tabs
        └── tabs/
            ├── SimTab.jsx        # Simulation engine
            ├── AnalyticsTab.jsx  # Chart.js analytics
            ├── CompareTab.jsx    # Algorithm comparison
            └── TerminalTab.jsx   # Event terminal
```

---

## 🔧 TECH STACK

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| State | Zustand |
| Charts | Chart.js 4 + react-chartjs-2 |
| Email OTP | @emailjs/browser v4 |
| Fonts | JetBrains Mono (Google Fonts) |
| Styling | Pure CSS (no Tailwind — custom hacker theme) |
| Storage | localStorage (profile) + sessionStorage (reg flow) |

---

## 🎨 VISUAL DESIGN

- **Background:** `#060c06` — near-black deep green
- **Primary:** `#00ff41` — matrix neon green
- **Accent:** `#ffaa00` — amber highlights
- **Data:** `#00ffff` — cyan for charts
- **Alerts:** `#ff2222` — red for errors/denied
- **Font:** JetBrains Mono — perfect monospace hacker terminal feel
- **Effects:** Scanline overlay, grid overlay, corner brackets, neon glow text, blinking cursor, fade-up animations

---

## 🔮 DEMO FLOW

1. **npm run dev** → Boot screen with animated log
2. First visit → Registration (4 separate pages)
   - Enter name + email
   - Face scan (webcam or simulated)
   - Pick gesture password
   - Enter OTP (real email or shown in log in demo mode)
3. **Login** → Click BEGIN AUTH → face + gesture scanned simultaneously → ACCESS GRANTED
4. **Dashboard**:
   - **Simulation tab** → Add/generate processes → select algorithm → RUN → watch Gantt animate
   - **Analytics tab** → Bar/line/doughnut charts auto-generated
   - **Compare tab** → Click "Run All Algorithms" → benchmark table
   - **Terminal tab** → Full event log with timestamps

---

## ⚠️ NOTES

- Profile stored in **localStorage** — persists across browser sessions
- Click **CLEAR PROFILE** on login page to re-register
- Webcam access is requested but not required (simulation mode works without it)
- OTP is valid logic — entering wrong code shows error and allows retry
- All scheduling algorithm implementations are pure JavaScript (no external libraries)

---

```
☠  AUTHORIZED PERSONNEL ONLY  ///  SESSION MONITORED
CLEARANCE LEVEL 5  ///  UNAUTHORIZED ACCESS PROSECUTED
```
