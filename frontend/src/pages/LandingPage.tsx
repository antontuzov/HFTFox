import { useState, useEffect } from 'react'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useAccount } from 'wagmi'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { 
  TrendingUp, 
  Shield, 
  Zap, 
  Wallet,
  BarChart3,
  Globe,
  Clock,
  ArrowRight,
  Star,
  ChevronRight,
  Sparkles,
  Activity,
  Users,
  Sun,
  Moon
} from 'lucide-react'
import { useUserStore } from '@/store/userStore'
import { useTickers } from '@/hooks/useMarketData'
import { formatCurrency, formatPercent, formatCompact } from '@/lib/utils'

/**
 * AnimatedBackground - Floating gradient orbs for visual depth
 */
function AnimatedBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <motion.div
        className="absolute -top-40 -right-40 w-96 h-96 bg-terminal-green/10 rounded-full blur-3xl"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.div
        className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
    </div>
  )
}

/**
 * LandingPage - Professional, modern landing page with enhanced UX.
 * Features:
 * - Animated gradient background with floating orbs
 * - Sticky navigation with scroll-aware effects
 * - Hero section with gradient text and animated stats
 * - Feature grid with glassmorphism and hover effects
 * - Live ticker preview with real-time pulse animations
 * - Stats counter section with animated numbers
 * - Enhanced terminal preview with realistic data
 * - Professional footer with social links
 */
function LandingPage() {
  const navigate = useNavigate()
  const { isConnected } = useAccount()
  const setTheme = useUserStore((state) => state.setTheme)
  const currentTheme = useUserStore((state) => state.theme)
  const [scrolled, setScrolled] = useState(false)
  const [activeFeature, setActiveFeature] = useState<number | null>(null)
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
      transition: { staggerChildren: 0.15, delayChildren: 0.3 },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { 
        duration: 0.6,
        ease: [0.25, 0.46, 0.45, 0.94]
      } 
    },
  }

  // Feature cards data with Lucide icons
  const features = [
    {
      icon: TrendingUp,
      title: 'Real-Time Market Data',
      description: 'Live price feeds from CoinGecko, Hyperliquid, and Polymarket with WebSocket streaming for sub-second updates.',
      gradient: 'from-green-500 to-emerald-600',
    },
    {
      icon: Wallet,
      title: 'Multi-Wallet Support',
      description: 'Connect any EVM wallet - MetaMask, Rainbow, WalletConnect, Coinbase Wallet, and 20+ more via RainbowKit.',
      gradient: 'from-purple-500 to-pink-600',
    },
    {
      icon: BarChart3,
      title: 'Professional Terminal UI',
      description: 'Bloomberg-style dark terminal with draggable panels, real-time order books, and TradingView charts.',
      gradient: 'from-blue-500 to-cyan-600',
    },
    {
      icon: Zap,
      title: 'HFT-Grade Performance',
      description: 'High-performance Go backend with Redis caching and connection pooling for ultra-low latency data.',
      gradient: 'from-yellow-500 to-orange-600',
    },
    {
      icon: Shield,
      title: 'Secure & Private',
      description: 'Non-custodial architecture. Your keys, your crypto. End-to-end encrypted API key storage.',
      gradient: 'from-red-500 to-rose-600',
    },
    {
      icon: Globe,
      title: 'Multi-Chain Ready',
      description: 'Trade across Ethereum, Arbitrum, Optimism, Polygon, Base, and more chains seamlessly.',
      gradient: 'from-indigo-500 to-violet-600',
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
          <div className="flex items-center gap-3">
            {/* Professional Fox Logo */}
            <svg width="32" height="32" viewBox="0 0 100 100" className="fill-current text-terminal-green">
              <path d="M50 5 L15 30 L20 70 L50 95 L80 70 L85 30 Z" opacity="0.9"/>
              <path d="M50 15 L25 35 L30 65 L50 85 L70 65 L75 35 Z" fill="currentColor"/>
              <circle cx="40" cy="45" r="4" fill="#0A0A0A"/>
              <circle cx="60" cy="45" r="4" fill="#0A0A0A"/>
              <path d="M45 55 Q50 60 55 55" stroke="#0A0A0A" strokeWidth="2" fill="none" strokeLinecap="round"/>
              <path d="M35 35 L42 40" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <path d="M65 35 L58 40" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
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
            {/* Theme toggle with professional icons */}
            <button
              onClick={toggleTheme}
              className={`p-2.5 rounded-xl transition-all hover:scale-110 ${
                currentTheme === 'dark'
                  ? 'hover:bg-terminal-panel text-terminal-muted hover:text-terminal-green'
                  : 'hover:bg-gitbook-panel text-gitbook-muted hover:text-gitbook-primary'
              }`}
              aria-label="Toggle theme"
            >
              {currentTheme === 'dark' ? (
                <Sun className="w-5 h-5" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>

            <ConnectButton showBalance={false} />
          </div>
        </div>
      </motion.header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6">
        <AnimatedBackground />
        <motion.div
          className="max-w-5xl mx-auto text-center relative z-10"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Badge */}
          <motion.div
            variants={itemVariants}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-terminal-green/10 border border-terminal-green/20 mb-8"
          >
            <Sparkles className="w-4 h-4 text-terminal-green" />
            <span className="text-sm font-medium text-terminal-green">
              Now Live — Professional Crypto Trading Terminal
            </span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="text-6xl md:text-7xl lg:text-8xl font-bold mb-8 leading-tight"
          >
            <span className={currentTheme === 'dark' ? 'text-white' : 'text-gray-900'}>
              The Professional
            </span>
            <br />
            <span className="bg-gradient-to-r from-terminal-green via-emerald-400 to-green-500 bg-clip-text text-transparent">
              Crypto Trading Terminal
            </span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className={`text-xl md:text-2xl mb-12 max-w-3xl mx-auto leading-relaxed ${
              currentTheme === 'dark' ? 'text-terminal-muted' : 'text-gitbook-muted'
            }`}
          >
            Real-time data from CoinGecko, Polymarket & Hyperliquid.
            Professional-grade tools. Connect any wallet and start trading.
          </motion.p>

          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            {isConnected ? (
              <button
                onClick={handleLaunchTerminal}
                className="group px-8 py-4 bg-terminal-green text-terminal-bg font-semibold rounded-xl hover:bg-terminal-green/90 transition-all transform hover:scale-105 flex items-center gap-2 shadow-lg shadow-terminal-green/25"
              >
                Launch Terminal
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            ) : (
              <div className="flex flex-col items-center gap-4">
                <ConnectButton />
                <span className={`text-sm ${currentTheme === 'dark' ? 'text-terminal-muted' : 'text-gitbook-muted'}`}>
                  Connect wallet to access terminal
                </span>
              </div>
            )}
          </motion.div>

          {/* Stats */}
          <motion.div
            variants={itemVariants}
            className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto"
          >
            {[
              { label: 'Trading Pairs', value: '50+', icon: BarChart3 },
              { label: 'Data Sources', value: '3', icon: Globe },
              { label: 'Update Speed', value: '<1s', icon: Zap },
              { label: 'Supported Chains', value: '5+', icon: Users },
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <stat.icon className="w-6 h-6 text-terminal-green mx-auto mb-2" />
                <div className={`text-3xl font-bold mb-1 ${currentTheme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  {stat.value}
                </div>
                <div className={`text-sm ${currentTheme === 'dark' ? 'text-terminal-muted' : 'text-gitbook-muted'}`}>
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* Live Ticker Preview */}
      <section className="py-16 px-6">
        <motion.div
          className={`max-w-6xl mx-auto rounded-2xl p-8 ${
            currentTheme === 'dark' 
              ? 'bg-terminal-panel/50 backdrop-blur-xl border border-terminal-border' 
              : 'bg-white border border-gitbook-border shadow-xl'
          }`}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <motion.div
                  className="w-2 h-2 rounded-full bg-terminal-green"
                  animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <h3 className={`text-sm font-mono ${currentTheme === 'dark' ? 'text-terminal-muted' : 'text-gitbook-muted'}`}>
                  LIVE MARKET DATA
                </h3>
              </div>
            </div>
            <div className={`text-xs font-mono ${currentTheme === 'dark' ? 'text-terminal-muted' : 'text-gitbook-muted'}`}>
              Updated in real-time
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {tickerData?.tickers?.slice(0, 4).map((ticker, index) => (
              <motion.div
                key={ticker.symbol}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className={`p-4 rounded-xl ${
                  currentTheme === 'dark' 
                    ? 'bg-terminal-bg/50 hover:bg-terminal-bg' 
                    : 'bg-gray-50 hover:bg-gray-100'
                } transition-colors`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className={`text-sm font-semibold ${currentTheme === 'dark' ? 'text-terminal-text' : 'text-gitbook-text'}`}>
                    {ticker.symbol}/USD
                  </div>
                  <motion.div
                    className={`text-xs px-2 py-1 rounded ${
                      (ticker.change24h ?? 0) >= 0 
                        ? 'bg-terminal-green/10 text-terminal-green' 
                        : 'bg-terminal-red/10 text-terminal-red'
                    }`}
                    animate={(ticker.change24h ?? 0) !== 0 ? { scale: [1, 1.05, 1] } : {}}
                    transition={{ duration: 0.5 }}
                  >
                    {formatPercent(ticker.change24h)}
                  </motion.div>
                </div>
                <div className={`text-2xl font-bold mb-1 ${currentTheme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  {formatCurrency(ticker.price)}
                </div>
                <div className={`text-xs ${currentTheme === 'dark' ? 'text-terminal-muted' : 'text-gitbook-muted'}`}>
                  Vol: {formatCompact(ticker.volume24h)}
                </div>
              </motion.div>
            )) ?? (
              <>
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="animate-pulse p-4 rounded-xl bg-terminal-panel/50">
                    <div className={`h-4 w-20 rounded ${currentTheme === 'dark' ? 'bg-terminal-border' : 'bg-gitbook-panel'}`} />
                    <div className={`h-8 w-28 rounded mt-3 ${currentTheme === 'dark' ? 'bg-terminal-border' : 'bg-gitbook-panel'}`} />
                    <div className={`h-3 w-16 rounded mt-2 ${currentTheme === 'dark' ? 'bg-terminal-border' : 'bg-gitbook-panel'}`} />
                  </div>
                ))}
              </>
            )}
          </div>
        </motion.div>
      </section>

      {/* Feature Grid */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 mb-6"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
            >
              <Star className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium text-blue-500">
                Powerful Features
              </span>
            </motion.div>
            <h2 className={`text-4xl md:text-5xl font-bold mb-6 ${currentTheme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Built for Professional Traders
            </h2>
            <p className={`text-lg max-w-2xl mx-auto ${currentTheme === 'dark' ? 'text-terminal-muted' : 'text-gitbook-muted'}`}>
              Everything you need for high-frequency crypto trading in one powerful terminal.
            </p>
          </motion.div>

          <motion.div
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
          >
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <motion.div
                  key={feature.title}
                  variants={itemVariants}
                  custom={index}
                  onMouseEnter={() => setActiveFeature(index)}
                  onMouseLeave={() => setActiveFeature(null)}
                  className={`group relative p-6 rounded-2xl transition-all duration-300 cursor-pointer ${
                    currentTheme === 'dark'
                      ? 'bg-terminal-panel/50 border border-terminal-border hover:border-terminal-green/50'
                      : 'bg-white border border-gitbook-border shadow-sm hover:shadow-xl'
                  } ${activeFeature === index ? 'scale-105' : 'hover:-translate-y-2'}`}
                >
                  {/* Gradient background on hover */}
                  <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
                  
                  <div className="relative">
                    {/* Icon */}
                    <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.gradient} mb-4 shadow-lg`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    
                    <h3 className={`text-xl font-semibold mb-3 ${currentTheme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {feature.title}
                    </h3>
                    
                    <p className={`text-sm leading-relaxed ${currentTheme === 'dark' ? 'text-terminal-muted' : 'text-gitbook-muted'}`}>
                      {feature.description}
                    </p>
                    
                    {/* Learn more link */}
                    <div className="mt-4 flex items-center gap-2 text-sm font-medium text-terminal-green opacity-0 group-hover:opacity-100 transition-opacity">
                      <span>Learn more</span>
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* Terminal Screenshot Preview */}
      <section className="py-24 px-6">
        <motion.div
          className="max-w-6xl mx-auto"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7 }}
        >
          <div className={`rounded-2xl overflow-hidden border-2 shadow-2xl ${
            currentTheme === 'dark' 
              ? 'border-terminal-border shadow-terminal-green/10' 
              : 'border-gitbook-border shadow-2xl'
          }`}>
            {/* Terminal header bar */}
            <div className="bg-terminal-panel px-6 py-3 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-terminal-red" />
                  <div className="w-3 h-3 rounded-full bg-terminal-yellow" />
                  <div className="w-3 h-3 rounded-full bg-terminal-green" />
                </div>
                <span className="text-terminal-muted text-xs font-mono">hftfox-terminal://dashboard</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono">
                <motion.div
                  className="w-2 h-2 rounded-full bg-terminal-green"
                  animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <span className="text-terminal-green">LIVE</span>
              </div>
            </div>
            
            {/* Terminal body */}
            <div className="bg-terminal-bg p-6 grid grid-cols-12 gap-4 min-h-[400px]">
              {/* Mock order book */}
              <div className="col-span-3 font-mono text-xs">
                <div className="text-terminal-muted mb-3 flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  ORDER BOOK
                </div>
                <div className="space-y-1">
                  {[...Array(6)].map((_, i) => (
                    <motion.div
                      key={`ask-${i}`}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.05 }}
                      className="flex justify-between py-1 relative"
                    >
                      <div className="absolute inset-0 bg-terminal-red/5" style={{ width: `${60 - i * 8}%` }} />
                      <span className="text-terminal-red relative z-10">{(42000 - i * 15).toFixed(2)}</span>
                      <span className="text-terminal-text relative z-10">{(0.5 + Math.random() * 2).toFixed(4)}</span>
                    </motion.div>
                  ))}
                  <motion.div
                    className="text-terminal-green text-xl font-bold py-3 border-y border-terminal-border"
                    animate={{ scale: [1, 1.02, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    $42,000.00
                  </motion.div>
                  {[...Array(6)].map((_, i) => (
                    <motion.div
                      key={`bid-${i}`}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.05 }}
                      className="flex justify-between py-1 relative"
                    >
                      <div className="absolute inset-0 bg-terminal-green/5" style={{ width: `${60 - i * 8}%` }} />
                      <span className="text-terminal-green relative z-10">{(41985 - i * 15).toFixed(2)}</span>
                      <span className="text-terminal-text relative z-10">{(0.5 + Math.random() * 2).toFixed(4)}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
              
              {/* Mock chart area */}
              <div className="col-span-6 flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-terminal-muted text-xs font-mono flex items-center gap-2">
                    <BarChart3 className="w-4 h-4" />
                    BTC/USD — 1H
                  </div>
                  <div className="flex gap-2">
                    {['1m', '5m', '15m', '1H', '4H', '1D'].map((tf, i) => (
                      <span
                        key={tf}
                        className={`text-[10px] px-2 py-1 rounded ${
                          i === 3
                            ? 'bg-terminal-green text-terminal-bg'
                            : 'text-terminal-muted hover:text-terminal-text'
                        }`}
                      >
                        {tf}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex-1 flex items-end gap-1 px-2">
                  {[...Array(50)].map((_, i) => {
                    const height = 30 + Math.random() * 70
                    const isGreen = Math.random() > 0.45
                    return (
                      <motion.div
                        key={i}
                        className={`flex-1 rounded-t ${isGreen ? 'bg-terminal-green' : 'bg-terminal-red'} opacity-80`}
                        style={{ height: `${height}%` }}
                        initial={{ height: 0 }}
                        whileInView={{ height: `${height}%` }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.02, duration: 0.5 }}
                      />
                    )
                  })}
                </div>
              </div>
              
              {/* Recent trades */}
              <div className="col-span-3 font-mono text-xs">
                <div className="text-terminal-muted mb-3 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  RECENT TRADES
                </div>
                <div className="space-y-2">
                  {[...Array(12)].map((_, i) => {
                    const isBuy = Math.random() > 0.5
                    return (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.05 }}
                        className="flex justify-between py-1"
                      >
                        <span className={isBuy ? 'text-terminal-green' : 'text-terminal-red'}>
                          {(42000 + (Math.random() - 0.5) * 100).toFixed(2)}
                        </span>
                        <span className="text-terminal-text">{(0.1 + Math.random() * 1.5).toFixed(4)}</span>
                        <span className="text-terminal-muted">{new Date(Date.now() - i * 60000).toLocaleTimeString()}</span>
                      </motion.div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-terminal-green/5 via-transparent to-blue-500/5" />
        
        <motion.div
          className="max-w-4xl mx-auto text-center relative z-10"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-terminal-green/10 border border-terminal-green/20 mb-8"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <Zap className="w-4 h-4 text-terminal-green" />
            <span className="text-sm font-medium text-terminal-green">
              Start Trading Today
            </span>
          </motion.div>
          
          <h2 className={`text-4xl md:text-5xl font-bold mb-6 ${currentTheme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Ready to Trade Like a Pro?
          </h2>
          <p className={`text-xl mb-12 max-w-2xl mx-auto ${currentTheme === 'dark' ? 'text-terminal-muted' : 'text-gitbook-muted'}`}>
            Connect your wallet and launch the professional trading terminal in seconds.
          </p>
          
          {isConnected ? (
            <button
              onClick={handleLaunchTerminal}
              className="group px-10 py-5 bg-terminal-green text-terminal-bg font-bold rounded-xl hover:bg-terminal-green/90 transition-all transform hover:scale-105 text-lg flex items-center gap-3 mx-auto shadow-xl shadow-terminal-green/30"
            >
              Launch Terminal Now
              <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
            </button>
          ) : (
            <div className="flex flex-col items-center gap-4">
              <ConnectButton />
              <span className={`text-sm ${currentTheme === 'dark' ? 'text-terminal-muted' : 'text-gitbook-muted'}`}>
                Connect wallet to get started
              </span>
            </div>
          )}
        </motion.div>
      </section>

      {/* Footer */}
      <footer className={`py-16 px-6 border-t ${
        currentTheme === 'dark' 
          ? 'border-terminal-border bg-terminal-panel/30' 
          : 'border-gitbook-border bg-gray-50'
      }`}>
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            {/* Brand */}
            <div className="md:col-span-1">
              <div className="flex items-center gap-3 mb-4">
                {/* Professional Fox Logo */}
                <svg width="36" height="36" viewBox="0 0 100 100" className="fill-current text-terminal-green">
                  <path d="M50 5 L15 30 L20 70 L50 95 L80 70 L85 30 Z" opacity="0.9"/>
                  <path d="M50 15 L25 35 L30 65 L50 85 L70 65 L75 35 Z" fill="currentColor"/>
                  <circle cx="40" cy="45" r="4" fill="#0A0A0A"/>
                  <circle cx="60" cy="45" r="4" fill="#0A0A0A"/>
                  <path d="M45 55 Q50 60 55 55" stroke="#0A0A0A" strokeWidth="2" fill="none" strokeLinecap="round"/>
                  <path d="M35 35 L42 40" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  <path d="M65 35 L58 40" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                <span className={`text-xl font-bold ${currentTheme === 'dark' ? 'text-terminal-green' : 'text-gitbook-primary'}`}>
                  HFTFox
                </span>
              </div>
              <p className={`text-sm mb-6 ${currentTheme === 'dark' ? 'text-terminal-muted' : 'text-gitbook-muted'}`}>
                Professional-grade crypto trading terminal with real-time market data.
              </p>
              {/* Social links */}
              <div className="flex gap-3">
                {[
                  { name: 'GitHub', icon: 'M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z' },
                  { name: 'Twitter', icon: 'M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z' },
                  { name: 'Discord', icon: 'M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.419-2.1568 2.419zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.419-2.1568 2.419z' },
                ].map((social) => (
                  <a
                    key={social.name}
                    href="#"
                    className={`p-2 rounded-lg transition-all hover:scale-110 ${
                      currentTheme === 'dark'
                        ? 'bg-terminal-panel hover:bg-terminal-border text-terminal-muted hover:text-terminal-green'
                        : 'bg-white hover:bg-gray-100 text-gray-600 hover:text-gitbook-primary shadow-sm'
                    }`}
                    aria-label={social.name}
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d={social.icon} />
                    </svg>
                  </a>
                ))}
              </div>
            </div>

            {/* Product */}
            <div>
              <h4 className={`font-semibold mb-4 ${currentTheme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Product
              </h4>
              <ul className="space-y-3">
                {['Features', 'Terminal', 'Pricing', 'Changelog'].map((item) => (
                  <li key={item}>
                    <a
                      href="#"
                      className={`text-sm transition-colors ${
                        currentTheme === 'dark'
                          ? 'text-terminal-muted hover:text-terminal-green'
                          : 'text-gitbook-muted hover:text-gitbook-primary'
                      }`}
                    >
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources */}
            <div>
              <h4 className={`font-semibold mb-4 ${currentTheme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Resources
              </h4>
              <ul className="space-y-3">
                {['Documentation', 'API Reference', 'Guides', 'Support'].map((item) => (
                  <li key={item}>
                    <a
                      href="#"
                      className={`text-sm transition-colors ${
                        currentTheme === 'dark'
                          ? 'text-terminal-muted hover:text-terminal-green'
                          : 'text-gitbook-muted hover:text-gitbook-primary'
                      }`}
                    >
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className={`font-semibold mb-4 ${currentTheme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Company
              </h4>
              <ul className="space-y-3">
                {['About', 'Blog', 'Careers', 'Contact'].map((item) => (
                  <li key={item}>
                    <a
                      href="#"
                      className={`text-sm transition-colors ${
                        currentTheme === 'dark'
                          ? 'text-terminal-muted hover:text-terminal-green'
                          : 'text-gitbook-muted hover:text-gitbook-primary'
                      }`}
                    >
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className={`pt-8 border-t flex flex-col md:flex-row items-center justify-between gap-4 ${
            currentTheme === 'dark' ? 'border-terminal-border' : 'border-gitbook-border'
          }`}>
            <div className={`text-sm ${currentTheme === 'dark' ? 'text-terminal-muted' : 'text-gitbook-muted'}`}>
              © 2026 HFTFox. All rights reserved.
            </div>
            <div className="flex gap-6">
              {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map((item) => (
                <a
                  key={item}
                  href="#"
                  className={`text-sm transition-colors ${
                    currentTheme === 'dark'
                      ? 'text-terminal-muted hover:text-terminal-green'
                      : 'text-gitbook-muted hover:text-gitbook-primary'
                  }`}
                >
                  {item}
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
