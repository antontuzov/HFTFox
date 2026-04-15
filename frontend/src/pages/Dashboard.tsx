import { useState, useCallback, useEffect } from 'react'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useAccount } from 'wagmi'
import { useNavigate } from 'react-router-dom'
import { Responsive, WidthProvider } from 'react-grid-layout'
import 'react-grid-layout/css/styles.css'
import 'react-resizable/css/styles.css'

import { useUserStore } from '@/store/userStore'
import { useMarketStore } from '@/store/marketStore'
import { formatCurrency, formatPercent, getChangeColor, truncateAddress } from '@/lib/utils'

import TickerTape from '@/components/terminal/TickerTape'
import OrderBook from '@/components/terminal/OrderBook'
import ChartPanel from '@/components/terminal/ChartPanel'
import TradeForm from '@/components/terminal/TradeForm'

const ResponsiveGridLayout = WidthProvider(Responsive)

/**
 * Dashboard - Bloomberg Terminal-style trading interface.
 * Features:
 * - Always dark theme
 * - Multi-panel draggable/resizable layout
 * - Neon green/red accents for price movements
 * - Monospace font for data display
 */
function Dashboard() {
  const navigate = useNavigate()
  const { address, isConnected } = useAccount()
  const { tickers, wsConnected } = useMarketStore()

  // Default layout for grid panels
  const [layout, setLayout] = useState([
    { i: 'ticker', x: 0, y: 0, w: 12, h: 1, static: true },
    { i: 'chart', x: 0, y: 1, w: 8, h: 6 },
    { i: 'orderbook', x: 8, y: 1, w: 4, h: 6 },
    { i: 'trade', x: 0, y: 7, w: 3, h: 4 },
    { i: 'positions', x: 3, y: 7, w: 5, h: 4 },
    { i: 'polymarket', x: 8, y: 7, w: 4, h: 4 },
  ])

  // Active symbol for chart/orderbook
  const [activeSymbol, setActiveSymbol] = useState('BTC')

  // Handle layout change
  const onLayoutChange = useCallback((newLayout: any[]) => {
    setLayout(newLayout)
    useUserStore.getState().setDashboardLayout(newLayout)
  }, [])

  // Redirect if not connected
  useEffect(() => {
    if (!isConnected) {
      navigate('/')
    }
  }, [isConnected, navigate])

  // Load saved layout
  useEffect(() => {
    const savedLayout = useUserStore.getState().dashboardLayout
    if (savedLayout) {
      setLayout(savedLayout)
    }
  }, [])

  return (
    <div className="min-h-screen bg-terminal-bg text-terminal-text font-sans">
      {/* Top Bar */}
      <header className="h-12 bg-terminal-panel border-b border-terminal-border flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <span className="text-terminal-green font-bold text-lg">🦊 HFTFox</span>
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className={`inline-block w-2 h-2 rounded-full ${wsConnected ? 'bg-terminal-green' : 'bg-terminal-red'}`} />
            <span className="text-terminal-muted">{wsConnected ? 'LIVE' : 'OFFLINE'}</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs font-mono text-terminal-muted">
            {address && truncateAddress(address)}
          </span>
          <ConnectButton
            showBalance={false}
            chainStatus="icon"
          />
        </div>
      </header>

      {/* Ticker Tape */}
      <div className="h-8 bg-terminal-panel border-b border-terminal-border overflow-hidden">
        <TickerTape />
      </div>

      {/* Main Grid Layout */}
      <ResponsiveGridLayout
        className="layout"
        layouts={{ lg: layout }}
        breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480 }}
        cols={{ lg: 12, md: 10, sm: 6, xs: 4 }}
        rowHeight={40}
        margin={[8, 8]}
        containerPadding={[8, 8]}
        isDraggable
        isResizable
        onLayoutChange={onLayoutChange}
        draggableHandle=".panel-drag-handle"
      >
        {/* Ticker Strip */}
        <div key="ticker" className="bg-terminal-panel rounded border border-terminal-border overflow-hidden">
          <div className="panel-drag-handle h-6 bg-terminal-bg/50 cursor-move flex items-center px-2 text-xs font-mono text-terminal-muted">
            MARKET OVERVIEW
          </div>
          <div className="flex gap-4 px-4 py-1 overflow-x-auto font-mono text-xs">
            {Object.values(tickers).map((ticker) => (
              <button
                key={ticker.symbol}
                onClick={() => setActiveSymbol(ticker.symbol)}
                className={`flex items-center gap-2 px-2 py-1 rounded transition-colors whitespace-nowrap ${
                  activeSymbol === ticker.symbol
                    ? 'bg-terminal-border'
                    : 'hover:bg-terminal-border/50'
                }`}
              >
                <span className="text-terminal-text">{ticker.symbol}</span>
                <span className="text-white">{formatCurrency(ticker.price)}</span>
                <span className={getChangeColor(ticker.change24h)}>
                  {formatPercent(ticker.change24h)}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Chart Panel */}
        <div key="chart" className="bg-terminal-panel rounded border border-terminal-border overflow-hidden">
          <div className="panel-drag-handle h-7 bg-terminal-bg/50 cursor-move flex items-center justify-between px-3">
            <span className="text-xs font-mono text-terminal-muted">
              CHART — {activeSymbol}/USD — 1H
            </span>
          </div>
          <ChartPanel symbol={activeSymbol} />
        </div>

        {/* Order Book Panel */}
        <div key="orderbook" className="bg-terminal-panel rounded border border-terminal-border overflow-hidden">
          <div className="panel-drag-handle h-7 bg-terminal-bg/50 cursor-move flex items-center px-3">
            <span className="text-xs font-mono text-terminal-muted">
              ORDER BOOK — {activeSymbol}
            </span>
          </div>
          <OrderBook symbol={activeSymbol} />
        </div>

        {/* Trade Form Panel */}
        <div key="trade" className="bg-terminal-panel rounded border border-terminal-border overflow-hidden">
          <div className="panel-drag-handle h-7 bg-terminal-bg/50 cursor-move flex items-center px-3">
            <span className="text-xs font-mono text-terminal-muted">TRADE</span>
          </div>
          <TradeForm symbol={activeSymbol} />
        </div>

        {/* Positions & Balances Panel */}
        <div key="positions" className="bg-terminal-panel rounded border border-terminal-border overflow-hidden">
          <div className="panel-drag-handle h-7 bg-terminal-bg/50 cursor-move flex items-center px-3">
            <span className="text-xs font-mono text-terminal-muted">
              POSITIONS & BALANCES
            </span>
          </div>
          <PositionsPanel />
        </div>

        {/* Polymarket Panel */}
        <div key="polymarket" className="bg-terminal-panel rounded border border-terminal-border overflow-hidden">
          <div className="panel-drag-handle h-7 bg-terminal-bg/50 cursor-move flex items-center px-3">
            <span className="text-xs font-mono text-terminal-muted">
              POLYMARKET
            </span>
          </div>
          <PolymarketPanel />
        </div>
      </ResponsiveGridLayout>
    </div>
  )
}

/**
 * PositionsPanel - Shows mock positions and account balance.
 */
function PositionsPanel() {
  const mockPositions = [
    { symbol: 'BTC', side: 'long', size: 0.5, entryPrice: 41500, currentPrice: 42000, pnl: 250, pnlPct: 1.2, leverage: 5 },
    { symbol: 'ETH', side: 'short', size: 5, entryPrice: 2250, currentPrice: 2200, pnl: 250, pnlPct: 2.2, leverage: 3 },
  ]

  return (
    <div className="p-3 font-mono text-xs">
      {/* Account summary */}
      <div className="grid grid-cols-3 gap-4 mb-4 pb-3 border-b border-terminal-border">
        <div>
          <div className="text-terminal-muted text-[10px]">EQUITY</div>
          <div className="text-white">$50,000.00</div>
        </div>
        <div>
          <div className="text-terminal-muted text-[10px]">FREE MARGIN</div>
          <div className="text-white">$35,000.00</div>
        </div>
        <div>
          <div className="text-terminal-muted text-[10px]">TOTAL P&L</div>
          <div className="text-terminal-green">+$500.00</div>
        </div>
      </div>

      {/* Positions */}
      <div className="text-terminal-muted text-[10px] mb-2">OPEN POSITIONS</div>
      <div className="space-y-2">
        {mockPositions.map((pos) => (
          <div key={pos.symbol} className="grid grid-cols-5 gap-2 py-1">
            <div>
              <span className="text-terminal-text">{pos.symbol}</span>
              <span className={`ml-1 ${pos.side === 'long' ? 'text-terminal-green' : 'text-terminal-red'}`}>
                {pos.side.toUpperCase()}
              </span>
            </div>
            <div className="text-terminal-text">{pos.size}</div>
            <div className="text-terminal-muted">{formatCurrency(pos.entryPrice)}</div>
            <div className="text-white">{formatCurrency(pos.currentPrice)}</div>
            <div className={getChangeColor(pos.pnlPct)}>
              {pos.pnlPct > 0 ? '+' : ''}{formatCurrency(pos.pnl)} ({formatPercent(pos.pnlPct)})
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * PolymarketPanel - Shows active prediction market events.
 */
function PolymarketPanel() {
  const { polymarketEvents } = useMarketStore()

  return (
    <div className="p-3 font-mono text-xs overflow-y-auto max-h-[160px]">
      <div className="text-terminal-muted text-[10px] mb-2">PREDICTION MARKETS</div>
      {polymarketEvents.length === 0 ? (
        <div className="text-terminal-muted text-center py-4">Loading events...</div>
      ) : (
        <div className="space-y-2">
          {polymarketEvents.slice(0, 5).map((event: any, i: number) => (
            <div key={i} className="py-1 border-b border-terminal-border/50 last:border-0">
              <div className="text-terminal-text text-[10px] truncate">{event.title}</div>
              {event.markets?.slice(0, 2).map((market: any, j: number) => (
                <div key={j} className="flex justify-between text-[10px]">
                  <span className="text-terminal-muted truncate max-w-[200px]">{market.question}</span>
                  <span className="text-terminal-green">{market.outcome_prices}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Dashboard
