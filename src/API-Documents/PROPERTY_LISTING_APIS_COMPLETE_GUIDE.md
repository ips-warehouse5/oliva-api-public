# Property Listing APIs - Complete Guide

This document provides a comprehensive guide to all listing-related APIs with **standardized field names** for both OffPlan and Resale properties. All APIs have been updated to use consistent field naming across property types.

## 📋 Table of Contents

1. [Base Listing APIs](#base-listing-apis)
2. [OffPlan Property APIs](#offplan-property-apis)
3. [Resale Property APIs](#resale-property-apis)
4. [Property Card API](#property-card-api)
5. [Field Standardization](#field-standardization)

---

## 🏗️ Base Listing APIs

### 1. Create Listing
**Endpoint:** `POST /api/admin/listings`

Creates a new listing of any type (OffPlan/Resale).

**Headers:**
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer YOUR_JWT_TOKEN"
}
```

**Request Payload:**
```json
{
  "name": "Downtown Views Tower",
  "type": "OFF_PLAN",
  "currency": "USD", 
  "status": "ACTIVE",
  "locales_enabled": ["en", "ar"]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Listing created successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Downtown Views Tower",
    "type": "OFF_PLAN",
    "currency": "USD",
    "status": "ACTIVE",
    "locales_enabled": ["en", "ar"],
    "created_at": "2024-11-11T10:30:00.000Z"
  }
}
```

### 2. Update Listing Media
**Endpoint:** `PUT /api/admin/listings/{id}/media`

**Request Payload:**
```json
{
  "photos": [
    "https://cdn.example.com/property1/photo1.jpg",
    "https://cdn.example.com/property1/photo2.jpg"
  ],
  "video_links": [
    "https://youtube.com/watch?v=example"
  ],
  "floorplans": [
    "https://cdn.example.com/property1/floorplan.pdf"
  ],
  "investment_memo": "https://cdn.example.com/property1/memo.pdf"
}
```

### 3. Update Listing Financials
**Endpoint:** `PUT /api/admin/listings/{id}/financials`

**Request Payload:**
```json
{
  "NOI": 85000.00,
  "net_yield_pct": 7.5,
  "gross_yield_pct": 9.2,
  "IRR_pct": 12.5,
  "ROI_pct": 15.8,
  "DSCR_ratio": 1.35,
  "LTV_pct": 75.0,
  "EMI_monthly": 3500.00,
  "cash_flow": 4200.00,
  "equity_multiple": 2.1,
  "vacancy_rate_pct": 5.0,
  "operating_expense_ratio_pct": 25.0,
  "effective_interest_rate_pct": 4.5,
  "calculation_version": "v2.1"
}
```

### 4. Update Listing Fees
**Endpoint:** `PUT /api/admin/listings/{id}/fees`

**Request Payload:**
```json
{
  "title_fee": 2500.00,
  "valuation_fee": 1500.00,
  "mortgage_fee": 3000.00,
  "brokerage_fee": 15000.00,
  "service_charge": 5000.00,
  "maintenance_fee": 8000.00,
  "sinking_fund": 2000.00,
  "insurance": 3500.00,
  "VAT": 7500.00,
  "corporate_tax": 12000.00,
  "exit_fee": 5000.00,
  "capital_gains_tax": 0.00
}
```

### 5. Update Listing Closing Details
**Endpoint:** `PUT /api/admin/listings/{id}/closing`

**Request Payload:**
```json
{
  "deposit_percent": 20.0,
  "deposit_amount": 200000.00
}
```

### 6. Update Listing SEO
**Endpoint:** `PUT /api/admin/listings/{id}/seo`

**Request Payload:**
```json
{
  "slug": "downtown-views-tower-dubai",
  "meta_title": "Downtown Views Tower - Premium Investment in Dubai",
  "meta_description": "Luxury off-plan property investment opportunity in Downtown Dubai with guaranteed ROI of 8%",
  "canonical_url": "https://oliva.com/properties/downtown-views-tower-dubai",
  "schema_json_ld": {
    "@context": "https://schema.org",
    "@type": "RealEstateProperty",
    "name": "Downtown Views Tower"
  }
}
```

### 7. Override Listing Labels
**Endpoint:** `PUT /api/admin/listings/{id}/labels`

**Request Payload:**
```json
{
  "labels": ["Premium", "High Yield", "Downtown", "Off-Plan"]
}
```

---

## 🏗️ OffPlan Property APIs

### 1. Update OffPlan Project Details
**Endpoint:** `PUT /api/admin/offplan/{id}/project`

**⭐ Updated with Standardized Fields:**

**Request Payload:**
```json
{
  "developer_name": "Emaar Properties",
  "developer_logo": "https://cdn.example.com/emaar-logo.png",
  "project_name": "Downtown Views Tower",
  "description": "A luxury residential tower in the heart of Downtown Dubai offering stunning views of Burj Khalifa and Dubai Fountain.",
  "value_proposition": [
    "Prime Downtown location",
    "Guaranteed 8% ROI for 3 years",
    "Handover Q4 2025",
    "Payment plan available"
  ],
  "geo_point": {
    "lat": 25.1972,
    "lng": 55.2744
  },
  "country": "ae123456-7890-1234-5678-9abcdef01234",
  "city": "dxb12345-6789-0123-4567-89abcdef0123",
  "district": "Downtown Dubai",
  "area_sqm": 120.50,
  "bedrooms": 2,
  "total_rooms": 4,
  "price": 1250000.00,
  "price_currency": "USD",
  "handover_quarter": "Q4 2025",
  "handover_date": "2025-12-31",
  "construction_status": "under_construction"
}
```

### 2. Update OffPlan Timeline
**Endpoint:** `PUT /api/admin/offplan/{id}/timeline`

**Request Payload:**
```json
{
  "announce_date": "2023-06-15",
  "sales_date": "2023-09-01", 
  "delivery_date": "2025-12-31"
}
```

### 3. Update OffPlan Payment Plan
**Endpoint:** `PUT /api/admin/offplan/{id}/payment-plan`

**Request Payload:**
```json
{
  "plans": [
    {
      "plan_option": "Standard Plan",
      "milestones": [
        { "title": "Down Payment" },
        { "title": "Foundation Complete" },
        { "title": "Structure Complete" },
        { "title": "Final Payment on Handover" }
      ],
      "percentages": [20, 30, 30, 20],
      "dates": ["2024-01-01", "2024-06-01", "2024-12-01", "2025-12-31"]
    },
    {
      "plan_option": "Extended Plan",
      "milestones": [
        { "title": "Down Payment" },
        { "title": "6 Monthly Installments" },
        { "title": "Final Payment on Handover" }
      ],
      "percentages": [10, 70, 20],
      "dates": ["2024-01-01", "2024-12-01", "2025-12-31"]
    }
  ]
}
```

### 4. Update OffPlan SEO
**Endpoint:** `PUT /api/admin/offplan/{id}/seo`

**Request Payload:** (Same as base listing SEO)

### 5. Update OffPlan Media
**Endpoint:** `PUT /api/admin/offplan/{id}/media`

**Request Payload:** (Same as base listing media)

### 6. Override OffPlan Labels
**Endpoint:** `PUT /api/admin/offplan/{id}/labels`

**Request Payload:** (Same as base listing labels)

---

## 🏠 Resale Property APIs

### 1. Update Resale Details
**Endpoint:** `PUT /api/admin/resale/{id}/details`

**⭐ Updated with Standardized Fields:**

**Headers:**
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer YOUR_JWT_TOKEN"
}
```

**Request Payload:**
```json
{
  "country": "UAE",
  "city": "Dubai",
  "district": "Business Bay",
  "geo_point": {
    "lat": 25.1900,
    "lng": 55.2633
  },
  "description": "Fully furnished 2-bedroom apartment with stunning canal views in Business Bay. Ready for immediate occupancy.",
  "value_proposition": [
    "Canal view",
    "Fully furnished",
    "Ready to move",
    "High rental demand"
  ],
  "area_sqm": 95.75,
  "bedrooms": 2,
  "total_rooms": 3,
  "price": 850000.00,
  "price_currency": "USD"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Resale details updated",
  "data": null
}
```

### 2. Update Resale SEO
**Endpoint:** `PUT /api/admin/resale/{id}/seo`

**Headers:**
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer YOUR_JWT_TOKEN"
}
```

**Request Payload:**
```json
{
  "slug": "business-bay-canal-view-apartment",
  "meta_title": "Business Bay Canal View - Luxury Resale Apartment Dubai",
  "meta_description": "Stunning 2-bedroom apartment with canal views in Business Bay, Dubai. Fully furnished and ready for immediate occupancy.",
  "canonical_url": "https://oliva.com/properties/business-bay-canal-view-apartment",
  "schema_json_ld": {
    "@context": "https://schema.org",
    "@type": "Apartment",
    "name": "Business Bay Canal View"
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "SEO updated",
  "data": null
}
```

### 3. Update Resale Media
**Endpoint:** `PUT /api/admin/resale/{id}/media`

**Headers:**
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer YOUR_JWT_TOKEN"
}
```

**Request Payload:**
```json
{
  "photos": [
    "https://cdn.example.com/resale1/living-room.jpg",
    "https://cdn.example.com/resale1/bedroom.jpg",
    "https://cdn.example.com/resale1/kitchen.jpg",
    "https://cdn.example.com/resale1/balcony-view.jpg"
  ],
  "video_links": [
    "https://youtube.com/watch?v=resale-tour"
  ],
  "floorplans": [
    "https://cdn.example.com/resale1/floorplan.pdf"
  ],
  "investment_memo": "https://cdn.example.com/resale1/investment-analysis.pdf"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Media updated",
  "data": null
}
```

### 4. Override Resale Labels
**Endpoint:** `PUT /api/admin/resale/{id}/labels`

**Headers:**
```json
{
  "Content-Type": "application/json",
  "Authorization": "Bearer YOUR_JWT_TOKEN"
}
```

**Request Payload:**
```json
{
  "labels": ["Canal View", "Furnished", "Ready", "High Yield", "Business Bay"]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Labels overridden",
  "data": null
}
```

---

## 🎯 Property Card API

### Get Property Card Data
**Endpoint:** `GET /api/listings/{id}/card`

Returns unified property card data with standardized fields for both OffPlan and Resale.

**Response for OffPlan:**
```json
{
  "success": true,
  "message": "Property card data fetched",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Downtown Views Tower",
    "type": "OFF_PLAN",
    "currency": "USD",
    "status": "ACTIVE",
    "property_details": {
      "type": "OFF_PLAN",
      "country": "UAE",
      "city": "Dubai",
      "district": "Downtown Dubai",
      "area_sqm": 120.50,
      "bedrooms": 2,
      "total_rooms": 4,
      "price": 1250000.00,
      "price_currency": "USD",
      "geo_point": {
        "lat": 25.1972,
        "lng": 55.2744
      },
      "developer_name": "Emaar Properties",
      "project_name": "Downtown Views Tower",
      "handover_quarter": "Q4 2025",
      "handover_date": "2025-12-31T00:00:00.000Z",
      "construction_status": "under_construction"
    },
    "financials": {
      "NOI": 85000.00,
      "net_yield_pct": 7.5,
      "gross_yield_pct": 9.2,
      "ROI_pct": 15.8,
      "cash_flow": 4200.00
    },
    "media": {
      "photos": [
        "https://cdn.example.com/property1/photo1.jpg",
        "https://cdn.example.com/property1/photo2.jpg"
      ],
      "video_links": [
        "https://youtube.com/watch?v=example"
      ],
      "hero_image": "https://cdn.example.com/property1/photo1.jpg",
      "total_images": 2
    }
  }
}
```

**Response for Resale:**
```json
{
  "success": true,
  "message": "Property card data fetched",
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "name": "Business Bay Canal View",
    "type": "RESALE",
    "currency": "USD",
    "status": "ACTIVE",
    "property_details": {
      "type": "RESALE",
      "country": "UAE",
      "city": "Dubai",
      "district": "Business Bay",
      "area_sqm": 95.75,
      "bedrooms": 2,
      "total_rooms": 3,
      "price": 850000.00,
      "price_currency": "USD",
      "geo_point": {
        "lat": 25.1900,
        "lng": 55.2633
      }
    },
    "financials": {
      "NOI": 68000.00,
      "net_yield_pct": 8.0,
      "gross_yield_pct": 10.1,
      "ROI_pct": 12.5,
      "cash_flow": 3800.00
    },
    "media": {
      "photos": [
        "https://cdn.example.com/property2/photo1.jpg"
      ],
      "video_links": [],
      "hero_image": "https://cdn.example.com/property2/photo1.jpg",
      "total_images": 1
    }
  }
}
```

---

## 📊 Field Standardization

### ✅ Standardized Fields (Both OffPlan & Resale):

| **Standard Field** | **Type** | **Description** |
|-------------------|----------|-----------------|
| `area_sqm` | number | Property area in square meters |
| `bedrooms` | number | Number of bedrooms |
| `total_rooms` | number | Total number of rooms |
| `price` | number | Property price |
| `price_currency` | string | Price currency (3-letter code) |
| `country` | string | Country name |
| `city` | string | City name |
| `district` | string | District/area name |

### ❌ Old Fields (Deprecated):

| **Old Field (OffPlan)** | **Old Field (Resale)** | **New Standard Field** |
|------------------------|------------------------|------------------------|
| `representative_area_sqm` | `built_up_area` | `area_sqm` |
| `representative_bedrooms` | `beds` | `bedrooms` |
| `starting_price` | `property_price` | `price` |

---

## 🧪 Testing Examples

### Complete OffPlan Property Setup:

```bash
# 1. Create listing
curl -X POST "http://localhost:8080/api/admin/listings" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "Downtown Views Tower",
    "type": "OFF_PLAN",
    "currency": "USD",
    "status": "ACTIVE",
    "locales_enabled": ["en", "ar"]
  }'

# 2. Update project details
curl -X PUT "http://localhost:8080/api/admin/offplan/{listing_id}/project" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "developer_name": "Emaar Properties",
    "project_name": "Downtown Views Tower",
    "country": "UAE",
    "city": "Dubai",
    "district": "Downtown Dubai",
    "area_sqm": 120.50,
    "bedrooms": 2,
    "total_rooms": 4,
    "price": 1250000.00,
    "price_currency": "USD",
    "handover_quarter": "Q4 2025",
    "construction_status": "under_construction"
  }'

# 3. Update financials
curl -X PUT "http://localhost:8080/api/admin/listings/{listing_id}/financials" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "NOI": 85000.00,
    "net_yield_pct": 7.5,
    "gross_yield_pct": 9.2,
    "ROI_pct": 15.8,
    "cash_flow": 4200.00
  }'

# 4. Test property card
curl -X GET "http://localhost:8080/api/listings/{listing_id}/card"
```

### Complete Resale Property Setup:

```bash
# 1. Create listing
curl -X POST "http://localhost:8080/api/admin/listings" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "Business Bay Canal View",
    "type": "RESALE",
    "currency": "USD",
    "status": "ACTIVE",
    "locales_enabled": ["en", "ar"]
  }'

# 2. Update resale details
curl -X PUT "http://localhost:8080/api/admin/resale/{listing_id}/details" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "country": "UAE",
    "city": "Dubai",
    "district": "Business Bay",
    "area_sqm": 95.75,
    "bedrooms": 2,
    "total_rooms": 3,
    "price": 850000.00,
    "price_currency": "USD"
  }'

# 3. Update financials
curl -X PUT "http://localhost:8080/api/admin/listings/{listing_id}/financials" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "NOI": 68000.00,
    "net_yield_pct": 8.0,
    "gross_yield_pct": 10.1,
    "ROI_pct": 12.5,
    "cash_flow": 3800.00
  }'

# 4. Test property card
curl -X GET "http://localhost:8080/api/listings/{listing_id}/card"
```

---

## 🎯 Key Benefits of Standardization:

1. **Consistent API Responses**: Both OffPlan and Resale return same field structure
2. **Frontend Simplification**: Single component can handle both property types
3. **Data Integrity**: Uniform validation across all property types
4. **Future-Proof**: Easy to add new property types with same structure

---

**Last Updated:** November 11, 2024  
**API Version:** v1.0  
**Field Standardization:** Complete ✅
