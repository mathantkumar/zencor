package handlers

import (
	"net/http"
	"zencor/database"
	"zencor/models"

	"github.com/gin-gonic/gin"
)

// GetTransactions API to return an advanced Net Profit field dynamically calculating platform viability
func GetTransactions(c *gin.Context) {
	var transactions []models.Transaction
	
	// Preload the Order automatically to grab contextual foreign key references gracefully
	if err := database.DB.Preload("Order").Find(&transactions).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch transactions"})
		return
	}

	type TransactionResponse struct {
		ID            string  `json:"id"`
		Amount        float64 `json:"amount"`
		Gateway       string  `json:"gateway"`
		Status        string  `json:"status"`
		NetProfit     float64 `json:"net_profit"`
		GatewayFee    float64 `json:"gateway_fee"`
		ShippingCost  float64 `json:"shipping_cost"`
	}

	var response []TransactionResponse
	for _, t := range transactions {
		netProfit := t.Amount - (t.Order.GatewayFee + t.Order.ShippingCost)
		response = append(response, TransactionResponse{
			ID:           t.ID.String(),
			Amount:       t.Amount,
			Gateway:      t.GatewayName,
			Status:       t.Status,
			NetProfit:    netProfit,
			GatewayFee:   t.Order.GatewayFee,
			ShippingCost: t.Order.ShippingCost,
		})
	}

	c.JSON(http.StatusOK, response)
}
