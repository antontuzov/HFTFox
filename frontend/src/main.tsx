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

// Validate environment variables on startup
const validateEnv = () => {
  const walletConnectId = import.meta.env.VITE_WALLET_CONNECT_PROJECT_ID
  const alchemyId = import.meta.env.VITE_ALCHEMY_ID

  if (!walletConnectId || walletConnectId === 'your_walletconnect_project_id_here') {
    console.error(
      '[HFTFox] ⚠️ WalletConnect Project ID is missing or invalid.\n' +
      'Get your free Project ID from: https://cloud.walletconnect.com\n' +
      'Add it to frontend/.env as VITE_WALLET_CONNECT_PROJECT_ID'
    )
  }

  if (!alchemyId || alchemyId === 'your_alchemy_api_key_here') {
    console.warn(
      '[HFTFox] ⚠️ Alchemy API Key is missing.\n' +
      'Without a valid key, you may experience CORS errors from public RPC endpoints.\n' +
      'Get your free API key from: https://www.alchemy.com\n' +
      'Add it to frontend/.env as VITE_ALCHEMY_ID'
    )
  }
}

validateEnv()

// Create a QueryClient instance with improved retry logic
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3, // Increased from 2 for better reliability
      staleTime: 5000,
      refetchOnWindowFocus: false,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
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
