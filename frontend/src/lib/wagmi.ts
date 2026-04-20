import { http, createConfig } from 'wagmi'
import { mainnet, arbitrum, optimism, polygon, base } from 'wagmi/chains'
import { injected, walletConnect, metaMask } from '@wagmi/connectors'

// Get API keys from environment variables
const walletConnectProjectId = import.meta.env.VITE_WALLET_CONNECT_PROJECT_ID
const alchemyId = import.meta.env.VITE_ALCHEMY_ID

// Validate required environment variables
if (!walletConnectProjectId || walletConnectProjectId === 'your_walletconnect_project_id_here') {
  console.warn('[HFTFox] Missing WalletConnect Project ID. Get one free at https://cloud.walletconnect.com')
}

if (!alchemyId || alchemyId === 'your_alchemy_api_key_here') {
  console.warn('[HFTFox] Missing Alchemy API Key. Get one free at https://www.alchemy.com')
}

// Configure custom RPC endpoints using Alchemy
// This prevents CORS errors from unreliable public endpoints like eth.merkle.io
export const wagmiConfig = createConfig({
  chains: [mainnet, arbitrum, optimism, polygon, base],
  transports: {
    [mainnet.id]: http(`https://eth-mainnet.g.alchemy.com/v2/${alchemyId || 'demo'}`),
    [arbitrum.id]: http(`https://arb-mainnet.g.alchemy.com/v2/${alchemyId || 'demo'}`),
    [optimism.id]: http(`https://opt-mainnet.g.alchemy.com/v2/${alchemyId || 'demo'}`),
    [polygon.id]: http(`https://polygon-mainnet.g.alchemy.com/v2/${alchemyId || 'demo'}`),
    [base.id]: http(`https://base-mainnet.g.alchemy.com/v2/${alchemyId || 'demo'}`),
  },
  connectors: [
    injected(),
    walletConnect({
      projectId: walletConnectProjectId || 'your_project_id_here',
      metadata: {
        name: 'HFTFox Terminal',
        description: 'Professional crypto trading terminal',
        url: typeof window !== 'undefined' ? window.location.origin : '',
        icons: [],
      },
      showQrModal: false, // Let RainbowKit handle the modal
    }),
    metaMask(),
  ],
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
