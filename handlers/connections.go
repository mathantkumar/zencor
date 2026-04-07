package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"zencor/database"
	"zencor/internal/utils"
	"zencor/models"
)

type ConnectionVerifyRequest struct {
	Provider   string `json:"provider" binding:"required"`
	ApiKey     string `json:"api_key" binding:"required"`
	Secret     string `json:"secret"`
	MerchantID string `json:"merchant_id" binding:"required"`
}

// VerifyConnection performs a live handshake with the provider and persists encrypted credentials
func VerifyConnection(c *gin.Context) {
	var req ConnectionVerifyRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid verification schema"})
		return
	}

	// 1. Provider Handshake logic
	isValid := false
	switch req.Provider {
	case "stripe":
		isValid = verifyStripe(req.ApiKey)
	default:
		c.JSON(http.StatusBadRequest, gin.H{"error": "Unsupported provider for verification"})
		return
	}

	if !isValid {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Provider handshake failed. Invalid credentials."})
		return
	}

	// 2. Encryption and Persistence
	config := map[string]string{
		"api_key": req.ApiKey,
		"secret":  req.Secret,
	}
	configBytes, _ := json.Marshal(config)
	encryptedConfig, err := utils.Encrypt(string(configBytes))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Credential encryption failure"})
		return
	}

	gateway := models.PaymentGateway{
		Name:         req.Provider,
		IsActive:     true,
		HealthStatus: "Healthy",
		Config:       []byte(encryptedConfig), // Stored as datatypes.JSON (byte array)
	}

	// Upsert based on name
	var existingGateway models.PaymentGateway
	if err := database.DB.Where("name = ?", req.Provider).First(&existingGateway).Error; err == nil {
		database.DB.Model(&models.PaymentGateway{}).Where("name = ?", req.Provider).Updates(gateway)
		gateway.ID = existingGateway.ID
	} else {
		database.DB.Create(&gateway)
	}

	c.JSON(http.StatusOK, gin.H{
		"status":        "Handshake Verified",
		"persistence":   "Encrypted",
		"provider":      req.Provider,
		"connection_id": gateway.ID.String(),
		"timestamp":     time.Now().Format(time.RFC3339),
	})
}

// verifyStripe calls the Stripe balance endpoint to validate the key
func verifyStripe(apiKey string) bool {
	client := &http.Client{Timeout: 5 * time.Second}
	req, _ := http.NewRequest("GET", "https://api.stripe.com/v1/balance", nil)
	req.SetBasicAuth(apiKey, "")

	resp, err := client.Do(req)
	if err != nil {
		return false
	}
	defer resp.Body.Close()

	return resp.StatusCode == http.StatusOK
}
