import { useMemo } from 'react'
import { useOrderBook } from '@/hooks/useMarketData'
import { FixedSizeList as List } from 'react-window'
import { formatCurrency } from '@/lib/utils'

interface OrderBookProps {
  symbol: string
}

/**
 * OrderBook - Virtualized order book display with bid/ask ladder.
 * Uses react-window for performant rendering of large order books.
 */
function OrderBook({ symbol }: OrderBookProps) {
  const { data: orderBook, isLoading } = useOrderBook(symbol, 20)

  // Sort bids (descending) and asks (ascending)
  const sortedBids = useMemo(() => {
    if (!orderBook?.bids) return []
    return [...orderBook.bids].sort((a, b) => b.price - a.price)
  }, [orderBook?.bids])

  const sortedAsks = useMemo(() => {
    if (!orderBook?.asks) return []
    return [...orderBook.asks].sort((a, b) => a.price - b.price)
  }, [orderBook?.asks])

  // Calculate max size for depth visualization
  const maxBidSize = useMemo(() => {
    return sortedBids.length > 0 ? Math.max(...sortedBids.map((b) => b.size)) : 1
  }, [sortedBids])

  const maxAskSize = useMemo(() => {
    return sortedAsks.length > 0 ? Math.max(...sortedAsks.map((a) => a.size)) : 1
  }, [sortedAsks])

  // Combined items for virtualized list
  const allRows = useMemo(() => {
    const rows: Array<{ type: 'ask' | 'bid'; data: any; index: number }> = []
    
    sortedAsks.slice().reverse().forEach((ask, i) => {
      rows.push({ type: 'ask', data: ask, index: i })
    })
    
    sortedBids.forEach((bid, i) => {
      rows.push({ type: 'bid', data: bid, index: i })
    })
    
    return rows
  }, [sortedBids, sortedAsks])

  // Row renderer for virtualized list
  const RowRenderer = ({ index, style }: { index: number; style: React.CSSProperties }) => {
    const row = allRows[index]
    if (!row) return null

    const { type, data } = row
    const maxSize = type === 'ask' ? maxAskSize : maxBidSize
    const depthPct = (data.size / maxSize) * 100

    return (
      <div style={style} className="flex items-center px-2 text-xs font-mono relative overflow-hidden">
        {/* Depth bar */}
        <div
          className={`absolute right-0 top-0 bottom-0 opacity-10 ${
            type === 'ask' ? 'bg-terminal-red' : 'bg-terminal-green'
          }`}
          style={{ width: `${depthPct}%` }}
        />
        
        <span
          className={`flex-1 ${type === 'ask' ? 'text-terminal-red' : 'text-terminal-green'}`}
        >
          {formatCurrency(data.price)}
        </span>
        <span className="text-terminal-text">{data.size.toFixed(4)}</span>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="p-4 font-mono text-xs text-terminal-muted animate-pulse">
        Loading order book...
      </div>
    )
  }

  if (allRows.length === 0) {
    return (
      <div className="p-4 font-mono text-xs text-terminal-muted text-center">
        No order book data available
      </div>
    )
  }

  return (
    <div className="h-[calc(100%-28px)]">
      {/* Header */}
      <div className="flex justify-between px-2 py-1 text-[10px] font-mono text-terminal-muted border-b border-terminal-border">
        <span>PRICE</span>
        <span>SIZE</span>
      </div>

      {/* Virtualized list */}
      <List
        height={300}
        itemCount={allRows.length}
        itemSize={24}
        width={'100%'}
      >
        {RowRenderer}
      </List>

      {/* Spread indicator */}
      {sortedAsks.length > 0 && sortedBids.length > 0 && (
        <div className="px-2 py-1 text-[10px] font-mono text-terminal-muted border-t border-terminal-border">
          Spread: {formatCurrency(sortedAsks[0].price - sortedBids[sortedBids.length - 1].price)}
        </div>
      )}
    </div>
  )
}

export default OrderBook
