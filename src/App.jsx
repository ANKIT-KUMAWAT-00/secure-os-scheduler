import React from 'react'
import { useStore, PAGES } from './store/useStore'
import BootPage       from './pages/BootPage'
import RegInfoPage    from './pages/RegInfoPage'
import RegFacePage    from './pages/RegFacePage'
import RegGesturePage from './pages/RegGesturePage'
import RegOTPPage     from './pages/RegOTPPage'
import RegDonePage    from './pages/RegDonePage'
import LoginPage      from './pages/LoginPage'
import DashboardPage  from './pages/DashboardPage'

export default function App() {
  const page = useStore(s => s.page)

  return (
    <>
      {page === PAGES.BOOT           && <BootPage />}
      {page === PAGES.REGISTER_INFO  && <RegInfoPage />}
      {page === PAGES.REGISTER_FACE  && <RegFacePage />}
      {page === PAGES.REGISTER_GESTURE && <RegGesturePage />}
      {page === PAGES.REGISTER_OTP   && <RegOTPPage />}
      {page === PAGES.REGISTER_DONE  && <RegDonePage />}
      {page === PAGES.LOGIN          && <LoginPage />}
      {page === PAGES.DASHBOARD      && <DashboardPage />}
    </>
  )
}
