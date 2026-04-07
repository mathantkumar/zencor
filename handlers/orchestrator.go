package handlers

import (
	"bytes"
	"encoding/json"
	"io"
	"log"
	"net/http"
	"time"
	"fmt"

	"github.com/gin-gonic/gin"
	"zencor/database"
	"zencor/models"
)

// Global SSE Channel to stream instantaneous orchestration events
var EventBroadcastChannel = make(chan interface{}, 100)

// StreamEvents exposes a Server-Sent Events interface for the Visual Monitor
func StreamEvents(c *gin.Context) {
	c.Header("Content-Type", "text/event-stream")
	c.Header("Cache-Control", "no-cache")
	c.Header("Connection", "keep-alive")
	c.Header("Access-Control-Allow-Origin", "*")

	c.Stream(func(w io.Writer) bool {
		if msg, ok := <-EventBroadcastChannel; ok {
			c.SSEvent("message", msg)
			return true
		}
		return false
	})
}

// Phase 37 AI Directive Wrapper
type NativeAIDirective struct {
	Directive      string  `json:"directive"`
	Confidence     float64 `json:"confidence"`
	Explanation    string  `json:"explanation"`
	Recommendation string  `json:"recommendation"`
}

// ProcessEvent is the Headless Sub-100ms Decision Engine (Refactored to DB-First Async)
func ProcessEvent(c *gin.Context) {
	// 1. Bind and Store immediately
	var req models.PaymentOrchestrationRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid orchestration schema payload"})
		return
	}

	raw, _ := json.Marshal(req)
	logEntry := models.OrchestrationLog{
		OrderID:    fmt.Sprintf("ORD-%d", time.Now().UnixNano()),
		RawPayload: raw,
	}

	// 2. Persistent Audit Trail FIRST
	if err := database.DB.Create(&logEntry).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Database persistence failure"})
		return
	}

	// 3. Return 202 Accepted to the provider
	c.JSON(http.StatusAccepted, gin.H{
		"status":      "Ingest Verified",
		"persistence": "OK",
		"order_id":    logEntry.OrderID,
	})

	// 4. Trigger Background Processing Worker
	go backgroundWorker(req, logEntry)
}

func backgroundWorker(req models.PaymentOrchestrationRequest, logEntry models.OrchestrationLog) {
	// Baseline Assumptions
	response := models.OrchestrationResponse{
		PrimaryGateway:  "stripe",
		FallbackGateway: "razorpay",
		RiskAction:      "ALLOW",
		Reasoning:       "Standard processing bounds",
	}

	// Call AI service
	aiReq := map[string]interface{}{
		"merchant_id": req.MerchantID,
		"module":      "MODULE_PAYMENTS",
		"event_type":  "checkout_intent",
		"payload": map[string]interface{}{
			"amount":                  req.Amount,
			"payment_method":          req.PaymentMethod,
			"historical_rto_offenses": 0,
		},
		"customer": req.CustomerDetails,
		"logistics": map[string]interface{}{
			"pincode": req.Pincode,
		},
	}

	directive := NativeAIDirective{Directive: "ALLOW", Explanation: "Clean"}
	jsonReq, _ := json.Marshal(aiReq)

	client := &http.Client{Timeout: 500 * time.Millisecond} // Slightly longer timeout for async worker
	resp, err := client.Post("http://localhost:8001/v1/get-directive", "application/json", bytes.NewBuffer(jsonReq))

	if err == nil {
		defer resp.Body.Close()
		if resp.StatusCode == http.StatusOK {
			json.NewDecoder(resp.Body).Decode(&directive)
			response.RiskAction = directive.Directive
			response.Reasoning = directive.Explanation
		}
	} else {
		log.Printf("Background AI Service timeout/error: %v", err)
		response.RiskAction = "ALLOW_AI_BYPASS"
		response.Reasoning = "AI Engine timeout. Allowed by default logic."
	}

	// GORM Gateway Health & Redundancy checks
	var primaryHealth models.GatewayHealth
	if err := database.DB.Where("gateway_name = ?", response.PrimaryGateway).First(&primaryHealth).Error; err != nil {
		primaryHealth = models.GatewayHealth{GatewayName: response.PrimaryGateway, SuccessRate: 99.5}
		database.DB.Create(&primaryHealth)
	}

	if primaryHealth.SuccessRate < 85.0 {
		log.Printf("🚨 ASYNC GATEWAY FAULT: %s success rate is %.2f%%. Executing fallback swap to %s", response.PrimaryGateway, primaryHealth.SuccessRate, response.FallbackGateway)
		originalPrimary := response.PrimaryGateway
		response.PrimaryGateway = response.FallbackGateway
		response.FallbackGateway = originalPrimary
		response.Reasoning = "Primary gateway degrading below 85% uptime barrier. Failover matrix executed locally. " + response.Reasoning

		// Immediate Analytics Recovery Logging 
		orderObj := models.Order{MerchantID: req.MerchantID, TotalAmount: req.Amount, Currency: req.Currency, Status: "recovered_failover", CreatedAt: time.Now()}
		database.DB.Create(&orderObj)
		txObj := models.Transaction{
			OrderID: orderObj.ID,
			GatewayName: response.PrimaryGateway, // routed gateway
			GatewayTransactionID: "N/A_ASYNC_MOCK",
			Amount: req.Amount,
			Currency: req.Currency,
			PaymentMethod: req.PaymentMethod,
			Status: "failover_success",
			Step: "AUTHORIZED",
			IsRecovered: true,
			RecoveryReason: fmt.Sprintf("Failover from %s due to low success rate (%.2f%%)", originalPrimary, primaryHealth.SuccessRate),
			CreatedAt: time.Now(),
		}
		database.DB.Create(&txObj)
	}

	// 5. Enriched Persistence - Update the OrchestrationLog
	enriched, _ := json.Marshal(response)
	database.DB.Model(&logEntry).Updates(models.OrchestrationLog{
		AiDirective:  response.RiskAction,
		AiReasoning:  response.Reasoning,
		EnrichedData: enriched,
	})

	// 6. Broadcast SSE for instantaneous UI update
	select {
	case EventBroadcastChannel <- gin.H{
		"timestamp":        time.Now().Format(time.RFC3339),
		"merchant_id":      req.MerchantID,
		"amount":           req.Amount,
		"primary_gateway":  response.PrimaryGateway,
		"fallback_gateway": response.FallbackGateway,
		"directive_cmd":    response.RiskAction,
		"directive_log":    response.Reasoning,
		"pincode":          req.Pincode,
	}:
	default:
	}
}
