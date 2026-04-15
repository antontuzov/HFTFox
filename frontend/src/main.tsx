import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { WagmiProvider } from 'wagmi'
import { RainbowKitProvider, darkTheme } from '@rainbow-me/rainbowkit'
import '@rainbow-me/rainbowkit/styles.css'

import { wagmiConfig } from '@/lib/wagmi'
import { useUserStore } from '@/store/userStore'
import App from './App'
import '@/styles/globals.css'

// Create a QueryClient instance
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5000,
      refetchOnWindowFocus: false,
    },
  },
})

// Custom RainbowKit theme matching Bloomberg Terminal aesthetic
const terminalTheme = darkTheme({
  accentColor: '#00FF88',
  accentColorForeground: '#0A0A0A',
  borderRadius: 'medium',
  fontStack: 'system',
  overlayBlur: 'small',
})

// Root component with all providers
function Root() {
  // Initialize theme from user store
  const theme = useUserStore((state) => state.theme)
  
  React.useEffect(() => {
    // Apply initial theme
    if (theme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [theme])

  return (
    <QueryClientProvider client={queryClient}>
      <WagmiProvider config={wagmiConfig}>
        <BrowserRouter>
          <RainbowKitProvider theme={terminalTheme} modalSize="compact">
            <App />
          </RainbowKitProvider>
        </BrowserRouter>
      </WagmiProvider>
    </QueryClientProvider>
  )
}

// Mount the app
const rootElement = document.getElementById('root')
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <Root />
    </React.StrictMode>
  )
}
