// Package models defines database model structs.
package models

import (
	"time"

	"github.com/shopspring/decimal"
)

// User represents a connected wallet user.
type User struct {
	ID            string    `json:"id"`
	WalletAddress string    `json:"wallet_address"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}

// APIKey represents an encrypted exchange API key.
type APIKey struct {
	ID             string    `json:"id"`
	UserID         string    `json:"user_id"`
	Exchange       string    `json:"exchange"`
	EncryptedKey   string    `json:"-"`
	EncryptedSecret string   `json:"-"`
	CreatedAt      time.Time `json:"created_at"`
}

// MarketData represents a single price datapoint.
type MarketData struct {
	ID        int64           `json:"id"`
	Symbol    string          `json:"symbol"`
	Source    string          `json:"source"`
	Price     decimal.Decimal `json:"price"`
	Volume    decimal.Decimal `json:"volume"`
	MarketCap decimal.Decimal `json:"market_cap"`
	Change24h decimal.Decimal `json:"change_24h"`
	Timestamp time.Time       `json:"timestamp"`
}

// Position represents an open or closed trading position.
type Position struct {
	ID           string          `json:"id"`
	UserID       string          `json:"user_id"`
	Symbol       string          `json:"symbol"`
	Side         string          `json:"side"`
	Size         decimal.Decimal `json:"size"`
	EntryPrice   decimal.Decimal `json:"entry_price"`
	CurrentPrice decimal.Decimal `json:"current_price"`
	PnL          decimal.Decimal `json:"pnl"`
	PnLPct       decimal.Decimal `json:"pnl_pct"`
	Leverage     int             `json:"leverage"`
	Status       string          `json:"status"`
	CreatedAt    time.Time       `json:"created_at"`
	ClosedAt     *time.Time      `json:"closed_at,omitempty"`
}
