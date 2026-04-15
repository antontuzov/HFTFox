import { Routes, Route, Navigate } from 'react-router-dom'
import { useAccount } from 'wagmi'

import LandingPage from '@/pages/LandingPage'
import Dashboard from '@/pages/Dashboard'

/**
 * Main application router.
 * Routes:
 *   /           - Public landing page (GitBook style)
 *   /dashboard  - Gated trading terminal (requires wallet connection)
 */
function App() {
  const { isConnected } = useAccount()

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route
        path="/dashboard"
        element={
          isConnected ? <Dashboard /> : <Navigate to="/" replace />
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
