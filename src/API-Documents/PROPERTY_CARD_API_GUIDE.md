# Property Card API Implementation Guide

## Overview

This guide provides step-by-step instructions for implementing property card functionality using existing APIs. Property cards display essential information like country code, area, rooms, pricing, completion dates, and financial metrics for both off-plan and resale properties.

## Property Card Field Mapping

Based on the property card image showing: **AE**, **224 sqft**, **3 rooms**, **Off-Plan → Q4 2024**, **$1,000,000**, **$15,000/sqft**, **$240,000**, **4%**

| Display Field | Model | Field Name | Example Value | Notes |
|---------------|-------|------------|---------------|-------|
| **AE** (Country) | `ResaleListingDetails` | `country` | `"United Arab Emirates"` | Converted to country code |
| **224 sqft** (Area) | `OffPlanProjectDetails` | `representative_area_sqm` | `20.8` | Converted from sqm to sqft |
| **3 rooms** (Rooms) | `OffPlanProjectDetails` | `representative_bedrooms` | `3` | Displayed as "X rooms" |
| **Off-Plan → Q4 2024** | `OffPlanProjectDetails` | `handover_quarter` | `"Q4 2024"` | Combined with listing type |
| **$1,000,000** (Price) | `OffPlanProjectDetails` | `starting_price` + `price_currency` | `3672000` + `"AED"` | Converted to USD |
| **$15,000/sqft** | Calculated | `starting_price ÷ area_sqft` | Derived | Price per square foot |
| **$240,000** (Annual Income) | `ListingFinancials` | `NOI` | `240000` | Net Operating Income |
| **4%** (Yield) | `ListingFinancials` | `net_yield_pct` | `4.0` | Net yield percentage |

---

## Step-by-Step API Implementation

### Step 1: Create a New Listing

**Endpoint**: `POST /admin/listings`

**Example Request**:
```json
{
  "name": "Marina Heights Tower",
  "type": "OFF_PLAN",
  "currency": "USD", 
  "status": "draft",
  "locales_enabled": ["en", "ar"]
}
```

**Example Response**:
```json
{
  "success": true,
  "message": "Listing created successfully",
  "data": {
    "listing": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "Marina Heights Tower",
      "type": "OFF_PLAN",
      "currency": "USD",
      "status": "draft",
      "locales_enabled": ["en", "ar"],
      "created_at": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

### Step 2: Update Off-Plan Project Details

**Endpoint**: `PUT /admin/offplan/{id}/project`

**Example Request**:
```json
{
  "developer_name": "Emaar Properties",
  "project_name": "Marina Heights",
  "description": "Luxury waterfront development",
  "representative_area_sqm": 20.8,
  "representative_bedrooms": 3,
  "starting_price": 3672000,
  "price_currency": "AED",
  "handover_quarter": "Q4 2024",
  "handover_date": "2024-12-31",
  "construction_status": "under_construction"
}
```

**Example Response**:
```json
{
  "success": true,
  "message": "Off-plan project details updated successfully",
  "data": {
    "project": {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "listing_id": "550e8400-e29b-41d4-a716-446655440000",
      "developer_name": "Emaar Properties",
      "project_name": "Marina Heights",
      "representative_area_sqm": 20.8,
      "representative_bedrooms": 3,
      "starting_price": 3672000,
      "price_currency": "AED",
      "handover_quarter": "Q4 2024",
      "construction_status": "under_construction"
    }
  }
}
```

### Step 3: Update Listing Financial Information

**Endpoint**: `PUT /admin/listings/{id}/financials`

**Example Request**:
```json
{
  "NOI": 240000,
  "net_yield_pct": 4.0,
  "gross_yield_pct": 5.2,
  "ROI_pct": 8.5,
  "cash_flow": 20000,
  "calculation_version": "v1.0"
}
```

**Example Response**:
```json
{
  "success": true,
  "message": "Financial information updated successfully",
  "data": {
    "financials": {
      "listing_id": "550e8400-e29b-41d4-a716-446655440000",
      "NOI": 240000,
      "net_yield_pct": 4.0,
      "gross_yield_pct": 5.2,
      "ROI_pct": 8.5,
      "cash_flow": 20000,
      "updated_at": "2024-01-15T10:45:00.000Z"
    }
  }
}
```

### Step 4: Upload Listing Media

**Endpoint**: `PUT /admin/listings/{id}/media`

**Example Request**:
```json
{
  "photos": [
    "https://cdn.example.com/listings/property1/image1.jpg",
    "https://cdn.example.com/listings/property1/image2.jpg"
  ],
  "video_links": [
    "https://youtube.com/watch?v=example"
  ],
  "floorplans": [
    "https://cdn.example.com/listings/property1/floorplan.pdf"
  ]
}
```

**Example Response**:
```json
{
  "success": true,
  "message": "Media updated successfully",
  "data": {
    "media": {
      "listing_id": "550e8400-e29b-41d4-a716-446655440000",
      "photos": ["..."],
      "video_links": ["..."],
      "floorplans": ["..."]
    }
  }
}
```

### Step 5: Create a Resale Listing

**Endpoint**: `POST /admin/listings`

**Example Request**:
```json
{
  "name": "Spacious 3BR Apartment in JBR",
  "type": "RESALE",
  "currency": "USD",
  "status": "draft",
  "locales_enabled": ["en", "ar"]
}
```

**Example Response**:
```json
{
  "success": true,
  "message": "Listing created successfully",
  "data": {
    "listing": {
      "id": "770e8400-e29b-41d4-a716-446655440002",
      "name": "Spacious 3BR Apartment in JBR",
      "type": "RESALE",
      "currency": "USD",
      "status": "draft"
    }
  }
}
```

### Step 6: Update Resale Property Details

**Endpoint**: `PUT /admin/resale/{id}/details`

**Example Request**:
```json
{
  "country": "United Arab Emirates",
  "city": "Dubai",
  "district": "Jumeirah Beach Residence",
  "built_up_area": 130.5,
  "beds": 3,
  "total_rooms": 5,
  "property_price": 2500000,
  "price_currency": "AED",
  "geo_point": {
    "lat": 25.0759,
    "lng": 55.1395
  }
}
```

**Example Response**:
```json
{
  "success": true,
  "message": "Resale details updated successfully",
  "data": {
    "details": {
      "id": "880e8400-e29b-41d4-a716-446655440003",
      "listing_id": "770e8400-e29b-41d4-a716-446655440002",
      "country": "United Arab Emirates",
      "built_up_area": 130.5,
      "beds": 3,
      "total_rooms": 5,
      "property_price": 2500000,
      "price_currency": "AED"
    }
  }
}
```

### Step 7: Add Resale Financial Information

**Endpoint**: `PUT /admin/listings/{id}/financials`

**Example Request**:
```json
{
  "NOI": 150000,
  "net_yield_pct": 6.0,
  "gross_yield_pct": 7.5,
  "ROI_pct": 12.3,
  "cash_flow": 12500
}
```

**Example Response**:
```json
{
  "success": true,
  "message": "Financial information updated successfully",
  "data": {
    "financials": {
      "listing_id": "770e8400-e29b-41d4-a716-446655440002",
      "NOI": 150000,
      "net_yield_pct": 6.0,
      "ROI_pct": 12.3
    }
  }
}
```

---

## Property Card Data Retrieval

### Get Off-Plan Property Data

**Endpoint**: `GET /listings/{id}`

**Example Response**:
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Marina Heights Tower",
    "type": "OFF_PLAN",
    "currency": "USD",
    "offplanProject": {
      "representative_area_sqm": 20.8,
      "representative_bedrooms": 3,
      "starting_price": 3672000,
      "price_currency": "AED",
      "handover_quarter": "Q4 2024",
      "construction_status": "under_construction"
    },
    "financials": {
      "NOI": 240000,
      "net_yield_pct": 4.0
    }
  },
  "formatted_card": {
    "country_code": "AE",
    "area_display": "224 sqft",
    "rooms_display": "3 rooms",
    "completion_display": "Off-Plan → Q4 2024",
    "price_display": "$1,000,000",
    "price_per_sqft": "$15,000/sqft",
    "annual_income": "$240,000",
    "yield_display": "4%"
  }
}
```

### Get Resale Property Data

**Endpoint**: `GET /listings/{id}`

**Example Response**:
```json
{
  "success": true,
  "data": {
    "id": "770e8400-e29b-41d4-a716-446655440002", 
    "name": "Spacious 3BR Apartment in JBR",
    "type": "RESALE",
    "currency": "USD",
    "resaleDetails": {
      "country": "United Arab Emirates",
      "built_up_area": 130.5,
      "beds": 3,
      "total_rooms": 5,
      "property_price": 2500000,
      "price_currency": "AED"
    },
    "financials": {
      "NOI": 150000,
      "net_yield_pct": 6.0
    }
  },
  "formatted_card": {
    "country_code": "AE",
    "area_display": "1,405 sqft",
    "rooms_display": "5 rooms", 
    "completion_display": "Ready to Move",
    "price_display": "$680,272",
    "price_per_sqft": "$484/sqft",
    "annual_income": "$150,000",
    "yield_display": "6%"
  }
}
```

---

## API Validation Rules

### Off-Plan Project Details Schema
- `representative_area_sqm`: Must be positive number
- `representative_bedrooms`: Must be integer ≥ 0
- `starting_price`: Must be positive number
- `price_currency`: Must be 3-letter uppercase code (AED, USD, etc.)
- `handover_quarter`: Must match pattern "Q[1-4] YYYY" 
- `construction_status`: Must be one of: "planning", "under_construction", "completed", "delayed"

### Resale Details Schema  
- `built_up_area`: Must be ≥ 0
- `beds`: Must be ≥ 0
- `total_rooms`: Must be integer ≥ 1
- `property_price`: Must be positive number
- `price_currency`: Must be 3-letter uppercase code

### Listing Financials Schema
- `NOI`: Net Operating Income (can be negative)
- `net_yield_pct`: Must be ≥ 0
- `gross_yield_pct`: Must be ≥ 0
- `ROI_pct`: Return on Investment (can be negative)
- All percentage fields are stored as decimals (4.0 = 4%)

---

## Error Handling

### Common Error Responses

**Invalid Listing ID**:
```json
{
  "success": false,
  "message": "Listing not found",
  "error": "NOT_FOUND",
  "statusCode": 404
}
```

**Validation Error**:
```json
{
  "success": false,
  "message": "Validation failed",
  "error": "VALIDATION_ERROR", 
  "details": {
    "starting_price": "Starting price must be positive",
    "handover_quarter": "Must match format Q[1-4] YYYY"
  },
  "statusCode": 400
}
```

**Missing Resource**:
```json
{
  "success": false,
  "message": "Off-plan project not found for this listing",
  "error": "RESOURCE_NOT_FOUND",
  "statusCode": 404
}
```

---

## Property Card Display Logic

### Field Mapping Summary

| Property Card Field | Off-Plan Source | Resale Source |
|-------------------|----------------|---------------|
| Country Code | `resaleDetails.country` → code | `resaleDetails.country` → code |
| Area | `representative_area_sqm` → sqft | `built_up_area` → sqft |
| Rooms | `representative_bedrooms` + " rooms" | `total_rooms` + " rooms" |
| Status | "Off-Plan → " + `handover_quarter` | "Ready to Move" |
| Price | `starting_price` → USD | `property_price` → USD |
| Price/sqft | `starting_price ÷ area_sqft` | `property_price ÷ area_sqft` |
| Annual Income | `financials.NOI` | `financials.NOI` |
| Yield | `financials.net_yield_pct` + "%" | `financials.net_yield_pct` + "%" |

### Conversion Functions
- **Area**: `sqm * 10.764 = sqft`
- **Currency**: Use exchange rate API for AED→USD conversion
- **Country Code**: Map full country names to ISO codes
- **Status**: Off-plan shows timeline, resale shows "Ready to Move"

---

## Testing Checklist

### Off-Plan Property Card
- [ ] Create listing with type "OFF_PLAN"
- [ ] Update project details with all property card fields
- [ ] Add financial metrics (NOI, yield)
- [ ] Verify area conversion (20.8 sqm = 224 sqft)
- [ ] Test handover quarter format "Q4 2024"
- [ ] Test currency conversion AED→USD

### Resale Property Card  
- [ ] Create listing with type "RESALE"
- [ ] Update details with area, rooms, price
- [ ] Add financial information
- [ ] Verify "Ready to Move" status display
- [ ] Test total rooms vs beds difference
- [ ] Test price per sqft calculation

### Error Cases
- [ ] Invalid UUID format in params
- [ ] Missing required fields
- [ ] Invalid currency codes
- [ ] Negative prices or areas
- [ ] Invalid handover quarter format
- [ ] Non-existent listing IDs

This guide reflects the actual API structure with proper UUID IDs, correct field names, and realistic validation rules.