# Property Card Unified API

## Overview

This document describes the new unified property card API endpoint that returns all necessary data for displaying property cards in a single API call.

---

## 🎯 **Unified Property Card Endpoint**

### **Endpoint**: `GET /api/v1/listings/{id}/card`

**Purpose**: Get complete property card data in one API call  
**Authentication**: Required  
**Method**: GET

---

## 📊 **Response Structure**

### **Off-Plan Properties Response**

```json
{
  "meta": {
    "message": "Property card data fetched",
    "success": true,
    "status": 200
  },
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Marina Heights Tower",
    "type": "OFF_PLAN",
    "currency": "USD",
    "status": "draft",
    "financials": {
      "NOI": "240000.00",
      "net_yield_pct": "4.0000",
      "gross_yield_pct": "5.2000", 
      "ROI_pct": "8.5000",
      "cash_flow": "20000.00"
    },
    "project_details": {
      "developer_name": "Emaar Properties",
      "project_name": "Marina Heights",
      "representative_area_sqm": 20.8,
      "representative_bedrooms": 3,
      "starting_price": 3672000,
      "price_currency": "AED",
      "handover_quarter": "Q4 2024",
      "handover_date": "2024-12-31",
      "construction_status": "under_construction",
      "geo_point": {
        "lat": 25.0657,
        "lng": 55.1713
      }
    },
    "resale_details": null,
    "media": {
      "photos": ["url1.jpg", "url2.jpg"],
      "video_links": ["youtube.com/..."],
      "hero_image": "url1.jpg",
      "total_images": 2
    }
  }
}
```

### **Resale Properties Response**

```json
{
  "meta": {
    "message": "Property card data fetched",
    "success": true,
    "status": 200
  },
  "data": {
    "id": "44667b8e-f3c8-473b-929e-765f3dbe17ef",
    "name": "Binori Square 1",
    "type": "RESALE",
    "currency": "USD", 
    "status": "draft",
    "financials": {
      "NOI": "240000.00",
      "net_yield_pct": "4.0000",
      "gross_yield_pct": "5.2000",
      "ROI_pct": "8.5000", 
      "cash_flow": "20000.00"
    },
    "project_details": null,
    "resale_details": {
      "country": "United Arab Emirates",
      "city": "Dubai",
      "district": "Marina",
      "built_up_area": 130.5,
      "beds": 3,
      "total_rooms": 5,
      "property_price": 2500000,
      "price_currency": "AED",
      "geo_point": {
        "lat": 25.0759,
        "lng": 55.1395
      }
    },
    "media": {
      "photos": ["url1.jpg", "url2.jpg"],
      "video_links": ["youtube.com/..."],
      "hero_image": "url1.jpg",
      "total_images": 2
    }
  }
}
```

---

## 🎨 **Property Card Field Mapping**

### **Off-Plan Properties**

| Figma Field | Response Path | Conversion |
|-------------|---------------|------------|
| **Sample Listing 1** | `data.name` | Direct |
| **AE** (Country) | `data.project_details.geo_point` | Convert coordinates to country code |
| **224 sqft** | `data.project_details.representative_area_sqm` | `sqm * 10.764 = sqft` |
| **3 rooms** | `data.project_details.representative_bedrooms` | `${bedrooms} rooms` |
| **Off-Plan → Q4 2024** | `data.project_details.handover_quarter` | `"Off-Plan → ${quarter}"` |
| **$1,000,000** | `data.project_details.starting_price` + `price_currency` | Convert AED→USD |
| **$15,000/sqft** | Calculated | `starting_price ÷ area_sqft` |
| **$240,000** | `data.financials.NOI` | Direct |
| **4%** | `data.financials.net_yield_pct` | `${value}%` |

### **Resale Properties**

| Figma Field | Response Path | Conversion |
|-------------|---------------|------------|
| **Sample Listing 1** | `data.name` | Direct |
| **AE** (Country) | `data.resale_details.country` | Convert country name to code |
| **224 sqft** | `data.resale_details.built_up_area` | `sqm * 10.764 = sqft` |
| **3 rooms** | `data.resale_details.total_rooms` | `${rooms} rooms` |
| **Ready to Move** | Static for RESALE | `"Ready to Move"` |
| **$1,000,000** | `data.resale_details.property_price` + `price_currency` | Convert AED→USD |
| **$15,000/sqft** | Calculated | `property_price ÷ area_sqft` |
| **$240,000** | `data.financials.NOI` | Direct |
| **4%** | `data.financials.net_yield_pct` | `${value}%` |

---

## 🔄 **Data Logic**

### **Conditional Fields**

The API automatically detects listing type and includes relevant data:

- **`type: "OFF_PLAN"`** → `project_details` populated, `resale_details` = null
- **`type: "RESALE"`** → `resale_details` populated, `project_details` = null

### **Missing Data Handling**

- If no financial data exists: `financials` = null
- If no project/resale details exist: respective object = null  
- If no media exists: `photos` = [], `hero_image` = null

---

## ⚡ **Benefits of Unified API**

### **Before (4 API calls)**
```javascript
// For RESALE properties
const listing = await fetch(`/listings/${id}`);
const financials = await fetch(`/listings/${id}/financials`);
const specs = await fetch(`/resale-listings/${id}/specs`);
const address = await fetch(`/resale-listings/${id}/address`);

// For OFF_PLAN properties  
const listing = await fetch(`/listings/${id}`);
const financials = await fetch(`/listings/${id}/financials`);
const project = await fetch(`/offplan-listings/${id}/project`);
```

### **After (1 API call)**
```javascript
// For ANY property type
const cardData = await fetch(`/listings/${id}/card`);
// All data in one response!
```

### **Advantages:**
- ✅ **Reduced Network Requests**: 1 call instead of 3-4
- ✅ **Faster Loading**: Single transaction, faster response
- ✅ **Type Safety**: Consistent response structure
- ✅ **Simplified Frontend**: No need to manage multiple API states
- ✅ **Atomic Data**: All related data fetched together

---

## 🚨 **Error Handling**

### **Listing Not Found**
```json
{
  "meta": {
    "message": "Listing not found",
    "success": false,
    "status": 404
  },
  "data": null
}
```

### **Server Error**
```json
{
  "meta": {
    "message": "Internal server error",
    "success": false, 
    "status": 500
  },
  "data": null
}
```

---

## 📋 **Usage Examples**

### **Frontend Implementation**

```javascript
const fetchPropertyCard = async (listingId) => {
  try {
    const response = await fetch(`/api/v1/listings/${listingId}/card`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    const { data } = await response.json();
    
    // Render property card
    return {
      name: data.name,
      countryCode: extractCountryCode(data),
      area: formatArea(data),
      rooms: formatRooms(data), 
      status: formatStatus(data),
      price: formatPrice(data),
      pricePerSqft: calculatePricePerSqft(data),
      annualIncome: formatCurrency(data.financials?.NOI),
      yield: formatPercentage(data.financials?.net_yield_pct),
      heroImage: data.media?.hero_image
    };
    
  } catch (error) {
    console.error('Failed to fetch property card:', error);
  }
};

// Helper functions
const extractCountryCode = (data) => {
  if (data.type === 'OFF_PLAN') {
    return coordinatesToCountryCode(data.project_details?.geo_point);
  } else {
    return countryNameToCode(data.resale_details?.country);
  }
};

const formatArea = (data) => {
  const sqm = data.type === 'OFF_PLAN' 
    ? data.project_details?.representative_area_sqm
    : data.resale_details?.built_up_area;
  return `${Math.round(sqm * 10.764)} sqft`;
};

const formatRooms = (data) => {
  const rooms = data.type === 'OFF_PLAN'
    ? data.project_details?.representative_bedrooms  
    : data.resale_details?.total_rooms;
  return `${rooms} rooms`;
};

const formatStatus = (data) => {
  return data.type === 'OFF_PLAN' 
    ? `Off-Plan → ${data.project_details?.handover_quarter}`
    : 'Ready to Move';
};
```

---

## 🎯 **Migration Guide**

### **Old Multi-API Approach**
```javascript
// Replace this pattern:
const [listing, financials, typeSpecific] = await Promise.all([
  fetch(`/listings/${id}`),
  fetch(`/listings/${id}/financials`),
  data.type === 'OFF_PLAN' 
    ? fetch(`/offplan-listings/${id}/project`)
    : fetch(`/resale-listings/${id}/specs`)
]);
```

### **New Unified Approach**
```javascript
// With this:
const cardData = await fetch(`/listings/${id}/card`);
```

**This new unified API provides all property card data in a single, efficient call!** 🚀