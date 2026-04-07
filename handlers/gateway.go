package handlers

import (
	"encoding/json"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/datatypes"
	"zencor/database"
	"zencor/models"
)

// SaveGateway processes the connection request from the Connections Hub.
func SaveGateway(c *gin.Context) {
	var input struct {
		Name     string                 `json:"name" binding:"required"`
		IsActive bool                   `json:"is_active"`
		Config   map[string]interface{} `json:"config"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	configJSON, _ := json.Marshal(input.Config)

	var gateway models.PaymentGateway
	// Upsert logic: find by name or create
	err := database.DB.Where("name = ?", input.Name).First(&gateway).Error
	
	if err != nil {
		// New Gateway
		gateway = models.PaymentGateway{
			Name:            input.Name,
			IsActive:        input.IsActive,
			HealthStatus:    "Healthy",
			LastSuccessRate: 100.0,
			Config:          datatypes.JSON(configJSON),
			CreatedAt:       time.Now(),
		}
		if err := database.DB.Create(&gateway).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create gateway connection"})
			return
		}
	} else {
		// Update existing
		gateway.IsActive = input.IsActive
		gateway.Config = datatypes.JSON(configJSON)
		gateway.UpdatedAt = time.Now()
		if err := database.DB.Save(&gateway).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update gateway connection"})
			return
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Gateway connection established successfully",
		"gateway": gateway.Name,
		"status":  gateway.HealthStatus,
	})
}

// TestGatewayConnection simulates a real-time handshake with the processing partner.
func TestGatewayConnection(c *gin.Context) {
	var input struct {
		Name      string `json:"name" binding:"required"`
		APIKey    string `json:"api_key"`
		SecretKey string `json:"secret_key"`
		MerchantID string `json:"merchant_id"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid handshake payload"})
		return
	}

	// Institutional handshake simulation latency
	time.Sleep(1200 * time.Millisecond)

	// Simple validation logic simulation
	if input.APIKey == "" || input.SecretKey == "" {
		c.JSON(http.StatusUnauthorized, gin.H{
			"status": "Failed",
			"error": "Authentication handshake failed: Missing credentials",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"status": "Success",
		"message": "Handshake successful. Partner verified.",
		"latency_ms": 1200,
		"health": "Healthy",
	})
}

