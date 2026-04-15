import { useEffect, useRef, useState } from 'react'
import { createChart, ColorType, CrosshairMode } from 'lightweight-charts'
import type { IChartApi, ISeriesApi, CandlestickData, UTCTimestamp } from 'lightweight-charts'
import { useKlines } from '@/hooks/useMarketData'
import type { KlineData } from '@/store/marketStore'

interface ChartPanelProps {
  symbol: string
}

/**
 * ChartPanel - TradingView Lightweight Charts integration.
 * Displays candlestick charts with real-time updates.
 */
function ChartPanel({ symbol }: ChartPanelProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null)
  const [interval, setInterval] = useState('1h')

  // Fetch kline data
  const { data: klineResponse, isLoading } = useKlines(symbol, interval, 7)
  const klines = klineResponse?.klines ?? []

  // Initialize chart
  useEffect(() => {
    if (!chartContainerRef.current) return

    // Create chart instance
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: '#0A0A0A' },
        textColor: '#e0e0e0',
      },
      grid: {
        vertLines: { color: '#1a1a1a' },
        horzLines: { color: '#1a1a1a' },
      },
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: {
        borderColor: '#1a1a1a',
      },
      timeScale: {
        borderColor: '#1a1a1a',
        timeVisible: true,
        secondsVisible: false,
      },
      handleScroll: true,
      handleScale: true,
    })

    chartRef.current = chart

    // Create candlestick series
    const series = chart.addCandlestickSeries({
      upColor: '#00FF88',
      downColor: '#FF3355',
      borderUpColor: '#00FF88',
      borderDownColor: '#FF3355',
      wickUpColor: '#00FF88',
      wickDownColor: '#FF3355',
    })

    seriesRef.current = series

    // Cleanup on unmount
    return () => {
      chart.remove()
      chartRef.current = null
      seriesRef.current = null
    }
  }, [])

  // Update chart data when klines change
  useEffect(() => {
    if (!seriesRef.current || klines.length === 0) return

    // Convert to TradingView format
    const data: CandlestickData[] = klines.map((k: KlineData) => ({
      time: Math.floor(k.time / 1000) as UTCTimestamp,
      open: k.open,
      high: k.high,
      low: k.low,
      close: k.close,
    }))

    seriesRef.current.setData(data)

    // Fit content
    chartRef.current?.timeScale().fitContent()
  }, [klines])

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: chartContainerRef.current.clientWidth,
        })
      }
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <div className="h-[calc(100%-28px)] flex flex-col">
      {/* Interval selector */}
      <div className="flex items-center gap-1 px-2 py-1 bg-terminal-bg/50">
        {['1m', '5m', '15m', '1h', '4h', '1d'].map((iv) => (
          <button
            key={iv}
            onClick={() => setInterval(iv)}
            className={`px-2 py-0.5 text-[10px] font-mono rounded transition-colors ${
              interval === iv
                ? 'bg-terminal-green text-terminal-bg font-semibold'
                : 'text-terminal-muted hover:text-terminal-text'
            }`}
          >
            {iv}
          </button>
        ))}
      </div>

      {/* Chart container */}
      <div
        ref={chartContainerRef}
        className="flex-1 w-full min-h-[200px]"
      />

      {/* Loading indicator */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-terminal-bg/50">
          <span className="text-terminal-muted text-xs font-mono animate-pulse">
            Loading chart...
          </span>
        </div>
      )}
    </div>
  )
}

export default ChartPanel
