# Complete Listing API Documentation

## Overview

This document provides comprehensive information about all listing-related APIs in the Oliva platform, including both public (user-facing) and admin endpoints. The APIs are organized by functionality and show exactly what data each endpoint returns.

---

## 🏠 **Core Listing APIs (Public)**

### **1. Get Listing Details**
**Endpoint**: `GET /listings/{id}`  
**Purpose**: Core listing information  
**Data Returned**:
```json
{
  "success": true,
  "message": "Listing fetched",
  "data": {
    "id": "uuid",
    "name": "Property Name",
    "status": "draft|published|archived",
    "type": "RESALE|OFF_PLAN",
    "currency": "USD|AED|EUR",
    "locales_enabled": ["en", "ar"],
    "created_at": "ISO date",
    "updated_at": "ISO date"
  }
}
```

### **2. Get Listing Media**
**Endpoint**: `GET /listings/{id}/media`  
**Purpose**: Visual content (photos, videos, documents)  
**Data Returned**:
```json
{
  "success": true,
  "message": "Listing media fetched",
  "data": {
    "photos": ["url1.jpg", "url2.jpg"],
    "video_links": ["youtube.com/watch?v=..."],
    "floorplans": ["floorplan.pdf"],
    "investment_memo": "memo.pdf"
  }
}
```

### **3. Get Listing Financials**
**Endpoint**: `GET /listings/{id}/financials`  
**Purpose**: Investment KPIs and financial metrics  
**Data Returned**:
```json
{
  "success": true,
  "message": "Financials fetched",
  "data": {
    "listing_id": "uuid",
    "gross_yield_pct": 5.5,
    "net_yield_pct": 4.8,
    "NOI": 240000,
    "IRR_pct": 12.5,
    "ROI_pct": 8.5,
    "DSCR_ratio": 1.25,
    "LTV_pct": 75.0,
    "EMI_monthly": 15000,
    "cash_flow": 20000,
    "equity_multiple": 2.1,
    "vacancy_rate_pct": 5.0,
    "operating_expense_ratio_pct": 25.0,
    "effective_interest_rate_pct": 4.5,
    "calculation_version": "v1",
    "calculated_at": "ISO date"
  }
}
```

### **4. Get Listing Fees**
**Endpoint**: `GET /listings/{id}/fees`  
**Purpose**: Cost breakdown and fee structure  
**Data Returned**:
```json
{
  "success": true,
  "message": "Fees fetched",
  "data": {
    "title_fee": 5000,
    "valuation_fee": 3000,
    "mortgage_fee": 8000,
    "brokerage_fee": 25000,
    "service_charge": 12000,
    "maintenance_fee": 8000,
    "sinking_fund": 2000,
    "insurance": 1500,
    "VAT": 3500,
    "corporate_tax": 2500,
    "exit_fee": 1000,
    "capital_gains_tax": 15000
  }
}
```

### **5. Get Closing Details**
**Endpoint**: `GET /listings/{id}/closing`  
**Purpose**: Deposit and closing information  
**Data Returned**:
```json
{
  "success": true,
  "message": "Closing details fetched",
  "data": {
    "deposit_percent": 20,
    "deposit_amount": 250000
  }
}
```

### **6. Get SEO Metadata**
**Endpoint**: `GET /listings/{id}/seo`  
**Purpose**: SEO and metadata information  
**Data Returned**:
```json
{
  "success": true,
  "message": "SEO metadata fetched",
  "data": {
    "slug": "marina-heights-tower-dubai",
    "meta_title": "Marina Heights Tower - Luxury Apartment",
    "meta_description": "Premium waterfront living...",
    "canonical_url": "https://oliva.ae/listings/marina-heights",
    "schema_json_ld": { "@context": "schema.org", ... }
  }
}
```

### **7. Get Performance Labels**
**Endpoint**: `GET /listings/{id}/labels`  
**Purpose**: KPI-derived performance tags  
**Data Returned**:
```json
{
  "success": true,
  "message": "Labels computed",
  "data": ["Excellent", "Low LTV", "High Yield"]
}
```

---

## 🏢 **Off-Plan Specific APIs (Public)**

### **1. Get Project Details**
**Endpoint**: `GET /offplan-listings/{id}/project`  
**Purpose**: Developer and project information  
**Data Returned**:
```json
{
  "success": true,
  "data": {
    "developer_name": "Emaar Properties",
    "developer_logo": "logo.png",
    "project_name": "Marina Heights",
    "geo_point": {
      "lat": 25.0657,
      "lng": 55.1713
    }
  }
}
```

### **2. Get Project Timeline**
**Endpoint**: `GET /offplan-listings/{id}/timeline`  
**Purpose**: Project milestones and dates  
**Data Returned**:
```json
{
  "success": true,
  "data": {
    "announce_date": "2024-01-15",
    "sales_date": "2024-02-01",
    "delivery_date": "2024-12-31"
  }
}
```

### **3. Get Available Units**
**Endpoint**: `GET /offplan-listings/{id}/units`  
**Purpose**: Individual unit specifications  
**Data Returned**:
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "unit_code": "A-101",
      "name": "One Bedroom Apartment",
      "unit_type": "apartment",
      "subtype": "1BR",
      "floor": "1st Floor",
      "net_area_sqm": 65.5,
      "gross_area_sqm": 75.0,
      "price": 850000,
      "currency": "AED",
      "availability_status": "available",
      "bedrooms": 1,
      "bathrooms": 1,
      "layout": "open_plan",
      "features": ["balcony", "city_view"],
      "images": ["unit1.jpg"],
      "floorplan_url": "floorplan.pdf",
      "brochure_url": "brochure.pdf"
    }
  ]
}
```

### **4. Get Payment Plans**
**Endpoint**: `GET /offplan-listings/{id}/payment-plans`  
**Purpose**: Available payment schedules  
**Data Returned**:
```json
{
  "success": true,
  "data": [
    {
      "plan_option": "Standard Plan",
      "milestones": ["Booking", "Foundation", "Completion"],
      "percentages": [20, 50, 30],
      "dates": ["2024-02-01", "2024-06-01", "2024-12-31"]
    }
  ]
}
```

### **5. Get Project Description**
**Endpoint**: `GET /offplan-listings/{id}/description`  
**Purpose**: Marketing description and value propositions  
**Data Returned**:
```json
{
  "success": true,
  "data": {
    "description": "Luxury waterfront development...",
    "value_proposition": [
      "Prime location",
      "Premium amenities",
      "High ROI potential"
    ]
  }
}
```

---

## 🏠 **Resale Specific APIs (Public)**

### **1. Get Property Address**
**Endpoint**: `GET /resale-listings/{id}/address`  
**Purpose**: Location and geographic information  
**Data Returned**:
```json
{
  "success": true,
  "data": {
    "country": "United Arab Emirates",
    "city": "Dubai",
    "district": "Marina",
    "geo_point": {
      "lat": 25.0759,
      "lng": 55.1395
    }
  }
}
```

### **2. Get Property Specifications**
**Endpoint**: `GET /resale-listings/{id}/specs`  
**Purpose**: Property specifications and features  
**Data Returned**:
```json
{
  "success": true,
  "data": {
    "built_up_area": 140.5,
    "beds": 3,
    "total_rooms": 5,
    "property_price": 2500000,
    "price_currency": "AED"
  }
}
```

### **3. Get Property Description**
**Endpoint**: `GET /resale-listings/{id}/description`  
**Purpose**: Marketing description and features  
**Data Returned**:
```json
{
  "success": true,
  "data": {
    "description": "Spacious 3BR apartment with sea view...",
    "value_proposition": [
      "Sea view",
      "Ready to move",
      "Premium location"
    ]
  }
}
```

---

## ⚙️ **Calculator APIs (Public)**

### **1. Get Calculator Template**
**Endpoint**: `GET /listings/{id}/calculator`  
**Purpose**: Latest calculator session or default template  
**Data Returned**:
```json
{
  "success": true,
  "message": "Calculator data fetched",
  "data": {
    "input_json": {
      "listing_id": "uuid",
      "currency": "USD",
      "purchase_price": 1000000,
      "down_payment": 200000
    },
    "output_json": {
      "monthly_payment": 4200,
      "total_cost": 1250000
    }
  }
}
```

### **2. Create Calculator Session**
**Endpoint**: `POST /listings/{id}/calculator`  
**Purpose**: Create ad-hoc calculation session  
**Request Body**:
```json
{
  "input_json": {
    "purchase_price": 1000000,
    "down_payment": 200000,
    "loan_term": 25
  }
}
```
**Data Returned**:
```json
{
  "success": true,
  "message": "Calculator session created",
  "data": {
    "id": "session-uuid",
    "listing_id": "uuid",
    "input_json": { ... },
    "output_json": { ... }
  }
}
```

### **3. Commit Calculator Session**
**Endpoint**: `POST /listings/{id}/calculator/{sessionId}/commit`  
**Purpose**: Save calculation results to financials  
**Data Returned**:
```json
{
  "success": true,
  "message": "Financials committed",
  "data": {
    "listing_id": "uuid",
    "gross_yield_pct": 5.5,
    "net_yield_pct": 4.8,
    "calculation_version": "v1"
  }
}
```

### **4. Preview Calculator**
**Endpoint**: `POST /listings/{id}/calculator/preview`  
**Purpose**: Run calculation without saving  
**Request Body**:
```json
{
  "input_json": {
    "purchase_price": 1000000,
    "down_payment": 200000
  }
}
```
**Data Returned**:
```json
{
  "success": true,
  "message": "Preview calculation",
  "data": {
    "gross_yield_pct": 5.5,
    "net_yield_pct": 4.8,
    "calculation_version": "v1-preview"
  }
}
```

---

## 🔧 **Admin Listing APIs**

### **1. Create Listing**
**Endpoint**: `POST /admin/listings`  
**Purpose**: Create new property listing  
**Request Body**:
```json
{
  "name": "Marina Heights Tower",
  "type": "OFF_PLAN",
  "currency": "USD",
  "status": "draft",
  "locales_enabled": ["en", "ar"]
}
```
**Data Returned**:
```json
{
  "success": true,
  "message": "Listing created successfully",
  "data": {
    "listing": {
      "id": "uuid",
      "name": "Marina Heights Tower",
      "type": "OFF_PLAN",
      "currency": "USD",
      "status": "draft"
    }
  }
}
```

### **2. Update Listing Media**
**Endpoint**: `PUT /admin/listings/{id}/media`  
**Purpose**: Upload/update property visuals  
**Request Body**:
```json
{
  "photos": ["url1.jpg", "url2.jpg"],
  "video_links": ["youtube.com/..."],
  "floorplans": ["plan.pdf"],
  "investment_memo": "memo.pdf"
}
```

### **3. Update Listing Fees**
**Endpoint**: `PUT /admin/listings/{id}/fees`  
**Purpose**: Set cost breakdown  
**Request Body**:
```json
{
  "title_fee": 5000,
  "valuation_fee": 3000,
  "brokerage_fee": 25000,
  "service_charge": 12000
}
```

### **4. Update Financial Information**
**Endpoint**: `PUT /admin/listings/{id}/financials`  
**Purpose**: Set investment KPIs  
**Request Body**:
```json
{
  "NOI": 240000,
  "net_yield_pct": 4.8,
  "gross_yield_pct": 5.5,
  "ROI_pct": 8.5,
  "cash_flow": 20000
}
```

### **5. Update Closing Details**
**Endpoint**: `PUT /admin/listings/{id}/closing`  
**Purpose**: Set deposit requirements  
**Request Body**:
```json
{
  "deposit_percent": 20,
  "deposit_amount": 250000
}
```

### **6. Update SEO Metadata**
**Endpoint**: `PUT /admin/listings/{id}/seo`  
**Purpose**: Set SEO information  
**Request Body**:
```json
{
  "slug": "marina-heights-tower",
  "meta_title": "Marina Heights Tower",
  "meta_description": "Luxury apartment...",
  "canonical_url": "https://oliva.ae/listings/...",
  "schema_json_ld": { ... }
}
```

### **7. Override Performance Labels**
**Endpoint**: `PUT /admin/listings/{id}/labels`  
**Purpose**: Manually set performance tags  
**Request Body**:
```json
{
  "labels": ["Premium", "High Yield", "Exclusive"]
}
```

---

## 🏢 **Admin Off-Plan APIs**

### **1. Update Project Details**
**Endpoint**: `PUT /admin/offplan/{id}/project`  
**Purpose**: Set developer and project info + property card fields  
**Request Body**:
```json
{
  "developer_name": "Emaar Properties",
  "project_name": "Marina Heights",
  "description": "Luxury development...",
  "representative_area_sqm": 75.5,
  "representative_bedrooms": 2,
  "starting_price": 1200000,
  "price_currency": "AED",
  "handover_quarter": "Q4 2024",
  "handover_date": "2024-12-31",
  "construction_status": "under_construction"
}
```

### **2. Update Timeline**
**Endpoint**: `PUT /admin/offplan/{id}/timeline`  
**Purpose**: Set project milestones  
**Request Body**:
```json
{
  "announce_date": "2024-01-15",
  "sales_date": "2024-02-01",
  "delivery_date": "2024-12-31"
}
```

### **3. Update Payment Plans**
**Endpoint**: `PUT /admin/offplan/{id}/payment-plan`  
**Purpose**: Set payment schedules  
**Request Body**:
```json
{
  "plans": [
    {
      "plan_option": "Standard Plan",
      "milestones": [
        { "title": "Booking" },
        { "title": "Foundation" }
      ],
      "percentages": [20, 80],
      "dates": ["2024-02-01", "2024-12-31"]
    }
  ]
}
```

### **4. Update Media**
**Endpoint**: `PUT /admin/offplan/{id}/media`  
**Purpose**: Upload project visuals  

### **5. Update SEO**
**Endpoint**: `PUT /admin/offplan/{id}/seo`  
**Purpose**: Set project SEO  

### **6. Override Labels**
**Endpoint**: `PUT /admin/offplan/{id}/labels`  
**Purpose**: Set project performance tags  

---

## 🏠 **Admin Resale APIs**

### **1. Update Property Details**
**Endpoint**: `PUT /admin/resale/{id}/details`  
**Purpose**: Set property specs + property card fields  
**Request Body**:
```json
{
  "country": "United Arab Emirates",
  "city": "Dubai",
  "district": "Marina",
  "built_up_area": 140.5,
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

### **2. Update Media**
**Endpoint**: `PUT /admin/resale/{id}/media`  
**Purpose**: Upload property visuals  

### **3. Update SEO**
**Endpoint**: `PUT /admin/resale/{id}/seo`  
**Purpose**: Set property SEO  

### **4. Override Labels**
**Endpoint**: `PUT /admin/resale/{id}/labels`  
**Purpose**: Set property performance tags  

---

## 🎯 **Property Card Data Mapping**

### **Off-Plan Properties**
| Card Field | API Endpoint | Data Field |
|------------|-------------|------------|
| Country Code | `/offplan-listings/{id}/project` | Extract from geo_point |
| Area (sqft) | `/admin/offplan/{id}/project` | `representative_area_sqm` → convert |
| Rooms | `/admin/offplan/{id}/project` | `representative_bedrooms` |
| Status | `/admin/offplan/{id}/project` | `handover_quarter` |
| Price | `/admin/offplan/{id}/project` | `starting_price` + `price_currency` |
| Annual Income | `/listings/{id}/financials` | `NOI` |
| Yield | `/listings/{id}/financials` | `net_yield_pct` |

### **Resale Properties**
| Card Field | API Endpoint | Data Field |
|------------|-------------|------------|
| Country Code | `/resale-listings/{id}/address` | Extract from `country` |
| Area (sqft) | `/resale-listings/{id}/specs` | `built_up_area` → convert |
| Rooms | `/resale-listings/{id}/specs` | `total_rooms` |
| Status | Static | "Ready to Move" |
| Price | `/resale-listings/{id}/specs` | `property_price` + `price_currency` |
| Annual Income | `/listings/{id}/financials` | `NOI` |
| Yield | `/listings/{id}/financials` | `net_yield_pct` |

---

## 📊 **Data Flow Summary**

### **For Property Cards:**
1. **Get Core Data**: `/listings/{id}` (basic info)
2. **Get Type-Specific Data**: 
   - Off-Plan: `/offplan-listings/{id}/project`
   - Resale: `/resale-listings/{id}/specs` + `/resale-listings/{id}/address`
3. **Get Financial Data**: `/listings/{id}/financials`
4. **Get Media**: `/listings/{id}/media`
5. **Format Display**: Use helper functions to convert units and currencies

### **For Admin Management:**
1. **Create**: `POST /admin/listings` (core listing)
2. **Configure**: Update type-specific details via admin APIs
3. **Set Financials**: `PUT /admin/listings/{id}/financials`
4. **Upload Media**: `PUT /admin/listings/{id}/media`
5. **Publish**: Update status to "published"

This comprehensive API documentation shows exactly what data each endpoint provides and how to use them together to build complete property listing functionality.