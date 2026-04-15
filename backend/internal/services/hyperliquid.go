// Package services provides Hyperliquid DEX data integration.
package services

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"time"

	"hftfox/internal/cache"
)

// HyperliquidService fetches data from Hyperliquid DEX.
type HyperliquidService struct {
	baseURL string
	cache   *cache.Cache
	logger  *slog.Logger
	client  *http.Client
}

// NewHyperliquidService creates a new Hyperliquid service.
func NewHyperliquidService(cacheClient *cache.Cache, logger *slog.Logger) *HyperliquidService {
	return &HyperliquidService{
		baseURL: "https://api.hyperliquid.xyz",
		cache:   cacheClient,
		logger:  logger,
		client:  &http.Client{Timeout: 10 * time.Second},
	}
}

// HLTickerResponse represents a Hyperliquid ticker response.
type HLTickerResponse struct {
	Coin  string  `json:"coin"`
	Price float64 `json:"markPx"`
	Open  float64 `json:"openPx"`
	High  float64 `json:"highPx"`
	Low   float64 `json:"lowPx"`
	Time  int64   `json:"time"`
}

// HLOrderBookLevel represents a single order book level.
type HLOrderBookLevel struct {
	Price float64 `json:"px"`
	Size  float64 `json:"sz"`
	N     int     `json:"n"`
}

// HLOrderBook represents a full order book snapshot.
type HLOrderBook struct {
	Coin  string           `json:"coin"`
	Bids  []HLOrderBookLevel `json:"bids"`
	Asks  []HLOrderBookLevel `json:"asks"`
	Time  int64            `json:"time"`
}

// HLCandle represents a single candlestick.
type HLCandle struct {
	Timestamp int64   `json:"t"`
	Open      float64 `json:"o"`
	High      float64 `json:"h"`
	Low       float64 `json:"l"`
	Close     float64 `json:"c"`
	Volume    float64 `json:"v"`
}

// GetTickers fetches all perp tickers from Hyperliquid.
func (s *HyperliquidService) GetTickers(ctx context.Context) ([]HLTickerResponse, error) {
	cacheKey := "hyperliquid:tickers"
	if cached, err := s.cache.Get(ctx, cacheKey); err == nil {
		var result []HLTickerResponse
		if err := json.Unmarshal([]byte(cached), &result); err == nil {
			return result, nil
		}
	}

	body := map[string]interface{}{
		"type": "metaAndAssetCtxs",
	}

	resp, err := s.postInfo(ctx, body)
	if err != nil {
		return nil, err
	}

	var result []interface{}
	if err := json.Unmarshal(resp, &result); err != nil {
		return nil, err
	}

	var tickers []HLTickerResponse
	if len(result) >= 2 {
		if err := json.Unmarshal(resp, &tickers); err == nil {
			_ = s.cache.Set(ctx, cacheKey, tickers, cache.TTLRealtime)
			return tickers, nil
		}
	}

	// Fallback: return empty if parsing fails
	return tickers, nil
}

// GetOrderBook fetches the order book for a specific coin.
func (s *HyperliquidService) GetOrderBook(ctx context.Context, coin string, n int) (*HLOrderBook, error) {
	cacheKey := fmt.Sprintf("hyperliquid:ob:%s:%d", coin, n)
	if cached, err := s.cache.Get(ctx, cacheKey); err == nil {
		var result HLOrderBook
		if err := json.Unmarshal([]byte(cached), &result); err == nil {
			return &result, nil
		}
	}

	body := map[string]interface{}{
		"type":   "l2Book",
		"coin":   coin,
		"nSigFigs": n,
	}

	resp, err := s.postInfo(ctx, body)
	if err != nil {
		return nil, err
	}

	var ob HLOrderBook
	if err := json.Unmarshal(resp, &ob); err != nil {
		return nil, err
	}

	_ = s.cache.Set(ctx, cacheKey, ob, cache.TTLRealtime)
	return &ob, nil
}

// GetCandles fetches candlestick data for a coin.
func (s *HyperliquidService) GetCandles(ctx context.Context, coin string, interval string, startTime int64, endTime int64) ([]HLCandle, error) {
	cacheKey := fmt.Sprintf("hyperliquid:candles:%s:%s:%d:%d", coin, interval, startTime, endTime)
	if cached, err := s.cache.Get(ctx, cacheKey); err == nil {
		var result []HLCandle
		if err := json.Unmarshal([]byte(cached), &result); err == nil {
			return result, nil
		}
	}

	body := map[string]interface{}{
		"type":      "candleSnapshot",
		"coin":      coin,
		"interval":  interval,
		"startTime": startTime,
		"endTime":   endTime,
	}

	resp, err := s.postInfo(ctx, body)
	if err != nil {
		return nil, err
	}

	var candles []HLCandle
	if err := json.Unmarshal(resp, &candles); err != nil {
		return nil, err
	}

	_ = s.cache.Set(ctx, cacheKey, candles, cache.TTLHistorical)
	return candles, nil
}

func (s *HyperliquidService) postInfo(ctx context.Context, body interface{}) ([]byte, error) {
	data, err := json.Marshal(body)
	if err != nil {
		return nil, err
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, s.baseURL+"/info", bytes.NewBuffer(data))
	if err != nil {
		return nil, err
	}
	req.Header.Set("Content-Type", "application/json")

	resp, err := s.client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	return io.ReadAll(resp.Body)
}
