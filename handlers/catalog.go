package handlers

import (
	"net/http"
	"zencor/database"
	"zencor/models"

	"github.com/gin-gonic/gin"
)

// UpsertCatalogProduct ingests products enforcing Zencor's Universal Source of Truth mapping
func UpsertCatalogProduct(c *gin.Context) {
	var product models.CatalogProduct
	if err := c.ShouldBindJSON(&product); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid Catalog mapping payload"})
		return
	}

	// GORM Save handles Upsert logically if primary key exists
	if err := database.DB.Save(&product).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to catalog product globally"})
		return
	}
	c.JSON(http.StatusCreated, product)
}

// GetCatalogProducts serves inventory lists enriched with live intelligence variables
func GetCatalogProducts(c *gin.Context) {
	var products []models.CatalogProduct
	if err := database.DB.Find(&products).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to query catalog structures"})
		return
	}
	c.JSON(http.StatusOK, products)
}
