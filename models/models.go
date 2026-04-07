package models

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/datatypes"
	"gorm.io/gorm"
)

type Order struct {
	ID                  uuid.UUID      `gorm:"type:uuid;primaryKey;default:uuid_generate_v4()"`
	MerchantID          string         `gorm:"type:varchar(255);not null"`
	CustomerEmail       string         `gorm:"type:varchar(255)"`
	CustomerLocation    string         `gorm:"type:varchar(255)"`
	UserAccountAgeDays  int            `gorm:"default:0"`
	ProductCategory     string         `gorm:"type:varchar(255)"`
	IsFirstTimeCustomer bool           `gorm:"default:false"`
	TotalAmount         float64        `gorm:"not null"`
	Currency            string         `gorm:"type:varchar(10);not null"`
	Status              string         `gorm:"type:varchar(50);not null"`
	ShippingCost        float64        `gorm:"default:0"`
	RTOReason           string         `gorm:"type:varchar(50)"`
	ReturnStatus        string         `gorm:"type:varchar(50)"`
	GatewayFee          float64        `gorm:"default:0"`
	
	// Phase 29: D2C Expansion (Geography & Logistics)
	Pincode          string         `gorm:"type:varchar(20)"`
	CityTier         int            `gorm:"default:0"`
	Region           string         `gorm:"type:varchar(100)"`
	CourierPartner   string         `gorm:"type:varchar(100)"`
	NDRCount         int            `gorm:"default:0"`
	DeliveryTimeHours int           `gorm:"default:0"`
	WeightDiscrepancy float64       `gorm:"default:0"`
	GatewaySuccessRate float64      `gorm:"default:0"`
	NetMargin          float64      `gorm:"default:0"`

	CreatedAt           time.Time
	UpdatedAt           time.Time
	DeletedAt           gorm.DeletedAt `gorm:"index"`
}

type ProductPerformance struct {
	ID                uuid.UUID      `gorm:"type:uuid;primaryKey;default:uuid_generate_v4()"`
	ProductID         string         `gorm:"type:varchar(255);not null;uniqueIndex"`
	ReturnRate        float64        `gorm:"default:0"`
	DamageRate        float64        `gorm:"default:0"`
	TotalShippingLoss float64        `gorm:"default:0"`
	CreatedAt         time.Time
	UpdatedAt         time.Time
	DeletedAt         gorm.DeletedAt `gorm:"index"`
}

type CatalogProduct struct {
	SKU          string         `gorm:"type:varchar(255);primaryKey"`
	Name         string         `gorm:"type:varchar(255);not null"`
	BasePrice    float64        `gorm:"not null"`
	WeightGrams  int            `gorm:"default:0"`
	IsFragile    bool           `gorm:"default:false"`
	RTOThreshold float64        `gorm:"default:10.0"`
	Category     string         `gorm:"type:varchar(100)"`
	CreatedAt    time.Time
	UpdatedAt    time.Time
	DeletedAt    gorm.DeletedAt `gorm:"index"`
}

type BlacklistedPincode struct {
	Pincode   string         `gorm:"type:varchar(20);primaryKey"`
	Reason    string         `gorm:"type:varchar(255)"`
	CreatedAt time.Time
}

type ZencorEvent struct {
	ID             uuid.UUID      `gorm:"type:uuid;primaryKey;default:uuid_generate_v4()"`
	MerchantID     string         `gorm:"type:varchar(255);not null"`
	Module         string         `gorm:"type:varchar(50);default:'MODULE_PAYMENTS'"`
	EventType      string         `gorm:"type:varchar(100);not null"`
	FingerprintID  string         `gorm:"type:varchar(255);index"`
	Payload        datatypes.JSON `gorm:"type:jsonb"`
	Metadata       datatypes.JSON `gorm:"type:jsonb"`
	CreatedAt      time.Time
}

type ProductItem struct {
	ID            uuid.UUID `gorm:"type:uuid;primaryKey;default:uuid_generate_v4()"`
	TransactionID uuid.UUID `gorm:"type:uuid;not null;index"`
	SKU           string    `gorm:"type:varchar(255);not null"`
	Category      string    `gorm:"type:varchar(100)"`
	WeightGrams   int       `gorm:"default:0"`
	IsFragile     bool      `gorm:"default:false"`
	UnitPrice     float64   `gorm:"not null"`
}

type Transaction struct {
	ID                   uuid.UUID      `gorm:"type:uuid;primaryKey;default:uuid_generate_v4()"`
	OrderID              uuid.UUID      `gorm:"type:uuid;not null"`
	Order                Order          `gorm:"foreignKey:OrderID"`
	GatewayName          string         `gorm:"type:varchar(50);not null"`
	GatewayTransactionID string         `gorm:"type:varchar(255);not null"`
	Amount               float64        `gorm:"not null"`
	Currency             string         `gorm:"type:varchar(10);not null"`
	Status               string         `gorm:"type:varchar(50);not null"`
	IsCOD                bool           `gorm:"default:false"`
	PaymentMethod        string         `gorm:"type:varchar(50)"`
	Step                 string         `gorm:"type:varchar(50);default:'INITIATED'"`
	ErrorCode            string         `gorm:"type:varchar(50)"`
	IsRecovered          bool           `gorm:"default:false"`
	RecoveryReason       string         `gorm:"type:varchar(255)"`
	
	// Profit Subledger (D2C Core)
	Platform             string         `gorm:"type:varchar(50);default:'SHOPIFY'"`
	EMICost              float64        `gorm:"default:0"`
	RTOStatus            string         `gorm:"type:varchar(50);default:'NONE'"`
	RefundAmount         float64        `gorm:"default:0"`
	CourierPartner       string         `gorm:"type:varchar(100)"`
	ShippingCost         float64        `gorm:"default:0"`

	RTORiskScore         int            `gorm:"default:0"`
	
	// Level 3 Deep Context Blocks
	FingerprintID        string         `gorm:"type:varchar(255);index"`
	TotalOrdersCount     int            `gorm:"default:0"`
	IsVIP                bool           `gorm:"default:false"`
	LastLocationIP       string         `gorm:"type:varchar(45)"`
	
	Items                []ProductItem  `gorm:"foreignKey:TransactionID"`
	
	CarrierSlug          string         `gorm:"type:varchar(100)"`
	WarehouseID          string         `gorm:"type:varchar(100)"`
	EstimatedDeliveryDays int           `gorm:"default:0"`
	
	TaxAmount            float64        `gorm:"default:0"`
	DiscountCode         string         `gorm:"type:varchar(50)"`
	PlatformFeePercent   float64        `gorm:"default:0"`

	// Phase 29: Customer Health, Marketing, and Financial Context
	RTOPropensityScore float64      `gorm:"default:0"`
	TotalLifetimeValue float64      `gorm:"default:0"`
	IsSerialReturner   bool         `gorm:"default:false"`
	UTMSource          string       `gorm:"type:varchar(100)"`
	UTMCampaign        string       `gorm:"type:varchar(100)"`
	UnreconciledAmount float64      `gorm:"default:0"`
	TaxLiability       float64      `gorm:"default:0"`

	RawPayload           datatypes.JSON
	OrchestrationLog     string         `gorm:"type:text"`
	CreatedAt            time.Time
	UpdatedAt            time.Time
	DeletedAt            gorm.DeletedAt `gorm:"index"`
}

type MerchantWorkflow struct {
	ID         uuid.UUID      `gorm:"type:uuid;primaryKey;default:uuid_generate_v4()"`
	MerchantID string         `gorm:"type:varchar(255);index;not null"`
	Name       string         `gorm:"type:varchar(255);not null"`
	IsActive   bool           `gorm:"default:true"`
	GraphData  datatypes.JSON `gorm:"not null"`
	CreatedAt  time.Time
	UpdatedAt  time.Time
	DeletedAt  gorm.DeletedAt `gorm:"index"`
}

// Phase 37: Active Control Plane APIs
type PaymentOrchestrationRequest struct {
	MerchantID      string                 `json:"merchant_id"`
	Amount          float64                `json:"amount"`
	Currency        string                 `json:"currency"`
	PaymentMethod   string                 `json:"payment_method"`
	CardBIN         string                 `json:"card_bin"`
	CustomerDetails map[string]interface{} `json:"customer_details"`
	Pincode         string                 `json:"pincode"`
}

type OrchestrationResponse struct {
	PrimaryGateway  string `json:"primary_gateway"`
	FallbackGateway string `json:"fallback_gateway"`
	RiskAction      string `json:"risk_action"`
	Reasoning       string `json:"reasoning"`
}

type GatewayHealth struct {
	GatewayName string         `gorm:"type:varchar(50);primaryKey"`
	SuccessRate float64        `gorm:"default:100.0"`
	CreatedAt   time.Time
	UpdatedAt   time.Time
	DeletedAt   gorm.DeletedAt `gorm:"index"`
}

// CalculateNetRealizedRevenue exposes the absolute bottom-line truth for a transaction row by stripping all systemic drags
func (t *Transaction) CalculateNetRealizedRevenue(gatewayFeePercentage float64) float64 {
	// 1. Establish initial transaction threshold
	realized := t.Amount

	// 2. Extract Gateway Margin Drag
	gatewayMDR := t.Amount * gatewayFeePercentage
	realized -= gatewayMDR

	// 3. Extract CC/Subvention Cost if structured into the payment mode
	if t.EMICost > 0 {
		realized -= t.EMICost
	}

	// 4. Extract Shipping Cost
	realized -= t.ShippingCost

	// 5. Account for RTO leakage (If RTO, the revenue inherently zeroes, but we absorb the reverse shipping loss)
	if t.RTOStatus == "REFUNDED" || t.RTOStatus == "INITIATED" {
		realized = 0 - (t.ShippingCost * 2) // Assuming Forward + Reverse loss
	} else if t.RefundAmount > 0 {
		realized -= t.RefundAmount
	}

	return realized
}
