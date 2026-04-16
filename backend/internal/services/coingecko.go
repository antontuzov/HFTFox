// Package services provides business logic for fetching and processing market data.
package services

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"log/slog"
	"net/http"
	"time"

	"hftfox/internal/cache"
)

// CoinGeckoService fetches data from CoinGecko API.
type CoinGeckoService struct {
	baseURL string
	cache   *cache.Cache
	logger  *slog.Logger
	client  *http.Client
}

// NewCoinGeckoService creates a new CoinGecko service.
func NewCoinGeckoService(cacheClient *cache.Cache, logger *slog.Logger) *CoinGeckoService {
	return &CoinGeckoService{
		baseURL: "https://api.coingecko.com/api/v3",
		cache:   cacheClient,
		logger:  logger,
		client:  &http.Client{Timeout: 10 * time.Second},
	}
}

// CoinGeckoPrice represents a price response from CoinGecko.
// The API can return either flat values or nested under "usd"
type CoinGeckoPrice struct {
	Price            float64 `json:"price"`
	Volume24h        float64 `json:"usd_24h_vol"`
	MarketCap        float64 `json:"usd_market_cap"`
	PercentChange24h float64 `json:"usd_24h_change"`
}

// GetPrices fetches prices for multiple coin IDs.
func (s *CoinGeckoService) GetPrices(ctx context.Context, ids []string) (map[string]CoinGeckoPrice, error) {
	cacheKey := "coingecko:prices:" + ids[0] // Simplified key
	if cached, err := s.cache.Get(ctx, cacheKey); err == nil {
		var result map[string]CoinGeckoPrice
		if err := json.Unmarshal([]byte(cached), &result); err == nil {
			return result, nil
		}
	}

	idStr := ""
	for i, id := range ids {
		if i > 0 {
			idStr += ","
		}
		idStr += id
	}

	url := fmt.Sprintf("%s/simple/price?ids=%s&vs_currencies=usd&include_24hr_vol=true&include_24hr_change=true&include_market_cap=true",
		s.baseURL, idStr)

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return nil, err
	}

	resp, err := s.client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, err
	}

	var result map[string]CoinGeckoPrice
	if err := json.Unmarshal(body, &result); err != nil {
		return nil, err
	}

	// Cache for 10 seconds to avoid rate limiting
	_ = s.cache.Set(ctx, cacheKey, result, cache.TTLRealtime)

	return result, nil
}

// GetMarketChartData fetches historical price data for charts.
func (s *CoinGeckoService) GetMarketChartData(ctx context.Context, id string, days int) ([][]float64, error) {
	cacheKey := fmt.Sprintf("coingecko:chart:%s:%d", id, days)
	if cached, err := s.cache.Get(ctx, cacheKey); err == nil {
		var result [][]float64
		if err := json.Unmarshal([]byte(cached), &result); err == nil {
			return result, nil
		}
	}

	url := fmt.Sprintf("%s/coins/%s/market_chart?vs_currency=usd&days=%d", s.baseURL, id, days)

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return nil, err
	}

	resp, err := s.client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	var result struct {
		Prices [][]float64 `json:"prices"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return nil, err
	}

	// Cache historical data for 1 hour
	_ = s.cache.Set(ctx, cacheKey, result.Prices, cache.TTLHistorical)

	return result.Prices, nil
}
