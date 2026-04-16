import { mainnet, arbitrum, optimism, polygon, base } from 'wagmi/chains'
import { getDefaultConfig } from '@rainbow-me/rainbowkit'

// Get WalletConnect project ID from environment
// Note: 'demo' is not a valid project ID. Get one from https://cloud.walletconnect.com
const walletConnectProjectId = import.meta.env.VITE_WALLET_CONNECT_PROJECT_ID || 'your_project_id_here'

// Configure Wagmi with RainbowKit default config
export const wagmiConfig = getDefaultConfig({
  appName: 'HFTFox Terminal',
  projectId: walletConnectProjectId,
  chains: [mainnet, arbitrum, optimism, polygon, base],
  ssr: false,
})

// Supported chains for display
export const supportedChains = [
  { id: mainnet.id, name: 'Ethereum', color: '#627EEA' },
  { id: arbitrum.id, name: 'Arbitrum', color: '#28A0F0' },
  { id: optimism.id, name: 'Optimism', color: '#FF0420' },
  { id: polygon.id, name: 'Polygon', color: '#8247E5' },
  { id: base.id, name: 'Base', color: '#0052FF' },
]

// Backend API configuration
export const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080'
export const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8080/ws'
