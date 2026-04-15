# HFTFox - High-Frequency Crypto Trading Terminal

A professional-grade crypto trading terminal combining a clean, GitBook-style landing page with a dense, Bloomberg Terminal-inspired dashboard. Features real-time market data from Yahoo Finance, CoinGecko, Polymarket, and Hyperliquid, with full EVM wallet connectivity via RainbowKit.

## Features

- **GitBook-Style Landing Page** — Clean, minimal, modern design with smooth Framer Motion animations
- **Bloomberg Terminal Dashboard** — Dark theme, multi-panel layout with resizable/draggable panels
- **Wallet Connectivity** — RainbowKit + Wagmi supporting all EVM wallets (MetaMask, Rainbow, WalletConnect, etc.)
- **Real-Time Market Data** — WebSocket streaming from multiple sources (CoinGecko, Polymarket, Hyperliquid)
- **Advanced Trading Interface** — Order book, TradingView charts, trade form, positions & balances
- **High-Performance Backend** — Golang with Gin, PostgreSQL, Redis caching, Docker orchestration

## Tech Stack

### Frontend
- **Build Tool**: Vite
- **Framework**: React 18+ with TypeScript (strict mode)
- **Styling**: Tailwind CSS + shadcn/ui
- **Animations**: Framer Motion
- **State Management**: Zustand + TanStack Query
- **Charts**: TradingView Lightweight Charts
- **Wallet**: RainbowKit + Wagmi + Viem
- **Layout**: react-grid-layout (Bloomberg-style panels)

### Backend
- **Language**: Golang 1.22+
- **Framework**: Gin + Gorilla WebSocket
- **Database**: PostgreSQL 15+ + Redis
- **Infrastructure**: Docker & Docker Compose

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 18+
- pnpm (recommended) or npm

### 1. Clone & Setup

```bash
git clone <repository-url>
cd HFTFox
cp .env.example .env
```

### 2. Run with Docker Compose

```bash
docker-compose up -d
```

This starts:
- **PostgreSQL** on port 5432
- **Redis** on port 6379
- **Backend API** on port 8080
- **Frontend Dev Server** on port 5173

### 3. Frontend Development

```bash
cd frontend
pnpm install
pnpm dev
```

### 4. Backend Development

```bash
cd backend
go mod download
go run cmd/server/main.go
```

## Project Structure

```
HFTFox/
├── docker-compose.yml          # Docker orchestration
├── .env.example                # Environment variables template
├── README.md                   # This file
├── frontend/                   # React + TypeScript + Vite
│   ├── src/
│   │   ├── main.tsx            # Entry point with providers
│   │   ├── App.tsx             # Router setup
│   │   ├── pages/              # LandingPage, Dashboard
│   │   ├── components/         # Terminal components, UI
│   │   ├── lib/                # Wagmi config, utils
│   │   ├── store/              # Zustand stores
│   │   ├── hooks/              # TanStack Query hooks
│   │   └── styles/             # Global CSS
│   └── package.json
└── backend/                    # Golang API
    ├── cmd/server/main.go      # Entry point
    ├── internal/
    │   ├── api/                # HTTP handlers
    │   ├── ws/                 # WebSocket hub
    │   ├── services/           # Business logic, pollers
    │   ├── models/             # Database models
    │   ├── db/                 # SQL migrations
    │   └── config/             # Env config
    ├── Dockerfile
    └── go.mod
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://hftfox:hftfox@localhost:5432/hftfox` |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379` |
| `PORT` | Backend server port | `8080` |
| `WS_PORT` | WebSocket port | `8081` |
| `VITE_WALLET_CONNECT_PROJECT_ID` | WalletConnect project ID | (required for RainbowKit) |
| `VITE_BACKEND_URL` | Backend API URL | `http://localhost:8080` |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/health` | Health check |
| GET | `/api/v1/tickers` | Get all ticker prices |
| GET | `/api/v1/tickers/:symbol` | Get specific ticker |
| GET | `/api/v1/orderbook/:symbol` | Get order book depth |
| GET | `/api/v1/klines/:symbol` | Get candlestick data |
| GET | `/api/v1/markets` | Get market overview |
| GET | `/api/v1/polymarket/events` | Get prediction market events |
| GET | `/api/v1/polymarket/markets` | Get prediction market prices |

## WebSocket Channels

Connect to `ws://localhost:8081/ws` and subscribe to:
- `ticker:*` — Real-time price updates
- `ticker:BTC` — Specific symbol ticker
- `orderbook:*` — Order book updates
- `orderbook:BTC` — Specific symbol order book

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (React)                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐ │
│  │ Landing  │  │Dashboard │  │ Terminal │  │  Wallet │ │
│  │  Page    │  │  Panels  │  │ Chart    │  │ Connect │ │
│  └──────────┘  └──────────┘  └──────────┘  └─────────┘ │
│         │            │             │             │       │
│         └────────────┴─────────────┴─────────────┘       │
│                          │ REST + WebSocket              │
└──────────────────────────┼───────────────────────────────┘
                           │
┌──────────────────────────┼───────────────────────────────┐
│                    Backend (Go)                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐ │
│  │ Gin API  │  │ WS Hub   │  │ Pollers  │  │ Cache   │ │
│  │          │  │          │  │          │  │ (Redis) │ │
│  └──────────┘  └──────────┘  └──────────┘  └─────────┘ │
│                          │                               │
│                    ┌─────┴──────┐                        │
│                    │ PostgreSQL │                        │
│                    └────────────┘                        │
└─────────────────────────────────────────────────────────┘
```

## License

MIT
