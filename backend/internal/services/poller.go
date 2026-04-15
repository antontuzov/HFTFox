// Package services provides background polling of external APIs.
package services

import (
	"context"
	"log/slog"
	"sync"
	"time"

	"hftfox/internal/cache"
	"hftfox/internal/ws"
)

// Poller runs periodic data fetches from multiple sources.
type Poller struct {
	coingecko  *CoinGeckoService
	hyperliquid *HyperliquidService
	polymarket *PolymarketService
	cache      *cache.Cache
	hub        *ws.Hub
	logger     *slog.Logger
	interval   time.Duration
	stopCh     chan struct{}
	wg         sync.WaitGroup
}

// NewPoller creates a new market data poller.
func NewPoller(
	coingecko *CoinGeckoService,
	hyperliquid *HyperliquidService,
	polymarket *PolymarketService,
	cacheClient *cache.Cache,
	hub *ws.Hub,
	logger *slog.Logger,
) *Poller {
	return &Poller{
		coingecko:   coingecko,
		hyperliquid: hyperliquid,
		polymarket:  polymarket,
		cache:       cacheClient,
		hub:         hub,
		logger:      logger,
		interval:    10 * time.Second,
		stopCh:      make(chan struct{}),
	}
}

// Start begins the polling loop.
func (p *Poller) Start(ctx context.Context) {
	p.logger.Info("starting market data poller", "interval", p.interval)

	// Initial fetch
	p.fetchAll(ctx)

	// Start periodic polling
	ticker := time.NewTicker(p.interval)
	p.wg.Add(1)
	go func() {
		defer p.wg.Done()
		for {
			select {
			case <-ticker.C:
				p.fetchAll(ctx)
			case <-p.stopCh:
				ticker.Stop()
				return
			case <-ctx.Done():
				ticker.Stop()
				return
			}
		}
	}()
}

// Stop halts the polling loop.
func (p *Poller) Stop() {
	close(p.stopCh)
	p.wg.Wait()
	p.logger.Info("market data poller stopped")
}

func (p *Poller) fetchAll(ctx context.Context) {
	p.logger.Debug("fetching all market data")

	// Fetch CoinGecko prices
	go p.fetchCoinGecko(ctx)

	// Fetch Hyperliquid tickers
	go p.fetchHyperliquid(ctx)

	// Fetch Polymarket events
	go p.fetchPolymarket(ctx)
}

// Watched coins we track.
var watchedCoins = []string{"bitcoin", "ethereum", "solana", "ripple", "cardano", "dogecoin", "polkadot", "avalanche-2"}
var watchedSymbols = []string{"BTC", "ETH", "SOL", "XRP", "ADA", "DOGE", "DOT", "AVAX"}

func (p *Poller) fetchCoinGecko(ctx context.Context) {
	prices, err := p.coingecko.GetPrices(ctx, watchedCoins)
	if err != nil {
		p.logger.Error("coingecko fetch failed", "error", err)
		return
	}

	// Build ticker map for broadcasting
	tickers := make(map[string]interface{})
	for i, coin := range watchedCoins {
		if price, ok := prices[coin]; ok {
			symbol := watchedSymbols[i]
			tickers[symbol] = map[string]interface{}{
				"symbol":    symbol,
				"price":     price.USD.Price,
				"volume24h": price.USD.Volume24h,
				"marketCap": price.USD.MarketCap,
				"change24h": price.USD.PercentChange24h,
				"source":    "coingecko",
			}

			// Also cache individual keys
			p.cache.Set(ctx, "ticker:"+symbol, price, cache.TTLRealtime)
		}
	}

	// Broadcast to WebSocket subscribers
	p.hub.Broadcast("ticker:all", tickers)
	p.logger.Debug("coingecko tickers broadcast", "count", len(tickers))
}

func (p *Poller) fetchHyperliquid(ctx context.Context) {
	tickers, err := p.hyperliquid.GetTickers(ctx)
	if err != nil {
		p.logger.Error("hyperliquid tickers fetch failed", "error", err)
		return
	}

	for _, t := range tickers {
		p.hub.Broadcast("ticker:"+t.Coin, map[string]interface{}{
			"symbol": t.Coin,
			"price":  t.Price,
			"high":   t.High,
			"low":    t.Low,
			"open":   t.Open,
			"source": "hyperliquid",
		})
	}

	p.logger.Debug("hyperliquid tickers broadcast", "count", len(tickers))
}

func (p *Poller) fetchPolymarket(ctx context.Context) {
	events, err := p.polymarket.GetEvents(ctx, 10)
	if err != nil {
		p.logger.Error("polymarket events fetch failed", "error", err)
		return
	}

	p.hub.Broadcast("polymarket:events", events)
	p.logger.Debug("polymarket events broadcast", "count", len(events))
}
