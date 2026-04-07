package adapters

import (
	"encoding/json"
)

type NormalizedPayload struct {
	GatewayTransactionID string
	Amount               float64
	Currency             string
	CustomerEmail        string
	CustomerLocation     string
	UserAccountAgeDays   int
	ProductCategory      string
	IsFirstTimeCustomer  bool
	PaymentMethod        string
	GatewayFee           float64
}

// PaymentProvider abstraction for the Strategy Pattern
type PaymentProvider interface {
	ProcessWebhook(rawBody []byte) error
	NormalizePayload(rawBody []byte) (NormalizedPayload, error)
}

type StripeAdapter struct{}

func (s *StripeAdapter) ProcessWebhook(rawBody []byte) error { return nil }

func (s *StripeAdapter) NormalizePayload(rawBody []byte) (NormalizedPayload, error) {
	var payload struct {
		Data struct {
			Object struct {
				ID       string `json:"id"`
				Amount   int    `json:"amount"` // cents
				Currency string `json:"currency"`
				Charges  struct {
					Data []struct {
						BillingDetails struct {
							Email string `json:"email"`
						} `json:"billing_details"`
					} `json:"data"`
				} `json:"charges"`
			} `json:"object"`
		} `json:"data"`
	}

	if err := json.Unmarshal(rawBody, &payload); err != nil {
		return NormalizedPayload{}, err
	}

	norm := NormalizedPayload{
		GatewayTransactionID: payload.Data.Object.ID,
		Amount:               float64(payload.Data.Object.Amount) / 100.0,
		Currency:             payload.Data.Object.Currency,
		PaymentMethod:        "stripe_checkout",
		ProductCategory:      "digital_software",
		GatewayFee:           (float64(payload.Data.Object.Amount) / 100.0) * 0.029, // ~2.9% stripe fee
	}
	if len(payload.Data.Object.Charges.Data) > 0 {
		norm.CustomerEmail = payload.Data.Object.Charges.Data[0].BillingDetails.Email
	}
	return norm, nil
}

type RazorpayAdapter struct{}

func (s *RazorpayAdapter) ProcessWebhook(rawBody []byte) error { return nil }

func (s *RazorpayAdapter) NormalizePayload(rawBody []byte) (NormalizedPayload, error) {
	var payload struct {
		Payload struct {
			Payment struct {
				Entity struct {
					ID       string `json:"id"`
					Amount   int    `json:"amount"` // paise
					Currency string `json:"currency"`
					Email    string `json:"email"`
				} `json:"entity"`
			} `json:"payment"`
		} `json:"payload"`
	}

	if err := json.Unmarshal(rawBody, &payload); err != nil {
		return NormalizedPayload{}, err
	}

	norm := NormalizedPayload{
		GatewayTransactionID: payload.Payload.Payment.Entity.ID,
		Amount:               float64(payload.Payload.Payment.Entity.Amount) / 100.0,
		Currency:             payload.Payload.Payment.Entity.Currency,
		CustomerEmail:        payload.Payload.Payment.Entity.Email,
		PaymentMethod:        "upi",
		IsFirstTimeCustomer:  true,
		CustomerLocation:     "IN",
		GatewayFee:           (float64(payload.Payload.Payment.Entity.Amount) / 100.0) * 0.02, // ~2% razorpay fee
	}
	return norm, nil
}

// Shiprocket Logistics
type ShiprocketPayload struct {
	OrderID      string  `json:"order_id"`
	Status       string  `json:"status"`
	Reason       string  `json:"reason"`
	ShippingCost float64 `json:"shipping_cost"`
}

type LogisticsAdapter struct{}

func (l *LogisticsAdapter) NormalizeReturn(rawBody []byte) (ShiprocketPayload, error) {
	var p ShiprocketPayload
	err := json.Unmarshal(rawBody, &p)
	return p, err
}
