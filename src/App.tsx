import { useEffect } from 'react'
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AppStateProvider } from './state/AppState'
import { TopBar } from './components/TopBar'
import { Footer } from './components/Footer'
import { DemoPanel } from './components/DemoPanel'
import { EventNotification } from './components/EventNotification'
import Overview from './pages/Overview'
import TransferCredits from './pages/TransferCredits'
import Planner from './pages/Planner'
import WhatChanged from './pages/WhatChanged'
import StudyAbroad from './pages/StudyAbroad'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <AppStateProvider>
      <HashRouter>
        <ScrollToTop />
        <div className="flex min-h-screen flex-col">
          <TopBar />
          <main className="mx-auto w-full max-w-[1400px] flex-1 px-6 py-8 max-sm:px-4 max-sm:py-5">
            <Routes>
              <Route path="/" element={<Overview />} />
              <Route path="/transfer" element={<TransferCredits />} />
              <Route path="/planner" element={<Planner />} />
              <Route path="/changes" element={<WhatChanged />} />
              <Route path="/abroad" element={<StudyAbroad />} />
              <Route path="*" element={<Overview />} />
            </Routes>
          </main>
          <Footer />
        </div>
        <EventNotification />
        <DemoPanel />
      </HashRouter>
    </AppStateProvider>
  )
}
