import { useQuery } from '@tanstack/react-query'
import { API_BASE_URL } from '@/lib/wagmi'
import type { TickerData, KlineData, OrderBookData } from '@/store/marketStore'

// Fetch all tickers
export function useTickers() {
  return useQuery<{ tickers: TickerData[] }>({
    queryKey: ['tickers'],
    queryFn: async () => {
      const res = await fetch(`${API_BASE_URL}/api/v1/tickers`)
      if (!res.ok) throw new Error('Failed to fetch tickers')
      return res.json()
    },
    refetchInterval: 10000, // Refetch every 10 seconds
  })
}

// Fetch single ticker
export function useTicker(symbol: string) {
  return useQuery<TickerData>({
    queryKey: ['ticker', symbol],
    queryFn: async () => {
      const res = await fetch(`${API_BASE_URL}/api/v1/tickers/${symbol}`)
      if (!res.ok) throw new Error('Failed to fetch ticker')
      return res.json()
    },
    refetchInterval: 10000,
    enabled: !!symbol,
  })
}

// Fetch order book
export function useOrderBook(symbol: string, depth: number = 20) {
  return useQuery<OrderBookData>({
    queryKey: ['orderbook', symbol, depth],
    queryFn: async () => {
      const res = await fetch(`${API_BASE_URL}/api/v1/orderbook/${symbol}?depth=${depth}`)
      if (!res.ok) throw new Error('Failed to fetch order book')
      return res.json()
    },
    refetchInterval: 5000,
    enabled: !!symbol,
  })
}

// Fetch kline/candlestick data
export function useKlines(symbol: string, interval: string = '1h', days: number = 7) {
  return useQuery<{ klines: KlineData[]; source: string }>({
    queryKey: ['klines', symbol, interval, days],
    queryFn: async () => {
      const res = await fetch(
        `${API_BASE_URL}/api/v1/klines/${symbol}?interval=${interval}&days=${days}`
      )
      if (!res.ok) throw new Error('Failed to fetch klines')
      return res.json()
    },
    refetchInterval: 60000, // Refetch every minute
    enabled: !!symbol,
  })
}

// Fetch market overview
export function useMarketOverview() {
  return useQuery({
    queryKey: ['marketOverview'],
    queryFn: async () => {
      const res = await fetch(`${API_BASE_URL}/api/v1/markets`)
      if (!res.ok) throw new Error('Failed to fetch market overview')
      return res.json()
    },
    refetchInterval: 30000,
  })
}

// Fetch Polymarket events
export function usePolymarketEvents(limit: number = 10) {
  return useQuery({
    queryKey: ['polymarketEvents', limit],
    queryFn: async () => {
      const res = await fetch(`${API_BASE_URL}/api/v1/polymarket/events?limit=${limit}`)
      if (!res.ok) throw new Error('Failed to fetch Polymarket events')
      return res.json()
    },
    refetchInterval: 60000,
  })
}

// Fetch health status
export function useHealth() {
  return useQuery<{ status: string; timestamp: string; clients: number }>({
    queryKey: ['health'],
    queryFn: async () => {
      const res = await fetch(`${API_BASE_URL}/api/v1/health`)
      if (!res.ok) throw new Error('Health check failed')
      return res.json()
    },
    refetchInterval: 30000,
  })
}
