package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/datatypes"
	"gorm.io/gorm"
)

// PaymentGateway manages gateway meta-intelligence and health orchestration.
type PaymentGateway struct {
	ID              uuid.UUID      `gorm:"type:uuid;primaryKey;default:uuid_generate_v4()"`
	Name            string         `gorm:"type:varchar(255);unique;not null"` // e.g., "Razorpay", "Stripe"
	IsActive        bool           `gorm:"default:true"`                      // Manual toggle for the merchant
	HealthStatus    string         `gorm:"type:varchar(50);default:'Healthy'"` // 'Healthy', 'Degraded', 'Down'
	LastSuccessRate float64        `gorm:"default:0"`                        // Updated via background job
	Config          datatypes.JSON `gorm:"type:jsonb"`                        // Store encrypted API keys and webhook secrets
	
	CreatedAt       time.Time
	UpdatedAt       time.Time
	DeletedAt       gorm.DeletedAt `gorm:"index"`
}
