// Package config provides application configuration loaded from environment variables.
package config

import (
	"log/slog"
	"os"
)

// Config holds all application configuration.
type Config struct {
	Port     string
	Database string
	Redis    string
	LogLevel string
	GinMode  string
}

// SlogLevel returns the slog level for logging.
func (c *Config) SlogLevel() slog.Level {
	switch c.LogLevel {
	case "debug":
		return slog.LevelDebug
	case "warn":
		return slog.LevelWarn
	case "error":
		return slog.LevelError
	default:
		return slog.LevelInfo
	}
}

// Load reads configuration from environment variables.
func Load() *Config {
	cfg := &Config{
		Port:     getEnv("PORT", "8080"),
		Database: getEnv("DATABASE_URL", "postgresql://hftfox:hftfox@localhost:5432/hftfox?sslmode=disable"),
		Redis:    getEnv("REDIS_URL", "redis://localhost:6379"),
		LogLevel: getEnv("LOG_LEVEL", "info"),
		GinMode:  getEnv("GIN_MODE", "release"),
	}
	return cfg
}

// SetGinMode sets the gin mode based on config.
func (c *Config) SetGinMode() {
	os.Setenv("GIN_MODE", c.GinMode)
}

func getEnv(key, defaultVal string) string {
	if val := os.Getenv(key); val != "" {
		return val
	}
	return defaultVal
}
