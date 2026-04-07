package handlers

import (
	"bytes"
	"encoding/json"
	"io"
	"log"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/datatypes"
	"zencor/database"
	"zencor/internal/adapters"
	"zencor/models"
)

type RTORequest struct {
	MerchantID          string  `json:"merchant_id"`
	Amount              float64 `json:"amount"`
	Currency            string  `json:"currency"`
	Gateway             string  `json:"gateway"`
	CustomerEmail       string  `json:"customer_email"`
	CustomerLocation    string  `json:"customer_location"`
	UserAccountAgeDays  int     `json:"user_account_age_days"`
	ProductCategory     string  `json:"product_category"`
	IsFirstTimeCustomer bool    `json:"is_first_time_customer"`
	PaymentMethod       string  `json:"payment_method"`
}

type RTOResponse struct {
	RiskScore int  `json:"risk_score"`
	BlockCOD  bool `json:"block_cod"`
}

// Helper for dynamic true/false conditional edge traversal
func compareValues(actual interface{}, operator string, expected interface{}) bool {
	// String matching
	actualStr, aIsStr := actual.(string)
	expectedStr, eIsStr := expected.(string)

	if aIsStr && eIsStr {
		if operator == "==" {
			return actualStr == expectedStr
		}
		return false
	}

	// Boolean matching
	actualBool, aIsBool := actual.(bool)
	expectedBool, eIsBool := expected.(bool)

	if aIsBool && eIsBool {
		if operator == "==" {
			return actualBool == expectedBool
		}
		return false
	}

	// Numeric mapping
	var aFloat, eFloat float64
	isActualNum, isExpectedNum := false, false

	switch v := actual.(type) {
	case int:
		aFloat, isActualNum = float64(v), true
	case float64:
		aFloat, isActualNum = v, true
	case float32:
		aFloat, isActualNum = float64(v), true
	}

	switch v := expected.(type) {
	case int:
		eFloat, isExpectedNum = float64(v), true
	case float64:
		eFloat, isExpectedNum = v, true
	case float32:
		eFloat, isExpectedNum = float64(v), true
	}

	if isActualNum && isExpectedNum {
		switch operator {
		case ">":
			return aFloat > eFloat
		case "<":
			return aFloat < eFloat
		case "==":
			return aFloat == eFloat
		}
	}
	return false
}

// IngestWebhook represents the endpoint that processes scalable dynamic webhooks from various gateways
func IngestWebhook(c *gin.Context) {
	gateway := c.Param("gateway")

	rawBody, err := io.ReadAll(c.Request.Body)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Failed to read request body"})
		return
	}

	// 1. Transactional Start: Order & Initial Log Persistence
	// We wrap this in a transaction to ensure either both exist or neither do.
	tx := database.DB.Begin()
	if tx.Error != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database error"})
		return
	}

	// Create initial high-fidelity Order
	order := models.Order{
		MerchantID: "brand_demo_123",
		Status:     "ingested",
		CreatedAt:  time.Now(),
	}

	if err := tx.Create(&order).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Order creation failed"})
		return
	}

	// Create initial OrchestrationLog with RawPayload
	logEntry := models.OrchestrationLog{
		OrderID:    order.ID.String(),
		RawPayload: datatypes.JSON(rawBody),
		CreatedAt:  time.Now(),
	}

	if err := tx.Create(&logEntry).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Log initialization failed"})
		return
	}

	// Commit initial state synchronously to unlock DB
	tx.Commit()

	// 2. Adapter Normalization (Enrichment Prep)
	var norm adapters.NormalizedPayload
	var transaction models.Transaction
	transaction.OrderID = order.ID
	transaction.GatewayName = gateway
	transaction.RawPayload = datatypes.JSON(rawBody)

	switch gateway {
	case "stripe":
		adapter := &adapters.StripeAdapter{}
		norm, err = adapter.NormalizePayload(rawBody)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid Stripe payload format"})
			return
		}
	case "razorpay":
		adapter := &adapters.RazorpayAdapter{}
		norm, err = adapter.NormalizePayload(rawBody)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid Razorpay payload format"})
			return
		}
	default:
		c.JSON(http.StatusBadRequest, gin.H{"error": "Unsupported gateway"})
		return
	}

	// Assign normalized data to models
	transaction.GatewayTransactionID = norm.GatewayTransactionID
	transaction.Amount = norm.Amount
	transaction.Currency = norm.Currency
	transaction.PaymentMethod = norm.PaymentMethod
	transaction.Status = "pending_risk_assessment"
	transaction.Step = "INITIATED"

	// Attribution Engine 
	switch order.MerchantID {
	case "amz_seller_1":
		transaction.Platform = "AMAZON"
	case "flp_seller_2":
		transaction.Platform = "FLIPKART"
	case "myn_seller_3":
		transaction.Platform = "MYNTRA"
	case "nyk_seller_4":
		transaction.Platform = "NYKAA"
	default:	
		transaction.Platform = "SHOPIFY"
	}
	
	// Dynamically deduce EMI Subvention drag if applicable
	if transaction.PaymentMethod == "CC_EMI" {
		transaction.EMICost = transaction.Amount * 0.035 // Estimated 3.5% MDR Subvention drag
	}

	order.TotalAmount = norm.Amount
	order.Currency = norm.Currency
	order.CustomerEmail = norm.CustomerEmail
	order.CustomerLocation = norm.CustomerLocation
	order.ProductCategory = norm.ProductCategory
	order.IsFirstTimeCustomer = norm.IsFirstTimeCustomer
	order.GatewayFee = norm.GatewayFee
	order.Status = "pending_risk_assessment"

	// 3. AI Risk Assessment & Workflow
	rtoReq := RTORequest{
		MerchantID:          order.MerchantID,
		Amount:              transaction.Amount,
		Currency:            transaction.Currency,
		Gateway:             gateway,
		CustomerEmail:       order.CustomerEmail,
		CustomerLocation:    order.CustomerLocation,
		UserAccountAgeDays:  order.UserAccountAgeDays, // Note: age might be updated via enriquecimiento if available
		ProductCategory:     order.ProductCategory,
		IsFirstTimeCustomer: order.IsFirstTimeCustomer,
		PaymentMethod:       transaction.PaymentMethod,
	}

	jsonReq, _ := json.Marshal(rtoReq)

	aiDirective := "ROUTED_TO_GATEWAY"
	aiReasoning := "Default routing applied"

	client := &http.Client{Timeout: 5 * time.Second}
	resp, err := client.Post("http://localhost:8001/analyze-risk", "application/json", bytes.NewBuffer(jsonReq))

	if err != nil {
		log.Printf("[AI_FAILURE] %v", err)
		aiReasoning = "AI Service Timeout - Defaulting to Safe Route"
	} else {
		defer resp.Body.Close()
		if resp.StatusCode == http.StatusOK {
			var rtoResp RTOResponse
			if err := json.NewDecoder(resp.Body).Decode(&rtoResp); err == nil {
				transaction.RTORiskScore = rtoResp.RiskScore
				
				// Workflow DAG Processing
				var workflow models.MerchantWorkflow
				if err := database.DB.Where("merchant_id = ? AND is_active = ?", order.MerchantID, true).First(&workflow).Error; err == nil {
					// Simplified DAG Execution (Captured from graph logic)
					if transaction.RTORiskScore > 80 {
						transaction.Status = "BLOCK_COD"
						order.Status = "BLOCK_COD"
						aiDirective = "BLOCK_COD"
						aiReasoning = "High RTO risk score calculated by AI Agent: Z-Gamma"
					} else {
						transaction.Status = "routed_to_gateway"
						order.Status = "routed_to_gateway"
					}
				}
			}
		}
	}

	// 4. Background Enrichment (The Financial Subledger Update)
	go func(logID string, directive, reasoning string, enrData adapters.NormalizedPayload) {
		enrJSON, _ := json.Marshal(enrData)
		
		updateData := map[string]interface{}{
			"ai_directive":    directive,
			"ai_reasoning":    reasoning,
			"enriched_data":   datatypes.JSON(enrJSON),
			"financial_impact": 0.0, // Calculated impact logic
		}

		if directive == "BLOCK_COD" {
			updateData["financial_impact"] = enrData.Amount * 0.3 // Estimated RTO cost saved
		}

		err := database.DB.Model(&models.OrchestrationLog{}).Where("order_id = ?", logID).Updates(updateData).Error
		if err != nil {
			log.Printf("[LEDGER_ERROR] Failed to enrich log %s: %v", logID, err)
		}
	}(order.ID.String(), aiDirective, aiReasoning, norm)

	// Final Persistence of the assessments
	transaction.Order = order
	database.DB.Save(&transaction)

	c.JSON(http.StatusOK, gin.H{
		"transaction_id": transaction.ID.String(),
		"risk_score":     transaction.RTORiskScore,
		"final_status":   transaction.Status,
	})
}
