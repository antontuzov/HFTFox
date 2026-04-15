import { useState, useEffect } from 'react'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useAccount } from 'wagmi'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useUserStore } from '@/store/userStore'
import { useTickers } from '@/hooks/useMarketData'
import { formatCurrency, formatPercent, getChangeColor } from '@/lib/utils'

/**
 * LandingPage - GitBook-style clean, minimal landing page.
 * Features:
 * - Sticky navigation header
 * - Hero section with Framer Motion animations
 * - Feature grid with hover effects
 * - Live ticker preview
 * - CTA to launch terminal
 */
function LandingPage() {
  const navigate = useNavigate()
  const { isConnected } = useAccount()
  const setTheme = useUserStore((state) => state.setTheme)
  const currentTheme = useUserStore((state) => state.theme)
  const [scrolled, setScrolled] = useState(false)
  const { scrollY } = useScroll()
  const headerOpacity = useTransform(scrollY, [0, 50], [0, 1])
  const headerY = useTransform(scrollY, [0, 50], [-20, 0])

  // Fetch live ticker data for preview
  const { data: tickerData } = useTickers()

  // Track scroll for sticky header
  useEffect(() => {
    const unsubscribe = scrollY.on('change', (latest) => {
      setScrolled(latest > 20)
    })
    return () => unsubscribe()
  }, [scrollY])

  // Toggle theme
  const toggleTheme = () => {
    setTheme(currentTheme === 'light' ? 'dark' : 'light')
  }

  // Navigate to dashboard
  const handleLaunchTerminal = () => {
    if (isConnected) {
      navigate('/dashboard')
    }
  }

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  }

  // Feature cards data
  const features = [
    {
      icon: '📊',
      title: 'Real-Time Data',
      description: 'Live price feeds from CoinGecko, Hyperliquid, and Polymarket with WebSocket streaming.',
    },
    {
      icon: '🦊',
      title: 'Multi-Wallet Support',
      description: 'Connect any EVM wallet - MetaMask, Rainbow, WalletConnect, and more via RainbowKit.',
    },
    {
      icon: '📈',
      title: 'Terminal UI',
      description: 'Bloomberg-style dark terminal with draggable panels, order books, and TradingView charts.',
    },
    {
      icon: '⚡',
      title: 'HFT Ready',
      description: 'High-performance Go backend with Redis caching for sub-second market data updates.',
    },
  ]

  return (
    <div className={`min-h-screen ${currentTheme === 'dark' ? 'bg-terminal-bg text-terminal-text' : 'bg-gitbook-bg text-gitbook-text'} transition-colors duration-300`}>
      {/* Sticky Header */}
      <motion.header
        style={{ opacity: headerOpacity, y: headerY }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
          scrolled
            ? currentTheme === 'dark'
              ? 'bg-terminal-bg/90 backdrop-blur-md border-b border-terminal-border'
              : 'bg-white/90 backdrop-blur-md border-b border-gitbook-border shadow-sm'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🦊</span>
            <span className={`text-xl font-bold ${currentTheme === 'dark' ? 'text-terminal-green' : 'text-gitbook-primary'}`}>
              HFTFox
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className={`text-sm font-medium hover:${currentTheme === 'dark' ? 'text-terminal-green' : 'text-gitbook-primary'} transition-colors`}>
              Product
            </a>
            <a href="#docs" className={`text-sm font-medium hover:${currentTheme === 'dark' ? 'text-terminal-green' : 'text-gitbook-primary'} transition-colors`}>
              Docs
            </a>
            <a href="#pricing" className={`text-sm font-medium hover:${currentTheme === 'dark' ? 'text-terminal-green' : 'text-gitbook-primary'} transition-colors`}>
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-4">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition-colors ${
                currentTheme === 'dark'
                  ? 'hover:bg-terminal-panel text-terminal-muted'
                  : 'hover:bg-gitbook-panel text-gitbook-muted'
              }`}
              aria-label="Toggle theme"
            >
              {currentTheme === 'dark' ? '☀️' : '🌙'}
            </button>

            <ConnectButton showBalance={false} />
          </div>
        </div>
      </motion.header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <motion.div
          className="max-w-4xl mx-auto text-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h1
            variants={itemVariants}
            className={`text-5xl md:text-7xl font-bold mb-6 ${
              currentTheme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}
          >
            The Professional{' '}
            <span className={currentTheme === 'dark' ? 'text-terminal-green' : 'text-gitbook-primary'}>
              Crypto Terminal
            </span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className={`text-xl md:text-2xl mb-8 ${
              currentTheme === 'dark' ? 'text-terminal-muted' : 'text-gitbook-muted'
            }`}
          >
            Real-time data from Yahoo Finance, CoinGecko, Polymarket & Hyperliquid.
            Connect any wallet.
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {isConnected ? (
              <button
                onClick={handleLaunchTerminal}
                className="px-8 py-4 bg-terminal-green text-terminal-bg font-semibold rounded-lg hover:bg-terminal-green/90 transition-all transform hover:scale-105"
              >
                Launch Terminal →
              </button>
            ) : (
              <div className="flex items-center gap-4">
                <ConnectButton />
                <span className={`text-sm ${currentTheme === 'dark' ? 'text-terminal-muted' : 'text-gitbook-muted'}`}>
                  Connect wallet to access terminal
                </span>
              </div>
            )}
          </motion.div>
        </motion.div>
      </section>

      {/* Live Ticker Preview */}
      <section className="py-12 px-6">
        <motion.div
          className={`max-w-5xl mx-auto rounded-xl p-6 ${
            currentTheme === 'dark' ? 'bg-terminal-panel border border-terminal-border' : 'bg-white border border-gitbook-border shadow-sm'
          }`}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h3 className={`text-sm font-mono mb-4 ${currentTheme === 'dark' ? 'text-terminal-muted' : 'text-gitbook-muted'}`}>
            LIVE PRICES
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {tickerData?.tickers?.slice(0, 4).map((ticker) => (
              <div key={ticker.symbol} className="font-mono">
                <div className={`text-sm ${currentTheme === 'dark' ? 'text-terminal-text' : 'text-gitbook-text'}`}>
                  {ticker.symbol}/USD
                </div>
                <div className={`text-lg font-semibold ${currentTheme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  {formatCurrency(ticker.price)}
                </div>
                <div className={`text-sm font-mono ${getChangeColor(ticker.change24h)}`}>
                  {formatPercent(ticker.change24h)}
                </div>
              </div>
            )) ?? (
              <>
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className={`h-4 w-16 rounded ${currentTheme === 'dark' ? 'bg-terminal-border' : 'bg-gitbook-panel'}`} />
                    <div className={`h-6 w-24 rounded mt-2 ${currentTheme === 'dark' ? 'bg-terminal-border' : 'bg-gitbook-panel'}`} />
                    <div className={`h-4 w-12 rounded mt-2 ${currentTheme === 'dark' ? 'bg-terminal-border' : 'bg-gitbook-panel'}`} />
                  </div>
                ))}
              </>
            )}
          </div>
        </motion.div>
      </section>

      {/* Feature Grid */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className={`text-3xl md:text-4xl font-bold mb-4 ${currentTheme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Built for Professional Traders
            </h2>
            <p className={`text-lg ${currentTheme === 'dark' ? 'text-terminal-muted' : 'text-gitbook-muted'}`}>
              Everything you need for high-frequency crypto trading in one terminal.
            </p>
          </motion.div>

          <motion.div
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                variants={itemVariants}
                custom={index}
                className={`p-6 rounded-xl transition-all duration-200 hover:-translate-y-1 ${
                  currentTheme === 'dark'
                    ? 'bg-terminal-panel border border-terminal-border hover:border-terminal-green/50'
                    : 'bg-white border border-gitbook-border shadow-sm hover:shadow-md'
                }`}
              >
                <div className="text-3xl mb-4">{feature.icon}</div>
                <h3 className={`text-lg font-semibold mb-2 ${currentTheme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  {feature.title}
                </h3>
                <p className={`text-sm ${currentTheme === 'dark' ? 'text-terminal-muted' : 'text-gitbook-muted'}`}>
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Terminal Screenshot Preview */}
      <section className="py-20 px-6">
        <motion.div
          className="max-w-5xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className={`rounded-xl overflow-hidden border ${currentTheme === 'dark' ? 'border-terminal-border' : 'border-gitbook-border'}`}>
            {/* Terminal header bar */}
            <div className="bg-terminal-panel px-4 py-2 flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-terminal-red" />
                <div className="w-3 h-3 rounded-full bg-terminal-yellow" />
                <div className="w-3 h-3 rounded-full bg-terminal-green" />
              </div>
              <span className="text-terminal-muted text-xs font-mono ml-2">hftfox-terminal://dashboard</span>
            </div>
            {/* Terminal body */}
            <div className="bg-terminal-bg p-6 grid grid-cols-3 gap-4 min-h-[300px]">
              {/* Mock order book */}
              <div className="col-span-1 font-mono text-xs">
                <div className="text-terminal-muted mb-2">ORDER BOOK</div>
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="flex justify-between py-0.5">
                    <span className="text-terminal-red">{(42000 - i * 10).toFixed(2)}</span>
                    <span className="text-terminal-text">{(Math.random() * 2).toFixed(4)}</span>
                  </div>
                ))}
                <div className="text-terminal-green text-lg font-bold py-2">$42,000.00</div>
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="flex justify-between py-0.5">
                    <span className="text-terminal-green">{(41990 - i * 10).toFixed(2)}</span>
                    <span className="text-terminal-text">{(Math.random() * 2).toFixed(4)}</span>
                  </div>
                ))}
              </div>
              {/* Mock chart area */}
              <div className="col-span-2 flex flex-col justify-end">
                <div className="text-terminal-muted text-xs mb-2">BTC/USD - 1H</div>
                <div className="h-40 flex items-end gap-1">
                  {[...Array(40)].map((_, i) => {
                    const height = 20 + Math.random() * 80
                    const isGreen = Math.random() > 0.4
                    return (
                      <div
                        key={i}
                        className={`flex-1 ${isGreen ? 'bg-terminal-green' : 'bg-terminal-red'} opacity-80`}
                        style={{ height: `${height}%` }}
                      />
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <motion.div
          className="max-w-3xl mx-auto text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className={`text-3xl md:text-4xl font-bold mb-4 ${currentTheme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Ready to Trade?
          </h2>
          <p className={`text-lg mb-8 ${currentTheme === 'dark' ? 'text-terminal-muted' : 'text-gitbook-muted'}`}>
            Connect your wallet and launch the professional trading terminal.
          </p>
          {isConnected ? (
            <button
              onClick={handleLaunchTerminal}
              className="px-8 py-4 bg-terminal-green text-terminal-bg font-semibold rounded-lg hover:bg-terminal-green/90 transition-all transform hover:scale-105 text-lg"
            >
              Launch Terminal →
            </button>
          ) : (
            <ConnectButton />
          )}
        </motion.div>
      </section>

      {/* Footer */}
      <footer className={`py-12 px-6 border-t ${currentTheme === 'dark' ? 'border-terminal-border' : 'border-gitbook-border'}`}>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">🦊</span>
            <span className={`font-semibold ${currentTheme === 'dark' ? 'text-terminal-green' : 'text-gitbook-primary'}`}>
              HFTFox
            </span>
          </div>
          <div className={`text-sm ${currentTheme === 'dark' ? 'text-terminal-muted' : 'text-gitbook-muted'}`}>
            © 2026 HFTFox. Open-source crypto trading terminal.
          </div>
          <div className="flex gap-4">
            <a href="https://github.com" className={`text-sm hover:${currentTheme === 'dark' ? 'text-terminal-green' : 'text-gitbook-primary'} transition-colors`}>
              GitHub
            </a>
            <a href="#" className={`text-sm hover:${currentTheme === 'dark' ? 'text-terminal-green' : 'text-gitbook-primary'} transition-colors`}>
              Docs
            </a>
            <a href="#" className={`text-sm hover:${currentTheme === 'dark' ? 'text-terminal-green' : 'text-gitbook-primary'} transition-colors`}>
              Twitter
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
