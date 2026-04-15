// Package api provides HTTP handlers for the REST API.
package api

import (
	"context"
	"encoding/json"
	"net/http"
	"strconv"
	"time"

	"hftfox/internal/cache"
	"hftfox/internal/services"
	"hftfox/internal/ws"

	"github.com/gin-gonic/gin"
)

// Handler holds dependencies for HTTP request handling.
type Handler struct {
	coingecko   *services.CoinGeckoService
	hyperliquid *services.HyperliquidService
	polymarket  *services.PolymarketService
	cache       *cache.Cache
	hub         *ws.Hub
}

// NewHandler creates a new API handler.
func NewHandler(
	cg *services.CoinGeckoService,
	hl *services.HyperliquidService,
	pm *services.PolymarketService,
	cacheClient *cache.Cache,
	hub *ws.Hub,
) *Handler {
	return &Handler{
		coingecko:   cg,
		hyperliquid: hl,
		polymarket:  pm,
		cache:       cacheClient,
		hub:         hub,
	}
}

// RegisterRoutes registers all API routes on the Gin engine.
func (h *Handler) RegisterRoutes(r *gin.Engine) {
	v1 := r.Group("/api/v1")
	{
		v1.GET("/health", h.HealthCheck)
		v1.GET("/tickers", h.GetTickers)
		v1.GET("/tickers/:symbol", h.GetTicker)
		v1.GET("/orderbook/:symbol", h.GetOrderBook)
		v1.GET("/klines/:symbol", h.GetKlines)
		v1.GET("/markets", h.GetMarketOverview)
		v1.GET("/polymarket/events", h.GetPolymarketEvents)
		v1.GET("/polymarket/markets", h.GetPolymarketMarkets)
	}
}

// HealthCheck returns a simple health check response.
func (h *Handler) HealthCheck(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"status":    "ok",
		"timestamp": time.Now().UTC().Format(time.RFC3339),
		"clients":   h.hub.ClientCount(),
	})
}

// GetTickers returns all ticker prices.
func (h *Handler) GetTickers(c *gin.Context) {
	ctx := c.Request.Context()

	// Try cache first
	coins := []string{"bitcoin", "ethereum", "solana", "ripple", "cardano", "dogecoin", "polkadot", "avalanche-2"}
	symbols := []string{"BTC", "ETH", "SOL", "XRP", "ADA", "DOGE", "DOT", "AVAX"}

	prices, err := h.coingecko.GetPrices(ctx, coins)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch prices"})
		return
	}

	type Ticker struct {
		Symbol    string  `json:"symbol"`
		Price     float64 `json:"price"`
		Volume24h float64 `json:"volume_24h"`
		MarketCap float64 `json:"market_cap"`
		Change24h float64 `json:"change_24h"`
		Source    string  `json:"source"`
	}

	tickers := make([]Ticker, 0, len(coins))
	for i, coin := range coins {
		if p, ok := prices[coin]; ok {
			tickers = append(tickers, Ticker{
				Symbol:    symbols[i],
				Price:     p.USD.Price,
				Volume24h: p.USD.Volume24h,
				MarketCap: p.USD.MarketCap,
				Change24h: p.USD.PercentChange24h,
				Source:    "coingecko",
			})
		}
	}

	c.JSON(http.StatusOK, gin.H{"tickers": tickers})
}

// GetTicker returns a single ticker price.
func (h *Handler) GetTicker(c *gin.Context) {
	symbol := c.Param("symbol")

	// Map symbol to CoinGecko ID
	symbolToID := map[string]string{
		"BTC":  "bitcoin",
		"ETH":  "ethereum",
		"SOL":  "solana",
		"XRP":  "ripple",
		"ADA":  "cardano",
		"DOGE": "dogecoin",
		"DOT":  "polkadot",
		"AVAX": "avalanche-2",
	}

	coinID, ok := symbolToID[symbol]
	if !ok {
		c.JSON(http.StatusBadRequest, gin.H{"error": "unknown symbol"})
		return
	}

	ctx := c.Request.Context()
	prices, err := h.coingecko.GetPrices(ctx, []string{coinID})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch price"})
		return
	}

	if p, ok := prices[coinID]; ok {
		c.JSON(http.StatusOK, gin.H{
			"symbol":     symbol,
			"price":      p.USD.Price,
			"volume_24h": p.USD.Volume24h,
			"market_cap": p.USD.MarketCap,
			"change_24h": p.USD.PercentChange24h,
			"source":     "coingecko",
		})
	} else {
		c.JSON(http.StatusNotFound, gin.H{"error": "symbol not found"})
	}
}

// GetOrderBook returns the order book for a symbol.
func (h *Handler) GetOrderBook(c *gin.Context) {
	symbol := c.Param("symbol")
	n, _ := strconv.Atoi(c.DefaultQuery("depth", "10"))
	if n <= 0 || n > 50 {
		n = 10
	}

	ctx := c.Request.Context()
	ob, err := h.hyperliquid.GetOrderBook(ctx, symbol, n)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch order book"})
		return
	}

	c.JSON(http.StatusOK, ob)
}

// GetKlines returns candlestick data for a symbol.
func (h *Handler) GetKlines(c *gin.Context) {
	symbol := c.Param("symbol")
	interval := c.DefaultQuery("interval", "1h")
	days, _ := strconv.Atoi(c.DefaultQuery("days", "7"))

	// Validate interval
	validIntervals := map[string]bool{
		"1m": true, "5m": true, "15m": true, "1h": true, "4h": true, "1d": true,
	}
	if !validIntervals[interval] {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid interval"})
		return
	}

	ctx := c.Request.Context()

	// Try Hyperliquid first
	endTime := time.Now().UnixMilli()
	startTime := time.Now().AddDate(0, 0, -days).UnixMilli()

	candles, err := h.hyperliquid.GetCandles(ctx, symbol, interval, startTime, endTime)
	if err != nil {
		// Fallback to CoinGecko
		chartData, err2 := h.coingecko.GetMarketChartData(ctx, symbol, days)
		if err2 != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch klines"})
			return
		}

		// Convert CoinGecko data to candle format
		type Kline struct {
			Time   int64   `json:"time"`
			Open   float64 `json:"open"`
			High   float64 `json:"high"`
			Low    float64 `json:"low"`
			Close  float64 `json:"close"`
			Volume float64 `json:"volume"`
		}

		klines := make([]Kline, 0, len(chartData))
		for _, point := range chartData {
			if len(point) >= 2 {
				klines = append(klines, Kline{
					Time:   int64(point[0]),
					Open:   point[1],
					High:   point[1],
					Low:    point[1],
					Close:  point[1],
					Volume: 0,
				})
			}
		}

		c.JSON(http.StatusOK, gin.H{"klines": klines, "source": "coingecko"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"klines": candles, "source": "hyperliquid"})
}

// GetMarketOverview returns a combined market overview.
func (h *Handler) GetMarketOverview(c *gin.Context) {
	ctx := c.Request.Context()

	coins := []string{"bitcoin", "ethereum", "solana"}
	prices, _ := h.coingecko.GetPrices(ctx, coins)
	events, _ := h.polymarket.GetEvents(ctx, 5)

	c.JSON(http.StatusOK, gin.H{
		"crypto_prices":     prices,
		"polymarket_events": events,
		"timestamp":         time.Now().UTC().Format(time.RFC3339),
	})
}

// GetPolymarketEvents returns active prediction market events.
func (h *Handler) GetPolymarketEvents(c *gin.Context) {
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))

	ctx := c.Request.Context()
	events, err := h.polymarket.GetEvents(ctx, limit)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch events"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"events": events})
}

// GetPolymarketMarkets returns markets for a specific event.
func (h *Handler) GetPolymarketMarkets(c *gin.Context) {
	eventID, err := strconv.ParseInt(c.DefaultQuery("event_id", "0"), 10, 64)
	if err != nil || eventID == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid event_id"})
		return
	}

	ctx := c.Request.Context()
	markets, err := h.polymarket.GetMarkets(ctx, eventID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch markets"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"markets": markets})
}

// JSON sends a JSON response with proper headers.
func JSON(c *gin.Context, status int, data interface{}) {
	c.Header("Content-Type", "application/json")
	c.Status(status)
	json.NewEncoder(c.Writer).Encode(data)
}

// ContextWithTimeout creates a context with a default timeout for API calls.
func ContextWithTimeout(parent context.Context) (context.Context, context.CancelFunc) {
	return context.WithTimeout(parent, 15*time.Second)
}
