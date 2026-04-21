import { create } from 'zustand'

export const PAGES = {
  BOOT: 'BOOT',
  REGISTER_INFO: 'REGISTER_INFO',
  REGISTER_FACE: 'REGISTER_FACE',
  REGISTER_GESTURE: 'REGISTER_GESTURE',
  REGISTER_OTP: 'REGISTER_OTP',
  REGISTER_DONE: 'REGISTER_DONE',
  LOGIN: 'LOGIN',
  DASHBOARD: 'DASHBOARD',
}

export const COLORS = [
  '#00ff41','#ffaa00','#00ffff','#ff4444','#ff44ff',
  '#44aaff','#aaff44','#ffff44','#ff8844','#44ffaa',
]

export const useStore = create((set, get) => ({
  page: PAGES.BOOT,
  setPage: (page) => set({ page }),

  // User profile
  profile: null,
  loadProfile: () => {
    try {
      const raw = localStorage.getItem('ossch_profile')
      if (raw) { set({ profile: JSON.parse(raw), page: PAGES.LOGIN }) }
      else      { set({ page: PAGES.REGISTER_INFO }) }
    } catch { set({ page: PAGES.REGISTER_INFO }) }
  },
  saveProfile: (p) => {
    localStorage.setItem('ossch_profile', JSON.stringify(p))
    set({ profile: p })
  },
  clearProfile: () => {
    localStorage.removeItem('ossch_profile')
    set({ profile: null, page: PAGES.REGISTER_INFO })
  },

  // Terminal log
  logs: [],
  log: (msg, type = 'info') => {
    const ts = new Date().toLocaleTimeString('en-US', { hour12: false })
    set(s => ({ logs: [...s.logs.slice(-300), { msg, type, ts, id: Date.now() + Math.random() }] }))
  },
  clearLogs: () => set({ logs: [] }),

  // Processes
  processes: [],
  colorIdx: 0,
  addProcess: (p) => set(s => ({ processes: [...s.processes, p] })),
  removeProcess: (id) => set(s => ({ processes: s.processes.filter(p => p.id !== id) })),
  clearProcesses: () => set({ processes: [], colorIdx: 0 }),
  setProcesses: (processes) => set({ processes }),
  nextColor: () => {
    const s = get()
    const c = COLORS[s.colorIdx % COLORS.length]
    set({ colorIdx: s.colorIdx + 1 })
    return c
  },

  // Simulation
  algo: 'FCFS',
  setAlgo: (a) => set({ algo: a }),
  quantum: 4,
  setQuantum: (q) => set({ quantum: q }),
  result: null,
  setResult: (r) => set({ result: r }),
  animStep: 0,
  setAnimStep: (n) => set({ animStep: n }),
  running: false,
  setRunning: (v) => set({ running: v }),
  paused: false,
  setPaused: (v) => set({ paused: v }),
}))
