import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import { WS_URL } from '@/lib/wagmi'

// Type definitions for market data
export interface TickerData {
  symbol: string
  price: number
  volume24h: number
  marketCap: number
  change24h: number
  source: string
}

export interface OrderBookLevel {
  price: number
  size: number
  n?: number
}

export interface OrderBookData {
  coin: string
  bids: OrderBookLevel[]
  asks: OrderBookLevel[]
  time: number
}

export interface KlineData {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface PositionData {
  symbol: string
  side: 'long' | 'short'
  size: number
  entryPrice: number
  currentPrice: number
  pnl: number
  pnlPct: number
  leverage: number
}

export interface MarketState {
  // Tickers
  tickers: Record<string, TickerData>

  // Order books
  orderBooks: Record<string, OrderBookData>

  // Kline data for charts
  klines: Record<string, KlineData[]>

  // Polymarket events
  polymarketEvents: unknown[]

  // WebSocket connection status
  wsConnected: boolean
  wsReconnecting: boolean

  // Actions
  setTicker: (symbol: string, data: TickerData) => void
  setTickers: (data: Record<string, TickerData>) => void
  setOrderBook: (symbol: string, data: OrderBookData) => void
  setKlines: (symbol: string, data: KlineData[]) => void
  setPolymarketEvents: (events: unknown[]) => void
  setWsStatus: (connected: boolean) => void
}

// WebSocket message type
interface WSMessage {
  type: string
  channel: string
  payload: unknown
}

/**
 * Create and manage a WebSocket connection.
 * Singleton pattern - only one connection is maintained.
 */
let wsInstance: WebSocket | null = null
let reconnectTimeout: ReturnType<typeof setTimeout> | null = null

function createWebSocket(store: MarketState) {
  if (wsInstance) return wsInstance

  const connect = () => {
    store.setWsStatus(false)

    try {
      const ws = new WebSocket(WS_URL)
      wsInstance = ws

      ws.onopen = () => {
        console.log('[HFTFox] WebSocket connected')
        store.setWsStatus(true)

        // Subscribe to all ticker updates
        const subscribeMsg = JSON.stringify({
          type: 'subscribe',
          channel: '*',
        })
        ws.send(subscribeMsg)
      }

      ws.onmessage = (event) => {
        try {
          const msg: WSMessage = JSON.parse(event.data)

          if (msg.type === 'data') {
            if (msg.channel === 'ticker:all' && msg.payload) {
              store.setTickers(msg.payload as Record<string, TickerData>)
            } else if (msg.channel.startsWith('ticker:') && msg.payload && typeof msg.payload === 'object' && 'symbol' in msg.payload) {
              const payload = msg.payload as Record<string, unknown>
              store.setTicker(payload.symbol as string, msg.payload as TickerData)
            } else if (msg.channel.startsWith('orderbook:') && msg.payload) {
              const payload = msg.payload as Record<string, unknown>
              store.setOrderBook((payload.coin as string) || msg.channel.split(':')[1], msg.payload as OrderBookData)
            } else if (msg.channel === 'polymarket:events' && msg.payload) {
              store.setPolymarketEvents(msg.payload as unknown[])
            }
          }
        } catch (err) {
          console.error('[HFTFox] WebSocket message parse error:', err)
        }
      }

      ws.onclose = () => {
        console.log('[HFTFox] WebSocket disconnected')
        store.setWsStatus(false)
        wsInstance = null

        // Attempt reconnect after 3 seconds
        reconnectTimeout = setTimeout(connect, 3000)
      }

      ws.onerror = (error) => {
        console.error('[HFTFox] WebSocket error:', error)
        ws.close()
      }
    } catch (err) {
      console.error('[HFTFox] WebSocket connection failed:', err)
      reconnectTimeout = setTimeout(connect, 3000)
    }
  }

  connect()
  return wsInstance
}

/**
 * Market data store with WebSocket subscription.
 * All real-time market data flows through this store.
 */
export const useMarketStore = create<MarketState>()(
  subscribeWithSelector((set) => ({
    // Initial state
    tickers: {},
    orderBooks: {},
    klines: {},
    polymarketEvents: [],
    wsConnected: false,
    wsReconnecting: false,

    // Actions
    setTicker: (symbol: string, data: TickerData) => {
      set((state) => ({
        tickers: { ...state.tickers, [symbol]: data }
      }))
    },

    setTickers: (data: Record<string, TickerData>) => {
      set({ tickers: data })
    },

    setOrderBook: (symbol: string, data: OrderBookData) => {
      set((state) => ({
        orderBooks: { ...state.orderBooks, [symbol]: data }
      }))
    },

    setKlines: (symbol: string, data: KlineData[]) => {
      set((state) => ({
        klines: { ...state.klines, [symbol]: data }
      }))
    },

    setPolymarketEvents: (events: unknown[]) => {
      set({ polymarketEvents: events })
    },

    setWsStatus: (connected: boolean) => {
      set({ wsConnected: connected, wsReconnecting: !connected })
    },
  }))
)

// Initialize WebSocket on module load
createWebSocket(useMarketStore.getState())

// Cleanup on page unload
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    if (wsInstance) {
      wsInstance.close()
      wsInstance = null
    }
    if (reconnectTimeout) {
      clearTimeout(reconnectTimeout)
    }
  })
}

export default useMarketStore
