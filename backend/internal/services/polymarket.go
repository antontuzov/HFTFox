// Package services provides Polymarket prediction market data integration.
package services

import (
	"context"
	"encoding/json"
	"fmt"
	"log/slog"
	"net/http"
	"time"

	"hftfox/internal/cache"
)

// PolymarketService fetches data from Polymarket Gamma API.
type PolymarketService struct {
	baseURL string
	cache   *cache.Cache
	logger  *slog.Logger
	client  *http.Client
}

// NewPolymarketService creates a new Polymarket service.
func NewPolymarketService(cacheClient *cache.Cache, logger *slog.Logger) *PolymarketService {
	return &PolymarketService{
		baseURL: "https://gamma-api.polymarket.com",
		cache:   cacheClient,
		logger:  logger,
		client:  &http.Client{Timeout: 10 * time.Second},
	}
}

// PolymarketEvent represents a prediction market event.
type PolymarketEvent struct {
	ID          string             `json:"id"`
	Title       string             `json:"title"`
	Description string             `json:"description"`
	StartDate   string             `json:"start_date"`
	EndDate     string             `json:"end_date"`
	Category    string             `json:"category"`
	Image       string             `json:"image"`
	Markets     []PolymarketMarket `json:"markets"`
}

// PolymarketMarket represents a single market within an event.
type PolymarketMarket struct {
	ID            string  `json:"id"`
	Question      string  `json:"question"`
	OutcomePrices string  `json:"outcome_prices"`
	Volume        string  `json:"volume"`
	Active        bool    `json:"active"`
	EndDate       string  `json:"end_date"`
	ClobTokenID   string  `json:"clob_token_id"`
}

// PolymarketBookEntry represents a single order book entry.
type PolymarketBookEntry struct {
	Price float64 `json:"price"`
	Size  float64 `json:"size"`
}

// GetEvents fetches active prediction market events.
func (s *PolymarketService) GetEvents(ctx context.Context, limit int) ([]PolymarketEvent, error) {
	cacheKey := fmt.Sprintf("polymarket:events:%d", limit)
	if cached, err := s.cache.Get(ctx, cacheKey); err == nil {
		var result []PolymarketEvent
		if err := json.Unmarshal([]byte(cached), &result); err == nil {
			return result, nil
		}
	}

	url := fmt.Sprintf("%s/events?active=true&limit=%d&order=start_date_desc", s.baseURL, limit)

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return nil, err
	}

	resp, err := s.client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	var events []PolymarketEvent
	if err := json.NewDecoder(resp.Body).Decode(&events); err != nil {
		return nil, err
	}

	_ = s.cache.Set(ctx, cacheKey, events, 5*time.Minute)
	return events, nil
}

// GetMarkets fetches markets within an event.
func (s *PolymarketService) GetMarkets(ctx context.Context, eventID string) ([]PolymarketMarket, error) {
	cacheKey := fmt.Sprintf("polymarket:markets:%s", eventID)
	if cached, err := s.cache.Get(ctx, cacheKey); err == nil {
		var result []PolymarketMarket
		if err := json.Unmarshal([]byte(cached), &result); err == nil {
			return result, nil
		}
	}

	url := fmt.Sprintf("%s/markets?event_id=%s&active=true", s.baseURL, eventID)

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return nil, err
	}

	resp, err := s.client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	var markets []PolymarketMarket
	if err := json.NewDecoder(resp.Body).Decode(&markets); err != nil {
		return nil, err
	}

	_ = s.cache.Set(ctx, cacheKey, markets, 2*time.Minute)
	return markets, nil
}

// GetOrderBook fetches the order book for a specific market token.
func (s *PolymarketService) GetOrderBook(ctx context.Context, tokenID string) (map[string][]PolymarketBookEntry, error) {
	cacheKey := fmt.Sprintf("polymarket:book:%s", tokenID)
	if cached, err := s.cache.Get(ctx, cacheKey); err == nil {
		var result map[string][]PolymarketBookEntry
		if err := json.Unmarshal([]byte(cached), &result); err == nil {
			return result, nil
		}
	}

	url := fmt.Sprintf("%s/book/%s", s.baseURL, tokenID)

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return nil, err
	}

	resp, err := s.client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	var result map[string][]PolymarketBookEntry
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return nil, err
	}

	_ = s.cache.Set(ctx, cacheKey, result, cache.TTLRealtime)
	return result, nil
}
