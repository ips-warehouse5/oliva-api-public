# 💰 Oliva Finance API Documentation

**Version:** 1.0
**Base URL:** `/api/v1`
**Last Updated:** 7 Oct 2025

---

## 📑 Table of Contents

1. [Module Overview](#module-overview)
2. [Authentication](#authentication)
3. [Public Financing Endpoints](#public-financing-endpoints)
4. [Calculator Endpoints](#calculator-endpoints)
5. [Geographic Data Endpoints](#geographic-data-endpoints)
6. [Advisor Endpoints](#advisor-endpoints)
7. [Admin - Financing Management](#admin-financing-management)
8. [Admin - Lender Management](#admin-lender-management)
9. [Admin - Document Management](#admin-document-management)
10. [Admin - Advisor Management](#admin-advisor-management)
11. [Common Response Formats](#common-response-formats)
12. [Error Codes](#error-codes)

---

## 🎯 Module Overview

The Oliva Finance API provides comprehensive mortgage and financing calculation services with the following key features:

### Core Features

✅ **Multi-Product Comparison** - Compare 2-5 financing products side-by-side
✅ **Smart Recommendations** - AI-powered product recommendations based on user profile
✅ **Real-time Calculations** - Instant mortgage calculations with detailed breakdowns
✅ **Cash-at-Close Analysis** - Detailed fee breakdown for day-one costs
✅ **Debt Snapshot** - Amortization profiles and payment schedules
✅ **Lifetime Cost Analysis** - Total cost of ownership calculations
✅ **Multi-language Support** - Localized content in multiple languages
✅ **Document Requirements** - Dynamic document requirements based on financing type
✅ **Geographic Filtering** - Country and city-specific product availability
✅ **Down Payment Rules** - Flexible down payment requirements by location and status
✅ **Application Management** - Full financing application lifecycle
✅ **Advisor Assignment** - Automated advisor matching by financing type

### Database Models

The module includes 30+ database models:
- Financing Categories & Types
- Lenders & Products
- Cities & Countries
- Document Types & Requirements
- Advisors & Assignments
- Employment Statuses
- Down Payment Rules
- Fee Configurations
- Calculator Sessions
- Product Comparisons
- And more...

---

## 🔐 Authentication

The API uses JWT-based authentication with three authentication levels:

### Authentication Types

1. **Public (No Auth Required)**
   - Financing calculations
   - Product browsing
   - Metadata retrieval
   - Document requirements

2. **Optional Authentication**
   - Recommendations (better with auth)
   - Product calculations
   - Product comparisons

3. **Required Authentication**
   - Financing applications
   - Application management
   - User-specific data

4. **Admin Authentication**
   - All admin endpoints
   - Content management
   - Configuration

### Headers

```http
Authorization: Bearer <jwt_token>
Accept-Language: en
Content-Type: application/json
```

---

## 📋 Public Financing Endpoints

### 1. Get Financing Options

Retrieves all available financing categories with localized content.

**Endpoint:** `GET /financing/categories`

**Authentication:** 🔓 None

**Response:**
```json
{
  "meta": {
    "message": "Financing options retrieved successfully",
    "success": true,
    "status": 200
  },
  "data": [
    {
      "id": "uuid",
      "slug": "home-buying",
      "title": "Home Buying",
      "description": "Purchase your dream home",
      "types": [
        {
          "id": "uuid",
          "slug": "fixed-residential",
          "title": "Fixed Rate Mortgage",
          "description": "Fixed interest rate for entire term"
        }
      ]
    }
  ]
}
```

---

### 2. Get Financing Metadata

Returns metadata including employment statuses, financing features, and configuration data.

**Endpoint:** `GET /financing/meta`

**Authentication:** 🔓 None

**Response:**
```json
{
  "meta": {
    "message": "Financing metadata retrieved successfully",
    "success": true,
    "status": 200
  },
  "data": {
    "employment_statuses": [
      {
        "id": "uuid",
        "name": "Employed",
        "code": "EMPLOYED"
      }
    ],
    "financing_features": [
      {
        "id": "uuid",
        "title": "Quick Approval",
        "description": "Fast processing"
      }
    ]
  }
}
```

---

### 3. Get Financing Recommendations ⭐

**Main calculation endpoint** - Returns comprehensive mortgage analysis with:
- Multiple lender recommendations
- Cash-at-close breakdown
- Debt snapshot
- Lifetime cost analysis
- Pagination support

**Endpoint:** `POST /financing/recommend`

**Authentication:** 🔓 Optional (enhanced with user profile)

**Request Body:**
```json
{
  "purchase_price": 8660000,
  "down_payment": 4180000,
  "country_id": "uuid",
  "city_id": "uuid",
  "employment_status_id": "uuid",
  "monthly_income": 50000,
  "financing_required": 4480000,
  "investment_available": 4180000,
  "repayment_period": 20,
  "financing_type_id": "uuid",
  "page": 1,
  "limit": 10
}
```

**Validation:**
- `purchase_price` (required): number
- `down_payment` (required): number
- `country_id` (required): UUID
- `city_id` (required): UUID
- `employment_status_id` (required): UUID
- `monthly_income` (optional): number
- `financing_required` (optional): number
- `investment_available` (optional): number
- `repayment_period` (optional): number, default 20 years
- `financing_type_id` (optional): UUID
- `page` (optional): default 1
- `limit` (optional): default 10, max 100

**Response:**
```json
{
  "meta": {
    "message": "Financing recommendations calculated successfully",
    "success": true,
    "status": 200
  },
  "data": {
    "session_id": "uuid",
    "language": "en",
    "pagination": {
      "currentPage": 1,
      "totalItems": 15,
      "totalPages": 2
    },
    "recommendations": [
      {
        "id": "product_uuid",
        "lender_id": "uuid",
        "lender_name": "Emirates NBD",
        "lender_logo": "https://...",
        "product_title": "Fixed Rate Mortgage",
        "product_description": null,
        "interest_rate": "4.99",
        "monthly_payment": 29500,
        "loan_amount": 4480000,

        "cash_at_close": {
          "down_payment": 4180000,
          "purchase_cost": 8660000,
          "total_cash_required_day_one": 4315000,
          "breakdown": {
            "Registration Fee": 45000,
            "Valuation Fee": 2500,
            "Processing Fee": 44800,
            "Mortgage Fee": 25000,
            "Admin Fee": 17920
          }
        },

        "fees": {
          "registration_fee": {
            "local": "Registration Fee",
            "value": "AED 45,000",
            "amount": 45000
          }
        },

        "debt_snapshot": {
          "loan_amount": 4480000,
          "nominal_rate": "4.99",
          "amortisation_profile": 20,
          "monthly_payment": 29500,
          "total_interest_over_term": 2590000
        },

        "lifetime_cost": {
          "purchase_price": 8660000,
          "total_purchase_cost": 8795000,
          "total_interest": 2590000,
          "grand_total_paid": 11385000,
          "interest_percentage": 22.8
        }
      }
    ]
  }
}
```

**Error Responses:**
- `400 Bad Request` - Missing required fields or validation errors
- `400 Bad Request` - "No financing products available for the selected criteria"
- `400 Bad Request` - "No financing options available for this country (AE) and residence status (resident)"

---

### 4. Calculate Single Product

Calculate detailed fees and analysis for a specific lender product with optional URL shortening.

**Endpoint:** `POST /financing/calculate-product`

**Authentication:** 🔓 Optional

**Request Body:**
```json
{
  "lender_product_id": "uuid",
  "purchase_price": 8660000,
  "down_payment": 4180000,
  "country_id": "uuid",
  "city_id": "uuid",
  "employment_status_id": "uuid",
  "repayment_period": 20,
  "long_url": "https://oliva.com/..."
}
```

**Response:**
```json
{
  "meta": {
    "message": "Product calculation completed successfully",
    "success": true,
    "status": 200
  },
  "data": {
    "language": "en",
    "product": {
      "id": "uuid",
      "lender_id": "uuid",
      "lender_name": "Emirates NBD",
      "lender_logo": "https://...",
      "product_title": "Fixed Rate Mortgage",
      "interest_rate": "4.99",
      "monthly_payment": 29500,
      "loan_amount": 4480000,
      "cash_at_close": { /* ... */ },
      "fees": { /* ... */ },
      "debt_snapshot": { /* ... */ },
      "lifetime_cost": { /* ... */ },
      "short_url": "https://short.link/abc123"
    }
  }
}
```

---

### 5. Compare Products

Side-by-side comparison of 2-5 financing products with all calculation features.

**Endpoint:** `POST /financing/compare`

**Authentication:** 🔓 Optional

**Request Body:**
```json
{
  "product_ids": ["uuid1", "uuid2", "uuid3"],
  "calculation_params": {
    "purchase_price": 8660000,
    "down_payment": 4180000,
    "city_id": "uuid",
    "financing_type_id": "uuid",
    "repayment_period": 20
  }
}
```

**Validation:**
- `product_ids`: Array of 2-5 UUIDs (required)
- `calculation_params`: Object with calculation parameters (required)

**Response:**
```json
{
  "meta": {
    "message": "Product comparison completed successfully",
    "success": true,
    "status": 200
  },
  "data": {
    "session_id": "uuid",
    "language": "en",
    "products_compared": 3,
    "products": [
      { /* Product 1 calculations */ },
      { /* Product 2 calculations */ },
      { /* Product 3 calculations */ }
    ]
  }
}
```

**Error Responses:**
- `400 Bad Request` - "product_ids must be an array"
- `400 Bad Request` - "At least 2 product_ids are required for comparison"
- `400 Bad Request` - "Maximum 5 products allowed for comparison"
- `400 Bad Request` - "calculation_params with financing_type_id is required"

---

### 6. Get Financing Types by Category

Retrieve all financing types for a specific category.

**Endpoint:** `GET /financing/categories/:categorySlug/types`

**Authentication:** 🔓 None

**Path Parameters:**
- `categorySlug` - Category slug (e.g., "home-buying")

**Response:**
```json
{
  "meta": {
    "message": "Financing types retrieved successfully",
    "success": true,
    "status": 200
  },
  "data": {
    "category": {
      "id": "uuid",
      "slug": "home-buying",
      "title": "Home Buying"
    },
    "types": [
      {
        "id": "uuid",
        "slug": "fixed-residential",
        "title": "Fixed Rate Mortgage",
        "description": "Fixed interest for entire term",
        "features": [
          {
            "id": "uuid",
            "text": "Quick Approval",
            "sort_order": 1
          }
        ]
      }
    ]
  }
}
```

---

### 7. Get Required Documents

Get list of required and optional documents for a financing application.

**Endpoint:** `GET /financing/documents/requirements`

**Authentication:** 🔓 None (optional in code)

**Query Parameters:**
- `financing_type_id` (required): UUID of financing type
- `employment_status_id` (required): UUID of employment status
- `lender_id` (optional): UUID of specific lender

**Request Example:**
```
GET /financing/documents/requirements?financing_type_id=uuid&employment_status_id=uuid&lender_id=uuid
```

**Response:**
```json
{
  "meta": {
    "message": "Document requirements retrieved successfully",
    "success": true,
    "status": 200
  },
  "data": {
    "financing_type_id": "uuid",
    "employment_status_id": "uuid",
    "lender_id": "uuid",
    "required_documents": [
      {
        "id": "uuid",
        "document_type_id": "uuid",
        "document_code": "PASSPORT",
        "category": "IDENTITY",
        "icon": "passport",
        "name": "Passport",
        "description": "Valid passport copy",
        "help_text": "Upload clear copy of passport",
        "quantity": 1,
        "is_required": true,
        "display_order": 1
      }
    ],
    "optional_documents": [
      {
        "id": "uuid",
        "document_code": "BANK_STATEMENT_6M",
        "name": "Bank Statements (6 months)",
        "is_required": false
      }
    ],
    "total_required": 5,
    "total_optional": 2
  }
}
```

**Error Responses:**
- `400 Bad Request` - "financing_type_id and employment_status_id are required query parameters"

---

### 8. Create Financing Request

Create a new financing application in draft status.

**Endpoint:** `POST /financing/requests`

**Authentication:** 🔒 Required

**Request Body:**
```json
{
  "product_id": "uuid",
  "listing_id": "uuid",
  "inputs": {
    "purchase_price": 8660000,
    "down_payment": 4180000,
    "monthly_income": 50000,
    "employment_status_id": "uuid"
  },
  "consent": {
    "credit_pull": true,
    "terms_accepted": true
  }
}
```

**Response:**
```json
{
  "meta": {
    "message": "Financing application created successfully",
    "success": true,
    "status": 201
  },
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "product_id": "uuid",
    "listing_id": "uuid",
    "status": "draft",
    "inputs": { /* ... */ },
    "consent": { /* ... */ },
    "created_at": "2025-01-15T10:30:00Z"
  }
}
```

---

### 9. Get User's Financing Requests

Retrieve all financing applications for authenticated user with pagination and filtering.

**Endpoint:** `GET /financing/requests`

**Authentication:** 🔒 Required

**Query Parameters:**
- `status` (optional): "draft" | "submitted" | "under_review" | "approved" | "rejected"
- `page` (optional): Page number, default 1
- `limit` (optional): Items per page, default 10, max 100

**Response:**
```json
{
  "meta": {
    "message": "Applications retrieved successfully",
    "success": true,
    "status": 200
  },
  "data": {
    "applications": [
      {
        "id": "uuid",
        "product_id": "uuid",
        "status": "submitted",
        "created_at": "2025-01-15T10:30:00Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 3,
      "totalRecords": 25,
      "limit": 10
    }
  }
}
```

---

### 10. Get Financing Request by ID

Get detailed information about a specific financing application.

**Endpoint:** `GET /financing/requests/:id`

**Authentication:** 🔒 Required

**Path Parameters:**
- `id` - UUID of the financing request

**Response:**
```json
{
  "meta": {
    "message": "Application retrieved successfully",
    "success": true,
    "status": 200
  },
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "product_id": "uuid",
    "status": "submitted",
    "inputs": { /* ... */ },
    "documents": [ /* ... */ ],
    "created_at": "2025-01-15T10:30:00Z",
    "updated_at": "2025-01-15T10:30:00Z"
  }
}
```

---

### 11. Submit Financing Request

Submit a financing application (change status from draft to submitted).

**Endpoint:** `POST /financing/requests/:id/submit`

**Authentication:** 🔒 Required

**Path Parameters:**
- `id` - UUID of the financing request

**Response:**
```json
{
  "meta": {
    "message": "Application submitted successfully",
    "success": true,
    "status": 200
  },
  "data": {
    "id": "uuid",
    "status": "submitted",
    "submitted_at": "2025-01-15T10:30:00Z"
  }
}
```

**Error Responses:**
- `403 Forbidden` - "You don't have permission to submit this application"
- `404 Not Found` - "Application not found"
- `400 Bad Request` - "Application is already submitted"

---

### 12. Update Financing Request

Update financing application status and notes.

**Endpoint:** `PATCH /financing/requests/:id`

**Authentication:** 🔒 Required

**Path Parameters:**
- `id` - UUID of the financing request

**Request Body:**
```json
{
  "status": "under_review",
  "notes": "Application under review by lender"
}
```

**Response:**
```json
{
  "meta": {
    "message": "Application updated successfully",
    "success": true,
    "status": 200
  },
  "data": {
    "id": "uuid",
    "status": "under_review",
    "notes": "Application under review by lender",
    "updated_at": "2025-01-15T12:00:00Z"
  }
}
```

---

### 13. Delete Financing Request

Soft delete a financing application.

**Endpoint:** `DELETE /financing/requests/:id`

**Authentication:** 🔒 Required

**Path Parameters:**
- `id` - UUID of the financing request

**Response:**
```json
{
  "meta": {
    "message": "Application deleted successfully",
    "success": true,
    "status": 200
  },
  "data": null
}
```

---

## 🧮 Calculator Endpoints

Advanced mortgage calculation tools with detailed breakdowns.

### 1. Calculate Mortgage Estimate

Alternative endpoint to `/financing/recommend` for mortgage calculations.

**Endpoint:** `POST /calculator/estimate`

**Authentication:** 🔓 None

*(Same request/response structure as `/financing/recommend`)*

---

### 2. Compare Mortgages

Alternative endpoint to `/financing/compare` for product comparison.

**Endpoint:** `POST /calculator/compare`

**Authentication:** 🔓 None

*(Same request/response structure as `/financing/compare`)*

---

### 3. Get Cash-at-Close Breakdown

Detailed cash-at-close breakdown for a specific product with all fees itemized.

**Endpoint:** `POST /calculator/cash-at-close/:product_id`

**Authentication:** 🔓 None

**Path Parameters:**
- `product_id` - UUID of lender product

**Query Parameters:**
- `purchase_price` (required): number
- `down_payment` (required): number
- `location_code` (optional): string
- `financing_type_id` (optional): UUID
- `city_id` (optional): UUID
- `residence_status_code` (optional): string

**Response:**
```json
{
  "meta": {
    "message": "Cash-at-close calculated successfully",
    "success": true,
    "status": 200
  },
  "data": {
    "product_id": "uuid",
    "down_payment": 4180000,
    "fees": {
      "registration_fee": 45000,
      "valuation_fee": 2500,
      "processing_fee": 44800,
      "mortgage_fee": 25000,
      "admin_fee": 17920
    },
    "total_fees": 135220,
    "purchase_cost": 8660000,
    "total_cash_required_day_one": 4315220
  }
}
```

---

### 4. Get Debt Snapshot

Amortization schedule and debt analysis for a product.

**Endpoint:** `POST /calculator/debt-snapshot/:product_id`

**Authentication:** 🔓 None

**Path Parameters:**
- `product_id` - UUID of lender product

**Query Parameters:**
*(Same as cash-at-close)*

**Response:**
```json
{
  "meta": {
    "message": "Debt snapshot calculated successfully",
    "success": true,
    "status": 200
  },
  "data": {
    "product_id": "uuid",
    "loan_amount": 4480000,
    "interest_rate": 4.99,
    "term_years": 20,
    "monthly_payment": 29500,
    "total_payments": 7080000,
    "total_interest": 2600000,
    "amortization_schedule": [
      {
        "year": 1,
        "principal_paid": 180000,
        "interest_paid": 224000,
        "balance": 4300000
      }
    ]
  }
}
```

---

### 5. Get Lifetime Cost

Total cost of ownership analysis with long-term projections.

**Endpoint:** `POST /calculator/lifetime-cost/:product_id`

**Authentication:** 🔓 None

**Path Parameters:**
- `product_id` - UUID of lender product

**Query Parameters:**
*(Same as cash-at-close)*

**Response:**
```json
{
  "meta": {
    "message": "Lifetime cost calculated successfully",
    "success": true,
    "status": 200
  },
  "data": {
    "product_id": "uuid",
    "purchase_price": 8660000,
    "down_payment": 4180000,
    "total_fees": 135220,
    "total_purchase_cost": 8795220,
    "loan_amount": 4480000,
    "total_interest": 2600000,
    "total_payments": 7080000,
    "grand_total_paid": 11875220,
    "interest_percentage_of_total": 21.9,
    "yearly_breakdown": [
      {
        "year": 1,
        "payments_made": 354000,
        "interest_portion": 224000,
        "principal_portion": 130000
      }
    ]
  }
}
```

---

### 6. Calculate Complete Mortgage

Comprehensive mortgage calculation with all features combined.

**Endpoint:** `POST /calculator/calculate`

**Authentication:** 🔓 None

**Request Body:**
```json
{
  "purchase_price": 8660000,
  "down_payment": 4180000,
  "city_id": "uuid",
  "user_id": "uuid",
  "financing_type_id": "uuid",
  "residence_status_code": "national"
}
```

**Response:**
```json
{
  "meta": {
    "message": "Calculation completed successfully",
    "success": true,
    "status": 200
  },
  "data": {
    "session_id": "uuid",
    "cash_at_close": { /* ... */ },
    "debt_snapshot": { /* ... */ },
    "lifetime_cost": { /* ... */ },
    "recommendations": [ /* ... */ ]
  }
}
```

---

### 7. Scenario Analysis

Compare different down payment scenarios for the same product.

**Endpoint:** `POST /calculator/scenario-analysis`

**Authentication:** 🔓 None

**Request Body:**
```json
{
  "product_id": "uuid",
  "purchase_price": 8660000,
  "down_payment_scenarios": [2000000, 3000000, 4180000],
  "city_id": "uuid",
  "financing_type_id": "uuid",
  "residence_status_code": "national"
}
```

**Validation:**
- `product_id` (required): UUID
- `purchase_price` (required): number
- `down_payment_scenarios` (required): Array of at least 2 numbers
- `city_id` (required): UUID

**Response:**
```json
{
  "meta": {
    "message": "Scenario analysis completed successfully",
    "success": true,
    "status": 200
  },
  "data": {
    "product_id": "uuid",
    "purchase_price": 8660000,
    "scenarios": [
      {
        "down_payment": 2000000,
        "down_payment_percentage": 23.1,
        "loan_amount": 6660000,
        "monthly_payment": 43850,
        "total_interest": 3864000,
        "total_cost": 12524000
      },
      {
        "down_payment": 3000000,
        "down_payment_percentage": 34.6,
        "loan_amount": 5660000,
        "monthly_payment": 37250,
        "total_interest": 3280000,
        "total_cost": 11940000
      }
    ],
    "comparison_summary": {
      "max_monthly_payment": 43850,
      "min_monthly_payment": 29500,
      "monthly_payment_range": 14350,
      "max_total_interest": 3864000,
      "min_total_interest": 2600000,
      "interest_savings_potential": 1264000
    }
  }
}
```

---

## 🌍 Geographic Data Endpoints

Country and city management with financing type filtering.

### 1. Get All Countries

Retrieve all active countries with optional filtering.

**Endpoint:** `GET /countries`

**Authentication:** 🔓 None

**Query Parameters:**
- `is_active` (optional): boolean

**Response:**
```json
{
  "meta": {
    "message": "Countries retrieved successfully",
    "success": true,
    "status": 200
  },
  "data": [
    {
      "id": "uuid",
      "name": "United Arab Emirates",
      "iso_code": "AE",
      "flag_url": "https://...",
      "is_active": true,
      "created_at": "2025-01-15T10:30:00Z",
      "iso_length": 2
    }
  ]
}
```

---

### 2. Get Countries by Financing Type

Get countries that have products for a specific financing type with configured down payment rules.

**Endpoint:** `GET /countries/by-financing-type`

**Authentication:** 🔓 None

**Query Parameters:**
- `financing_type_id` (required): UUID

**Response:**
```json
{
  "meta": {
    "message": "Countries retrieved successfully",
    "success": true,
    "status": 200
  },
  "data": [
    {
      "id": "uuid",
      "name": "United Arab Emirates",
      "iso_code": "AE",
      "flag_url": "https://...",
      "is_active": true
    }
  ]
}
```

**Note:** Only returns countries where:
- Lender products exist for the financing type
- City availability is configured
- Down payment rules are configured

---

### 3. Get Country by ID

Get detailed information about a specific country.

**Endpoint:** `GET /countries/:id`

**Authentication:** 🔓 None

**Path Parameters:**
- `id` - UUID of the country

**Response:**
```json
{
  "meta": {
    "message": "Country retrieved successfully",
    "success": true,
    "status": 200
  },
  "data": {
    "id": "uuid",
    "name": "United Arab Emirates",
    "iso_code": "AE",
    "flag_url": "https://...",
    "is_active": true,
    "created_at": "2025-01-15T10:30:00Z"
  }
}
```

---

### 4. Get All Cities

Retrieve all active cities with optional filtering.

**Endpoint:** `GET /cities`

**Authentication:** 🔓 None

**Query Parameters:**
- `is_active` (optional): boolean
- `country_id` (optional): UUID

**Response:**
```json
{
  "meta": {
    "message": "Cities retrieved successfully",
    "success": true,
    "status": 200
  },
  "data": [
    {
      "id": "uuid",
      "country_id": "uuid",
      "name": "Dubai",
      "is_active": true,
      "created_at": "2025-01-15T10:30:00Z",
      "name_length": 5
    }
  ]
}
```

---

### 5. Get Cities by Financing Type

Get cities that have products for a specific financing type with optional country filter.

**Endpoint:** `GET /cities/by-financing-type`

**Authentication:** 🔓 None

**Query Parameters:**
- `financing_type_id` (required): UUID
- `country_id` (optional): UUID

**Request Example:**
```
GET /cities/by-financing-type?financing_type_id=uuid&country_id=uuid
```

**Response:**
```json
{
  "meta": {
    "message": "Cities retrieved successfully",
    "success": true,
    "status": 200
  },
  "data": [
    {
      "id": "uuid",
      "country_id": "uuid",
      "name": "Dubai",
      "is_active": true,
      "name_length": 5
    }
  ]
}
```

**Note:** Only returns cities where:
- Lender products exist for the financing type
- City availability is configured
- Down payment rules are configured for the city

---

### 6. Get Cities by Country

Get all cities in a specific country.

**Endpoint:** `GET /cities/country/:country_id`

**Authentication:** 🔓 None

**Path Parameters:**
- `country_id` - UUID of the country

**Response:**
```json
{
  "meta": {
    "message": "Cities retrieved successfully",
    "success": true,
    "status": 200
  },
  "data": [
    {
      "id": "uuid",
      "country_id": "uuid",
      "name": "Dubai",
      "is_active": true
    },
    {
      "id": "uuid",
      "country_id": "uuid",
      "name": "Abu Dhabi",
      "is_active": true
    }
  ]
}
```

---

### 7. Get City by ID

Get detailed information about a specific city.

**Endpoint:** `GET /cities/:id`

**Authentication:** 🔓 None

**Path Parameters:**
- `id` - UUID of the city

**Response:**
```json
{
  "meta": {
    "message": "City retrieved successfully",
    "success": true,
    "status": 200
  },
  "data": {
    "id": "uuid",
    "country_id": "uuid",
    "name": "Dubai",
    "is_active": true,
    "created_at": "2025-01-15T10:30:00Z"
  }
}
```

---

## 👥 Advisor Endpoints

Advisor assignment and matching based on financing types.

### 1. Get Assigned Advisor

Get advisor by financing type or return default advisor.

**Endpoint:** `GET /advisors/assign`

**Authentication:** 🔓 None

**Query Parameters:**
- `financing_type_id` (optional): UUID

**Request Example:**
```
GET /advisors/assign?financing_type_id=uuid
```

**Response:**
```json
{
  "meta": {
    "message": "Advisor retrieved successfully",
    "success": true,
    "status": 200
  },
  "data": {
    "id": "uuid",
    "full_name": "Ahmed Al Mansouri",
    "title": "Senior Mortgage Advisor",
    "headline_kpi": "500+ Successful Applications",
    "bio": "Specializing in residential mortgages...",
    "typical_response_sla": 24,
    "avatar_url": "https://...",
    "is_active": true,
    "is_default": false,
    "finance_category": {
      "id": "uuid",
      "slug": "home-buying",
      "title": "Home Buying"
    },
    "financing_type": {
      "id": "uuid",
      "slug": "fixed-residential",
      "title": "Fixed Rate Mortgage",
      "description": "Fixed interest for entire term",
      "interest_rate_range": "4.5% - 6.5%",
      "features": [
        {
          "id": "uuid",
          "text": "Quick Approval",
          "sort_order": 1
        }
      ]
    }
  }
}
```

**Logic:**
- If `financing_type_id` is provided, returns advisor assigned to that financing type
- If no advisor found for the financing type, returns default advisor
- If no financing type specified, returns default advisor

---

### 2. Get All Advisors

Get all active advisors with their financing type specializations.

**Endpoint:** `GET /advisors`

**Authentication:** 🔒 Required

**Response:**
```json
{
  "meta": {
    "message": "Advisors retrieved successfully",
    "success": true,
    "status": 200
  },
  "data": [
    {
      "id": "uuid",
      "full_name": "Ahmed Al Mansouri",
      "title": "Senior Mortgage Advisor",
      "headline_kpi": "500+ Successful Applications",
      "bio": "Specializing in residential mortgages...",
      "typical_response_sla": 24,
      "avatar_url": "https://...",
      "is_active": true,
      "financing_types": [
        {
          "id": "uuid",
          "financing_type_id": "uuid",
          "is_default": false
        }
      ]
    }
  ]
}
```

---

### 3. Get Advisor by ID

Get detailed information about a specific advisor.

**Endpoint:** `GET /advisors/:id`

**Authentication:** 🔒 Required

**Path Parameters:**
- `id` - UUID of the advisor

**Response:**
```json
{
  "meta": {
    "message": "Advisor retrieved successfully",
    "success": true,
    "status": 200
  },
  "data": {
    "id": "uuid",
    "full_name": "Ahmed Al Mansouri",
    "title": "Senior Mortgage Advisor",
    "headline_kpi": "500+ Successful Applications",
    "bio": "Specializing in residential mortgages...",
    "typical_response_sla": 24,
    "avatar_url": "https://...",
    "is_active": true,
    "financing_types": [ /* ... */ ]
  }
}
```

---

## 🔐 Admin - Financing Management

Administrative endpoints for managing financing categories, types, and features.

### Financing Categories

#### 1. Get All Financing Categories

**Endpoint:** `GET /admin-financing`

**Authentication:** 🔒 Admin

**Query Parameters:**
- `page` (optional): default 1
- `limit` (optional): default 10
- `include_features` (optional): boolean

**Response:**
```json
{
  "meta": {
    "message": "Financing categories retrieved successfully",
    "success": true,
    "status": 200
  },
  "data": {
    "categories": [
      {
        "id": "uuid",
        "slug": "home-buying",
        "is_active": true,
        "translations": [
          {
            "lang_id": "uuid",
            "language_code": "en",
            "title": "Home Buying",
            "description": "Purchase your dream home"
          }
        ],
        "features": [ /* if include_features=true */ ],
        "created_at": "2025-01-15T10:30:00Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 3,
      "totalRecords": 25,
      "limit": 10
    }
  }
}
```

---

#### 2. Get Category by ID

**Endpoint:** `GET /admin-financing/:id`

**Authentication:** 🔒 Admin

**Path Parameters:**
- `id` - UUID of the category

---

#### 3. Get Category by Slug

**Endpoint:** `GET /admin-financing/slug/:slug`

**Authentication:** 🔒 Admin

**Path Parameters:**
- `slug` - Slug of the category

---

#### 4. Create Financing Category

**Endpoint:** `POST /admin-financing`

**Authentication:** 🔒 Admin

**Request Body:**
```json
{
  "slug": "refinancing",
  "is_active": true,
  "translations": [
    {
      "lang_id": "uuid",
      "title": "Refinancing",
      "description": "Refinance your existing mortgage"
    }
  ]
}
```

---

#### 5. Update Financing Category

**Endpoint:** `PUT /admin-financing/:id`

**Authentication:** 🔒 Admin

---

#### 6. Delete Financing Category

**Endpoint:** `DELETE /admin-financing/:id`

**Authentication:** 🔒 Admin

---

### Financing Types (Nested under Categories)

#### 7. Get Financing Types by Category

**Endpoint:** `GET /admin-financing/:categoryId/types`

**Authentication:** 🔒 Admin

---

#### 8. Create Financing Type

**Endpoint:** `POST /admin-financing/:categoryId/types`

**Authentication:** 🔒 Admin

---

#### 9. Get Financing Type by ID

**Endpoint:** `GET /admin-financing/:categoryId/types/:id`

**Authentication:** 🔒 Admin

---

#### 10. Update Financing Type

**Endpoint:** `PUT /admin-financing/:categoryId/types/:id`

**Authentication:** 🔒 Admin

---

#### 11. Delete Financing Type

**Endpoint:** `DELETE /admin-financing/:categoryId/types/:id`

**Authentication:** 🔒 Admin

---

### Standalone Financing Types

#### 12. Get All Financing Types

**Endpoint:** `GET /admin-financing-types`

**Authentication:** 🔒 Admin

**Query Parameters:**
- `page` (optional)
- `limit` (optional)
- `category_id` (optional): Filter by category
- `is_active` (optional): Filter by active status

---

#### 13. Get Type by Slug

**Endpoint:** `GET /admin-financing-types/slug/:slug`

**Authentication:** 🔒 Admin

---

#### 14. Create Financing Type

**Endpoint:** `POST /admin-financing-types`

**Authentication:** 🔒 Admin

---

#### 15. Update Financing Type

**Endpoint:** `PUT /admin-financing-types/:id`

**Authentication:** 🔒 Admin

---

#### 16. Delete Financing Type

**Endpoint:** `DELETE /admin-financing-types/:id`

**Authentication:** 🔒 Admin

---

## 🏦 Admin - Lender Management

Administrative endpoints for managing lenders and their products.

### Lenders

#### 1. Get All Lenders

**Endpoint:** `GET /admin-lenders`

**Authentication:** 🔒 Admin

**Response:**
```json
{
  "meta": {
    "message": "Lenders retrieved successfully",
    "success": true,
    "status": 200
  },
  "data": [
    {
      "id": "uuid",
      "name": "Emirates NBD",
      "logo_asset_url": "https://...",
      "website": "https://emiratesnbd.com",
      "is_active": true,
      "created_at": "2025-01-15T10:30:00Z"
    }
  ]
}
```

---

#### 2. Get Lender by ID

**Endpoint:** `GET /admin-lenders/:id`

**Authentication:** 🔒 Admin

---

#### 3. Create Lender

**Endpoint:** `POST /admin-lenders`

**Authentication:** 🔒 Admin

**Request Body:**
```json
{
  "name": "Emirates NBD",
  "logo_asset_url": "https://...",
  "website": "https://emiratesnbd.com",
  "is_active": true,
  "translations": [
    {
      "lang_id": "uuid",
      "name": "Emirates NBD",
      "description": "Leading UAE bank"
    }
  ]
}
```

---

#### 4. Update Lender

**Endpoint:** `PUT /admin-lenders/:id`

**Authentication:** 🔒 Admin

---

#### 5. Delete Lender

**Endpoint:** `DELETE /admin-lenders/:id`

**Authentication:** 🔒 Admin

---

### Lender Products

#### 6. Get All Lender Products

**Endpoint:** `GET /admin-lender-products`

**Authentication:** 🔒 Admin

**Query Parameters:**
- `page` (optional)
- `limit` (optional)
- `lender_id` (optional): Filter by lender
- `financing_type_id` (optional): Filter by financing type
- `is_active` (optional): Filter by active status

---

#### 7. Get Products by Lender

**Endpoint:** `GET /admin-lender-products/by-lender/:lender_id`

**Authentication:** 🔒 Admin

---

#### 8. Get Lender Product by ID

**Endpoint:** `GET /admin-lender-products/:id`

**Authentication:** 🔒 Admin

---

#### 9. Create Lender Product

**Endpoint:** `POST /admin-lender-products`

**Authentication:** 🔒 Admin

**Request Body:**
```json
{
  "lender_id": "uuid",
  "financing_type_id": "uuid",
  "product_code": "ENBD-FIX-001",
  "headline_range_min_pct": 4.5,
  "headline_range_max_pct": 6.5,
  "repayment_period_min": 60,
  "repayment_period_max": 300,
  "is_active": true,
  "translations": [
    {
      "lang_id": "uuid",
      "product_name": "Fixed Rate Mortgage",
      "description": "Competitive fixed rates"
    }
  ]
}
```

---

#### 10. Bulk Create Lender Products

**Endpoint:** `POST /admin-lender-products/bulk`

**Authentication:** 🔒 Admin

**Request Body:**
```json
{
  "products": [
    { /* Product 1 data */ },
    { /* Product 2 data */ }
  ]
}
```

---

#### 11. Update Lender Product

**Endpoint:** `PUT /admin-lender-products/:id`

**Authentication:** 🔒 Admin

---

#### 12. Delete Lender Product

**Endpoint:** `DELETE /admin-lender-products/:id`

**Authentication:** 🔒 Admin

---

### Lender Product City Availability

#### 13. Get All City Availabilities

**Endpoint:** `GET /admin-lender-product-city-availability`

**Authentication:** 🔒 Admin

---

#### 14. Get Availabilities by City

**Endpoint:** `GET /admin-lender-product-city-availability/by-city/:city_id`

**Authentication:** 🔒 Admin

---

#### 15. Get Availabilities by Product

**Endpoint:** `GET /admin-lender-product-city-availability/by-lender-product/:lender_product_id`

**Authentication:** 🔒 Admin

---

#### 16. Create City Availability

**Endpoint:** `POST /admin-lender-product-city-availability`

**Authentication:** 🔒 Admin

**Request Body:**
```json
{
  "lender_product_id": "uuid",
  "country_id": "uuid",
  "city_id": "uuid",
  "is_active": true
}
```

---

#### 17. Bulk Create City Availabilities

**Endpoint:** `POST /admin-lender-product-city-availability/bulk`

**Authentication:** 🔒 Admin

**Request Body:**
```json
{
  "availabilities": [
    {
      "lender_product_id": "uuid",
      "country_id": "uuid",
      "city_id": "uuid",
      "is_active": true
    }
  ]
}
```

---

#### 18. Update City Availability

**Endpoint:** `PUT /admin-lender-product-city-availability/:id`

**Authentication:** 🔒 Admin

---

#### 19. Delete City Availability

**Endpoint:** `DELETE /admin-lender-product-city-availability/:id`

**Authentication:** 🔒 Admin

---

### Employment Status

#### 20. Get All Employment Statuses

**Endpoint:** `GET /admin-employment-status`

**Authentication:** 🔒 Admin

---

#### 21. Get Employment Status by ID

**Endpoint:** `GET /admin-employment-status/:id`

**Authentication:** 🔒 Admin

---

#### 22. Create Employment Status

**Endpoint:** `POST /admin-employment-status`

**Authentication:** 🔒 Admin

---

#### 23. Update Employment Status

**Endpoint:** `PUT /admin-employment-status/:id`

**Authentication:** 🔒 Admin

---

#### 24. Delete Employment Status

**Endpoint:** `DELETE /admin-employment-status/:id`

**Authentication:** 🔒 Admin

---

#### 25. Add Employment Status to Product

**Endpoint:** `POST /admin-employment-status/lender-product/add`

**Authentication:** 🔒 Admin

---

#### 26. Remove Employment Status from Product

**Endpoint:** `DELETE /admin-employment-status/lender-product/remove`

**Authentication:** 🔒 Admin

---

## 📄 Admin - Document Management

Administrative endpoints for managing document types and requirements.

### Document Types

#### 1. Get All Document Types

**Endpoint:** `GET /admin-financing-documents/document-types`

**Authentication:** 🔒 Required

---

#### 2. Get Document Type by ID

**Endpoint:** `GET /admin-financing-documents/document-types/:id`

**Authentication:** 🔒 Required

---

#### 3. Create Document Type

**Endpoint:** `POST /admin-financing-documents/document-types`

**Authentication:** 🔒 Required

**Request Body:**
```json
{
  "code": "PASSPORT",
  "category": "IDENTITY",
  "icon": "passport",
  "is_active": true,
  "translations": [
    {
      "lang_id": "uuid",
      "name": "Passport",
      "description": "Valid passport copy",
      "help_text": "Upload clear copy of all pages"
    }
  ]
}
```

---

#### 4. Update Document Type

**Endpoint:** `PATCH /admin-financing-documents/document-types/:id`

**Authentication:** 🔒 Required

---

#### 5. Delete Document Type

**Endpoint:** `DELETE /admin-financing-documents/document-types/:id`

**Authentication:** 🔒 Required

---

### Document Requirements

#### 6. Get All Document Requirements

**Endpoint:** `GET /admin-financing-documents/document-requirements`

**Authentication:** 🔒 Required

**Query Parameters:**
- `financing_type_id` (optional): Filter by financing type
- `employment_status_id` (optional): Filter by employment status
- `lender_id` (optional): Filter by lender

---

#### 7. Create Document Requirement

**Endpoint:** `POST /admin-financing-documents/document-requirements`

**Authentication:** 🔒 Required

**Request Body:**
```json
{
  "financing_type_id": "uuid",
  "employment_status_id": "uuid",
  "document_type_id": "uuid",
  "lender_id": "uuid",
  "is_required": true,
  "quantity": 1,
  "display_order": 1
}
```

---

#### 8. Bulk Create Document Requirements

**Endpoint:** `POST /admin-financing-documents/document-requirements/bulk`

**Authentication:** 🔒 Required

**Request Body:**
```json
{
  "requirements": [
    {
      "financing_type_id": "uuid",
      "employment_status_id": "uuid",
      "document_type_id": "uuid",
      "is_required": true
    }
  ]
}
```

---

#### 9. Update Document Requirement

**Endpoint:** `PATCH /admin-financing-documents/document-requirements/:id`

**Authentication:** 🔒 Required

---

#### 10. Delete Document Requirement

**Endpoint:** `DELETE /admin-financing-documents/document-requirements/:id`

**Authentication:** 🔒 Required

---

## 👨‍💼 Admin - Advisor Management

Administrative endpoints for managing advisors and their financing type assignments.

### Advisors

#### 1. Get All Advisors

**Endpoint:** `GET /admin-advisors`

**Authentication:** 🔒 Required

**Query Parameters:**
- `page` (optional)
- `limit` (optional)
- `is_active` (optional): Filter by active status

---

#### 2. Get Advisor by ID

**Endpoint:** `GET /admin-advisors/:id`

**Authentication:** 🔒 Required

---

#### 3. Create Advisor

**Endpoint:** `POST /admin-advisors`

**Authentication:** 🔒 Required

**Request Body:**
```json
{
  "full_name": "Ahmed Al Mansouri",
  "email": "ahmed@example.com",
  "phone": "+971501234567",
  "avatar_url": "https://...",
  "typical_response_sla": 24,
  "is_active": true,
  "translations": [
    {
      "lang_id": "uuid",
      "name": "Ahmed Al Mansouri",
      "title": "Senior Mortgage Advisor",
      "headline_kpi": "500+ Successful Applications",
      "bio": "Specializing in residential mortgages..."
    }
  ]
}
```

---

#### 4. Update Advisor

**Endpoint:** `PUT /admin-advisors/:id`

**Authentication:** 🔒 Required

---

#### 5. Delete Advisor

**Endpoint:** `DELETE /admin-advisors/:id`

**Authentication:** 🔒 Required

---

### Advisor Financing Type Assignments

#### 6. Assign Financing Type to Advisor

**Endpoint:** `POST /admin-advisors/assign-financing-type`

**Authentication:** 🔒 Required

**Request Body:**
```json
{
  "advisor_id": "uuid",
  "financing_type_id": "uuid",
  "is_default": false
}
```

---

#### 7. Remove Financing Type from Advisor

**Endpoint:** `DELETE /admin-advisors/remove-financing-type`

**Authentication:** 🔒 Required

**Request Body:**
```json
{
  "advisor_id": "uuid",
  "financing_type_id": "uuid"
}
```

---

#### 8. Bulk Assign Financing Types

**Endpoint:** `POST /admin-advisors/bulk-assign-financing-types`

**Authentication:** 🔒 Required

**Request Body:**
```json
{
  "advisor_id": "uuid",
  "financing_type_ids": ["uuid1", "uuid2", "uuid3"],
  "is_default": false
}
```

---

## 📋 Common Response Formats

### Success Response

All successful API responses follow this format:

```json
{
  "meta": {
    "message": "Operation completed successfully",
    "success": true,
    "status": 200
  },
  "data": {
    // Response data here
  }
}
```

### Error Response

All error responses follow this format:

```json
{
  "meta": {
    "message": "Error description",
    "success": false,
    "status": 400
  },
  "data": null
}
```

### Paginated Response

Endpoints with pagination include:

```json
{
  "meta": {
    "message": "Data retrieved successfully",
    "success": true,
    "status": 200
  },
  "data": {
    "items": [ /* ... */ ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalRecords": 50,
      "limit": 10
    }
  }
}
```

---

## ⚠️ Error Codes

### HTTP Status Codes

| Code | Description |
|------|-------------|
| `200` | OK - Request successful |
| `201` | Created - Resource created successfully |
| `400` | Bad Request - Invalid parameters or validation errors |
| `401` | Unauthorized - Authentication required or invalid token |
| `403` | Forbidden - Insufficient permissions |
| `404` | Not Found - Resource not found |
| `409` | Conflict - Duplicate resource (e.g., slug already exists) |
| `500` | Internal Server Error - Server-side error |

### Common Error Messages

#### Calculation Errors
- `"No financing options available for this country (AE) and residence status (resident). Please try a different location or contact support."`
- `"No financing products available for the selected criteria. Please adjust your search parameters or contact support."`
- `"Down payment of AED X (Y%) is below the minimum required AED Z (W%)."`

#### Validation Errors
- `"purchase_price and down_payment are required"`
- `"country_id is required"`
- `"city_id is required"`
- `"employment_status_id is required"`
- `"financing_type_id and employment_status_id are required query parameters"`
- `"product_ids must be an array"`
- `"At least 2 product_ids are required for comparison"`
- `"Maximum 5 products allowed for comparison"`

#### Authentication Errors
- `"User not authenticated"`
- `"Admin authentication required"`
- `"Invalid token"`

#### Permission Errors
- `"You don't have permission to access this resource"`
- `"You don't have permission to submit this application"`

#### Not Found Errors
- `"Country not found"`
- `"City not found"`
- `"Product not found or calculation failed"`
- `"Advisor not found. Please contact support."`
- `"Application not found"`

---

## 📝 Implementation Notes

### Language Support
- All public endpoints support language preferences via `Accept-Language` header
- Admin endpoints return all available translations
- Default language is English (`en`) if no preference specified
- Language extraction middleware automatically handles localization

### Down Payment Rules
- Down payment requirements vary by:
  - Country
  - City (optional)
  - Residence status (national, resident, non-resident)
  - Property price thresholds
  - Number of existing properties owned
- Rules are configured per lender product
- Minimum down payment is calculated dynamically

### Fee Calculations
- Fees are configured at two levels:
  1. **Product Fee Defaults** - Global fees for all locations
  2. **Location Fee Rules** - City-specific fee overrides
- Fee types include:
  - Registration fees
  - Valuation fees
  - Processing fees
  - Mortgage fees
  - Admin fees
  - And more...
- All fees support localization

### Session Management
- Calculator creates session records for:
  - Recommendations
  - Comparisons
  - Single product calculations
- Sessions store input parameters and output results
- Session IDs can be used to retrieve past calculations

### Geographic Filtering
- Countries and cities are filterable by financing type
- Only locations with:
  - Active lender products
  - Configured city availability
  - Configured down payment rules

  Are returned in filtered results

### Rate Limiting
- API endpoints may be subject to rate limiting
- Check response headers for current limits:
  - `X-RateLimit-Limit`
  - `X-RateLimit-Remaining`
  - `X-RateLimit-Reset`

### Pagination
- Default page size: 10 items
- Maximum page size: 100 items
- Page numbers start at 1

---

## 🔗 Related Documentation

- [Authentication API Documentation](./auth_api_docs.md)
- [Swagger/OpenAPI Specification](../swaggers/index.yaml)
- Database Schema Documentation (coming soon)
- Migration Guide (coming soon)

---

**Document Version:** 1.0
**Last Updated:** January 2025
**Maintained By:** Oliva Development Team
