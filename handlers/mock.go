package handlers

import (
	"bytes"
	"encoding/json"
	"net/http"

	"github.com/gin-gonic/gin"
)

// MockStripeWebhook mimics an incoming webhook from Stripe for payment_intent.succeeded
func MockStripeWebhook(c *gin.Context) {
	payload := map[string]interface{}{
		"id":      "evt_1MockStripeEventID",
		"object":  "event",
		"type":    "payment_intent.succeeded",
		"data": map[string]interface{}{
			"object": map[string]interface{}{
				"id":       "pi_1MockStripePaymentIntent",
				"object":   "payment_intent",
				"amount":   2500, // 25.00 in cents
				"currency": "usd",
				"status":   "succeeded",
				"charges": map[string]interface{}{
					"data": []map[string]interface{}{
						{
							"billing_details": map[string]interface{}{
								"email": "customer_stripe@example.com",
							},
						},
					},
				},
			},
		},
	}

	sendWebhook(payload, "stripe", c)
}

// MockRazorpayWebhook mimics an incoming webhook from Razorpay for payment.captured
func MockRazorpayWebhook(c *gin.Context) {
	payload := map[string]interface{}{
		"entity":     "event",
		"account_id": "acc_MockRazorpayAcc",
		"event":      "payment.captured",
		"contains":   []string{"payment"},
		"payload": map[string]interface{}{
			"payment": map[string]interface{}{
				"entity": map[string]interface{}{
					"id":       "pay_MockRazorpayPayID",
					"entity":   "payment",
					"amount":   150000, // 1500.00 in paise
					"currency": "INR",
					"status":   "captured",
					"email":    "customer_razorpay@example.com",
					"method":   "card",
				},
			},
		},
	}

	sendWebhook(payload, "razorpay", c)
}

// sendWebhook is a helper function to forward the generated mock payload to the ingest route
func sendWebhook(payload map[string]interface{}, gateway string, c *gin.Context) {
	jsonValue, err := json.Marshal(payload)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to marshal mock payload"})
		return
	}

	url := "http://localhost:8080/webhook/ingest/" + gateway

	resp, err := http.Post(url, "application/json", bytes.NewBuffer(jsonValue))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error":   "Failed to send mock webhook to local server",
			"details": err.Error(),
		})
		return
	}
	defer resp.Body.Close()

	c.JSON(http.StatusOK, gin.H{
		"message": "Successfully sent mock webhook to " + url,
		"status":  resp.Status,
	})
}
