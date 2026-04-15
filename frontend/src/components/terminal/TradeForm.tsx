import { useState, useCallback } from 'react'
import { useMarketStore } from '@/store/marketStore'
import { formatCurrency } from '@/lib/utils'

interface TradeFormProps {
  symbol: string
}

/**
 * TradeForm - Order placement panel supporting market and limit orders.
 * Currently implements mock order submission; integrate real exchange API later.
 */
function TradeForm({ symbol }: TradeFormProps) {
  const { tickers } = useMarketStore()
  const currentPrice = tickers[symbol]?.price ?? 0

  const [side, setSide] = useState<'buy' | 'sell'>('buy')
  const [orderType, setOrderType] = useState<'market' | 'limit'>('market')
  const [amount, setAmount] = useState('')
  const [price, setPrice] = useState(currentPrice.toString())
  const [leverage, setLeverage] = useState(1)

  // Update price when current price changes (for market orders)
  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()

      const orderData = {
        symbol,
        side,
        type: orderType,
        amount: parseFloat(amount),
        price: orderType === 'limit' ? parseFloat(price) : currentPrice,
        leverage,
        timestamp: Date.now(),
      }

      // Mock order submission
      console.log('[HFTFox] Order submitted:', orderData)

      // TODO: Send order to backend API or Hyperliquid SDK
      // fetch('/api/v1/orders', { method: 'POST', body: JSON.stringify(orderData) })

      // Reset form
      setAmount('')
      alert(`Mock ${side.toUpperCase()} order placed: ${amount} ${symbol} @ ${formatCurrency(orderData.price)}`)
    },
    [symbol, side, orderType, amount, price, leverage, currentPrice]
  )

  // Calculate total
  const total = (parseFloat(amount) || 0) * (orderType === 'limit' ? parseFloat(price) || 0 : currentPrice)

  return (
    <form onSubmit={handleSubmit} className="p-3 space-y-3 font-mono text-xs">
      {/* Buy/Sell toggle */}
      <div className="flex gap-1">
        <button
          type="button"
          onClick={() => setSide('buy')}
          className={`flex-1 py-1.5 rounded text-center transition-colors ${
            side === 'buy'
              ? 'bg-terminal-green text-terminal-bg font-semibold'
              : 'bg-terminal-bg text-terminal-muted hover:text-terminal-text'
          }`}
        >
          BUY
        </button>
        <button
          type="button"
          onClick={() => setSide('sell')}
          className={`flex-1 py-1.5 rounded text-center transition-colors ${
            side === 'sell'
              ? 'bg-terminal-red text-terminal-bg font-semibold'
              : 'bg-terminal-bg text-terminal-muted hover:text-terminal-text'
          }`}
        >
          SELL
        </button>
      </div>

      {/* Order type */}
      <div className="flex gap-2">
        <label className="flex items-center gap-1">
          <input
            type="radio"
            name="orderType"
            checked={orderType === 'market'}
            onChange={() => setOrderType('market')}
            className="accent-terminal-green"
          />
          <span className="text-terminal-muted">Market</span>
        </label>
        <label className="flex items-center gap-1">
          <input
            type="radio"
            name="orderType"
            checked={orderType === 'limit'}
            onChange={() => setOrderType('limit')}
            className="accent-terminal-green"
          />
          <span className="text-terminal-muted">Limit</span>
        </label>
      </div>

      {/* Price input (only for limit orders) */}
      {orderType === 'limit' && (
        <div>
          <label className="text-terminal-muted text-[10px] block mb-1">PRICE (USD)</label>
          <input
            type="number"
            step="any"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full bg-terminal-bg border border-terminal-border rounded px-2 py-1.5 text-white focus:border-terminal-green focus:outline-none"
            placeholder="0.00"
          />
        </div>
      )}

      {/* Amount input */}
      <div>
        <label className="text-terminal-muted text-[10px] block mb-1">
          AMOUNT ({symbol})
        </label>
        <input
          type="number"
          step="any"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full bg-terminal-bg border border-terminal-border rounded px-2 py-1.5 text-white focus:border-terminal-green focus:outline-none"
          placeholder="0.00"
        />
      </div>

      {/* Leverage slider */}
      <div>
        <div className="flex justify-between text-[10px] mb-1">
          <span className="text-terminal-muted">LEVERAGE</span>
          <span className="text-terminal-green">{leverage}x</span>
        </div>
        <input
          type="range"
          min="1"
          max="100"
          value={leverage}
          onChange={(e) => setLeverage(parseInt(e.target.value))}
          className="w-full accent-terminal-green"
        />
        <div className="flex justify-between text-[10px] text-terminal-muted">
          <span>1x</span>
          <span>25x</span>
          <span>50x</span>
          <span>75x</span>
          <span>100x</span>
        </div>
      </div>

      {/* Order total */}
      <div className="flex justify-between py-2 border-t border-terminal-border">
        <span className="text-terminal-muted">Total</span>
        <span className="text-white">{formatCurrency(total)}</span>
      </div>

      {/* Submit button */}
      <button
        type="submit"
        disabled={!amount || parseFloat(amount) <= 0}
        className={`w-full py-2 rounded font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
          side === 'buy'
            ? 'bg-terminal-green text-terminal-bg hover:bg-terminal-green/90'
            : 'bg-terminal-red text-terminal-bg hover:bg-terminal-red/90'
        }`}
      >
        {side === 'buy' ? 'Buy' : 'Sell'} {symbol} {orderType === 'market' ? 'Market' : 'Limit'}
      </button>
    </form>
  )
}

export default TradeForm
