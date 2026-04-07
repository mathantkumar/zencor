package handlers

import (
	"io"
	"net/http"
	"zencor/database"
	"zencor/models"

	"github.com/gin-gonic/gin"
	"gorm.io/datatypes"
)

// SaveWorkflow accepts a React Flow JSON payload and saves it as an active MerchantWorkflow
func SaveWorkflow(c *gin.Context) {
	rawBody, err := io.ReadAll(c.Request.Body)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Failed to read request body"})
		return
	}

	// Deactivate any existing workflows for safety so only the new one acts as the live control plane
	database.DB.Model(&models.MerchantWorkflow{}).Where("merchant_id = ?", "brand_demo_123").Update("is_active", false)

	workflow := models.MerchantWorkflow{
		MerchantID: "brand_demo_123",
		Name:       "Visual Orchestration DAG",
		IsActive:   true,
		GraphData:  datatypes.JSON(rawBody),
	}

	if err := database.DB.Create(&workflow).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save workflow DAG"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"message": "Workflow saved successfully", "id": workflow.ID})
}

// GetWorkflows returns all saved workflows for the dashboard
func GetWorkflows(c *gin.Context) {
	var workflows []models.MerchantWorkflow
	if err := database.DB.Where("merchant_id = ?", "brand_demo_123").Find(&workflows).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch workflows"})
		return
	}
	c.JSON(http.StatusOK, workflows)
}
