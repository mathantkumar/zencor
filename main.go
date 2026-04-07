package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
	"zencor/database"
	"zencor/handlers"

	"github.com/gin-gonic/gin"
)

func main() {
	// Initialize database connection
	database.ConnectDB()

	// Initialize Gin router
	// gin.Default() automatically attaches Logger and Recovery middleware
	r := gin.Default()

	// Existing CORS middleware / generic CORS
	r.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, GET, OPTIONS, PUT, DELETE, UPDATE")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})

	// Health check endpoint
	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status": "OK",
		})
	})

	// Mock webhooks endpoints
	r.POST("/mock/stripe", handlers.MockStripeWebhook)
	r.POST("/mock/razorpay", handlers.MockRazorpayWebhook)

	// Ingest endpoint 
	r.POST("/webhook/ingest/:gateway", handlers.IngestWebhook)

	// React Flow Orchestration Workflow API
	r.POST("/api/workflows", handlers.SaveWorkflow)
	r.GET("/api/workflows", handlers.GetWorkflows)

	// Financial Output APIs
	r.POST("/api/connections", handlers.SaveGateway)
	r.POST("/api/connections/test", handlers.TestGatewayConnection)
	r.GET("/api/transactions", handlers.GetTransactions)
	r.GET("/api/analytics/summary", handlers.GetFinancialSummary)
	r.GET("/api/v1/analytics/payment-funnel", handlers.GetPaymentFunnel)
	r.GET("/api/v1/analytics/recovery-impact", handlers.GetRecoveryImpact)
	
	// Headless Zencor System Operations
	r.POST("/v1/event", handlers.ProcessEvent)
	r.POST("/v1/connections/verify", handlers.VerifyConnection)
	r.GET("/api/stream", handlers.StreamEvents)
	r.POST("/v1/catalog", handlers.UpsertCatalogProduct)
	r.GET("/v1/catalog", handlers.GetCatalogProducts)

	srv := &http.Server{
		Addr:    ":8080",
		Handler: r,
	}

	// Initializing the server in a goroutine so that
	// it won't block the graceful shutdown handling below
	go func() {
		log.Println("Server is running on port 8080")
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("listen: %s\n", err)
		}
	}()

	// Wait for interrupt signal to gracefully shutdown the server with
	// a timeout of 5 seconds.
	quit := make(chan os.Signal, 1)
	// kill (no param) default send syscall.SIGTERM
	// kill -2 is syscall.SIGINT
	// kill -9 is syscall.SIGKILL but can't be caught, so don't need add it
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	log.Println("Shutting down server...")

	// The context is used to inform the server it has 5 seconds to finish
	// the request it is currently handling
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := srv.Shutdown(ctx); err != nil {
		log.Fatal("Server forced to shutdown:", err)
	}

	log.Println("Server exiting")
}
