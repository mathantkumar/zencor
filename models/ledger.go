package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/datatypes"
)

// OrchestrationLog stores the granular decision audit trail for AI-driven orchestration.
type OrchestrationLog struct {
	ID              uuid.UUID      `gorm:"type:uuid;primaryKey;default:uuid_generate_v4()"`
	OrderID         string         `gorm:"type:varchar(255);index;not null"` // Link to the primary order
	RawPayload      datatypes.JSON `gorm:"type:jsonb"`                        // The exact data received from external source
	EnrichedData    datatypes.JSON `gorm:"type:jsonb"`                        // The data AFTER zencor processing
	AiDirective     string         `gorm:"type:varchar(100)"`                 // Instruction (e.g., "BLOCK_COD")
	AiReasoning     string         `gorm:"type:text"`                         // Why (e.g., "High RTO risk in Pincode 400062")
	FinancialImpact float64        `gorm:"default:0"`                         // Estimated money saved or moved
	
	CreatedAt       time.Time
}
