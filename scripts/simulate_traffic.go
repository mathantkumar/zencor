package main

import (
	"bytes"
	"encoding/json"
	"log"
	"math/rand"
	"net/http"
	"time"

	"github.com/google/uuid"
)

func main() {
	baseURL := "http://localhost:8080/v1/event"
	log.Println("Starting Zencor Control Plane Simulator. Targeting: " + baseURL)

	scenarios := []func() map[string]interface{}{
		generateHighRisk_Stripe,
		generateSafe_Razorpay,
		generateFraud_Block,
	}

	for {
		scenarioIdx := rand.Intn(len(scenarios))
		payload := scenarios[scenarioIdx]()

		jsonBody, err := json.Marshal(payload)
		if err != nil {
			log.Fatalf("Error marshaling payload: %v", err)
		}

		client := &http.Client{Timeout: 2 * time.Second}
		resp, err := client.Post(baseURL, "application/json", bytes.NewBuffer(jsonBody))
		if err != nil {
			log.Printf("❌ Failed to reach Control Plane: %v", err)
		} else {
			var respMap map[string]interface{}
			json.NewDecoder(resp.Body).Decode(&respMap)
			resp.Body.Close()
			
			log.Printf("✅ Orchestrated - Gateway: [%s] -> Action: [%s]", 
				respMap["primary_gateway"], 
				respMap["risk_action"])
		}

		time.Sleep(3 * time.Second)
	}
}

func generateHighRisk_Stripe() map[string]interface{} {
	return map[string]interface{}{
		"merchant_id": "brand_demo_123",
		"amount": 9500.0,
		"currency": "USD",
		"payment_method": "COD",
		"card_bin": "411111",
		"customer_details": map[string]interface{}{
			"fingerprint_id": uuid.New().String(),
			"total_orders_count": 0,
		},
		"pincode": "711202",
	}
}

func generateSafe_Razorpay() map[string]interface{} {
	return map[string]interface{}{
		"merchant_id": "brand_demo_123",
		"amount": 40.0,
		"currency": "USD",
		"payment_method": "PREPAID",
		"card_bin": "555555",
		"customer_details": map[string]interface{}{
			"fingerprint_id": "VIP_999",
			"total_orders_count": 42,
		},
		"pincode": "560100",
	}
}

func generateFraud_Block() map[string]interface{} {
	return map[string]interface{}{
		"merchant_id": "brand_demo_123",
		"amount": 100.0,
		"currency": "USD",
		"payment_method": "CARD",
		"card_bin": "411111",
		"customer_details": map[string]interface{}{
			"fingerprint_id": uuid.New().String(),
			"total_orders_count": 1,
		},
		"pincode": "110022",
	}
}
