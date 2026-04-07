package database

import (
	"log"
	"os"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"zencor/models"
)

var DB *gorm.DB

func ConnectDB() {
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		dsn = "host=localhost user=postgres password=postgres dbname=zencor port=5432 sslmode=disable TimeZone=UTC"
	}

	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	log.Println("Database connection successfully opened")

	// Auto migrate Universal Schema models
	err = db.AutoMigrate(
		&models.Order{}, 
		&models.Transaction{}, 
		&models.MerchantWorkflow{}, 
		&models.ProductPerformance{}, 
		&models.ZencorEvent{},
		&models.ProductItem{},
		&models.CatalogProduct{},
		&models.PaymentGateway{},
		&models.OrchestrationLog{},
		&models.GatewayHealth{},
	)
	if err != nil {
		log.Fatal("Failed to auto migrate database models:", err)
	}

	DB = db
}
