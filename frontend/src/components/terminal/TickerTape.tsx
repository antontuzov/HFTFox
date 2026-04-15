import { useRef } from 'react'
import { useMarketStore, type TickerData } from '@/store/marketStore'
import { formatCurrency, formatPercent, getChangeColor } from '@/lib/utils'

/**
 * TickerTape - Scrolling ticker tape across the top of the dashboard.
 * Displays all tracked symbols with live prices and 24h changes.
 */
function TickerTape() {
  const { tickers } = useMarketStore()
  const scrollRef = useRef<HTMLDivElement>(null)

  const tickerEntries = Object.values(tickers)

  // Duplicate the items for seamless scrolling
  const displayItems = [...tickerEntries, ...tickerEntries]

  return (
    <div
      ref={scrollRef}
      className="flex items-center whitespace-nowrap ticker-tape h-full"
    >
      {displayItems.map((ticker: TickerData, index: number) => (
        <div
          key={`${ticker.symbol}-${index}`}
          className="flex items-center gap-2 px-4 font-mono text-xs"
        >
          <span className="text-terminal-text font-semibold">{ticker.symbol}</span>
          <span className="text-white">{formatCurrency(ticker.price)}</span>
          <span className={getChangeColor(ticker.change24h)}>
            {formatPercent(ticker.change24h)}
          </span>
          <span className="text-terminal-border">|</span>
        </div>
      ))}
      {tickerEntries.length === 0 && (
        <div className="flex items-center gap-4 px-4 font-mono text-xs text-terminal-muted">
          <span>Connecting to market data...</span>
        </div>
      )}
    </div>
  )
}

export default TickerTape
