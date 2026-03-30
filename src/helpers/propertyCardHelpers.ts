/**
 * Property Card Display Helpers
 * Utilities for formatting property data for card display
 */

// Country name to country code mapping
const COUNTRY_CODE_MAP: Record<string, string> = {
  "United Arab Emirates": "AE",
  "United States": "US",
  "United Kingdom": "GB",
  "Saudi Arabia": "SA",
  "Singapore": "SG",
  "Malaysia": "MY",
  "Thailand": "TH",
  "Egypt": "EG",
  "Turkey": "TR",
  "India": "IN"
};

/**
 * Convert country name to country code
 */
export const getCountryCode = (countryName: string): string => {
  if (!countryName) return "";
  return COUNTRY_CODE_MAP[countryName] || countryName.substring(0, 2).toUpperCase();
};

/**
 * Convert square meters to square feet
 */
export const convertSqmToSqft = (sqm: number): number => {
  if (!sqm || sqm <= 0) return 0;
  return Math.round(sqm * 10.764);
};

/**
 * Format area for display
 */
export const formatAreaDisplay = (sqm: number): string => {
  const sqft = convertSqmToSqft(sqm);
  return `${sqft} sqft`;
};

/**
 * Calculate total rooms from bedrooms
 */
export const calculateTotalRooms = (bedrooms: number): number => {
  if (!bedrooms || bedrooms <= 0) return 1;
  return bedrooms + 1; // Add 1 living room
};

/**
 * Format room count for display
 */
export const formatRoomDisplay = (bedrooms: number, totalRooms?: number): string => {
  const rooms = totalRooms || calculateTotalRooms(bedrooms);
  return `${rooms} rooms`;
};

/**
 * Calculate price per square foot
 */
export const calculatePricePerSqft = (price: number, areaSqm: number): number => {
  if (!price || !areaSqm || areaSqm <= 0) return 0;
  const areaSqft = convertSqmToSqft(areaSqm);
  return Math.round(price / areaSqft);
};

/**
 * Format price for display
 */
export const formatPriceDisplay = (price: number, currency: string = "USD"): string => {
  if (!price) return "$0";
  
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  
  return formatter.format(price);
};

/**
 * Format price per sqft for display
 */
export const formatPricePerSqftDisplay = (pricePerSqft: number, currency: string = "USD"): string => {
  if (!pricePerSqft) return "$0/sqft";
  return `${formatPriceDisplay(pricePerSqft, currency)}/sqft`;
};

/**
 * Format financial metrics
 */
export const formatFinancialMetric = (value: number, type: "currency" | "percentage"): string => {
  if (!value) return type === "currency" ? "$0" : "0%";
  
  if (type === "currency") {
    return formatPriceDisplay(value);
  } else {
    return `${value}%`;
  }
};

/**
 * Main property card formatter for Off-Plan properties
 */
export const formatOffPlanPropertyCard = (data: {
  listing: any;
  address?: any;
  project?: any;
  financials?: any;
  media?: any;
}) => {
  const { listing, address, project, financials, media } = data;
  
  return {
    id: listing.id,
    name: listing.name,
    type: listing.type,
    
    // Location
    country_code: getCountryCode(address?.country),
    city: address?.city,
    district: address?.district,
    
    // Property specs (from project representative fields)
    area_sqft: convertSqmToSqft(project?.representative_area_sqm || 0),
    area_display: formatAreaDisplay(project?.representative_area_sqm || 0),
    total_rooms: calculateTotalRooms(project?.representative_bedrooms || 0),
    room_display: formatRoomDisplay(project?.representative_bedrooms || 0),
    
    // Pricing
    price: project?.starting_price || 0,
    price_display: formatPriceDisplay(project?.starting_price || 0, project?.price_currency),
    price_per_sqft: calculatePricePerSqft(project?.starting_price || 0, project?.representative_area_sqm || 0),
    price_per_sqft_display: formatPricePerSqftDisplay(
      calculatePricePerSqft(project?.starting_price || 0, project?.representative_area_sqm || 0), 
      project?.price_currency
    ),
    
    // Off-plan specific
    handover_quarter: project?.handover_quarter,
    handover_date: project?.handover_date,
    developer_name: project?.developer_name,
    construction_status: project?.construction_status,
    
    // Investment metrics
    annual_net_income: financials?.NOI || 0,
    annual_net_income_display: formatPriceDisplay(financials?.NOI || 0),
    net_yield_pct: financials?.net_yield_pct || 0,
    net_yield_display: formatFinancialMetric(financials?.net_yield_pct || 0, "percentage"),
    
    // Media
    hero_image: media?.photos?.[0] || null,
    total_images: media?.photos?.length || 0,
  };
};

/**
 * Main property card formatter for Resale properties
 */
export const formatResalePropertyCard = (data: {
  listing: any;
  address?: any;
  details?: any;
  financials?: any;
  media?: any;
}) => {
  const { listing, address, details, financials, media } = data;
  
  return {
    id: listing.id,
    name: listing.name,
    type: listing.type,
    
    // Location
    country_code: getCountryCode(details?.country || address?.country),
    city: details?.city || address?.city,
    district: details?.district || address?.district,
    
    // Property specs
    area_sqft: convertSqmToSqft(details?.built_up_area || 0),
    area_display: formatAreaDisplay(details?.built_up_area || 0),
    total_rooms: details?.total_rooms || calculateTotalRooms(details?.beds || 0),
    room_display: formatRoomDisplay(details?.beds || 0, details?.total_rooms),
    
    // Pricing
    price: details?.property_price || 0,
    price_display: formatPriceDisplay(details?.property_price || 0, details?.price_currency),
    price_per_sqft: calculatePricePerSqft(details?.property_price || 0, details?.built_up_area || 0),
    price_per_sqft_display: formatPricePerSqftDisplay(
      calculatePricePerSqft(details?.property_price || 0, details?.built_up_area || 0), 
      details?.price_currency
    ),
    
    // Investment metrics
    annual_net_income: financials?.NOI || 0,
    annual_net_income_display: formatPriceDisplay(financials?.NOI || 0),
    net_yield_pct: financials?.net_yield_pct || 0,
    net_yield_display: formatFinancialMetric(financials?.net_yield_pct || 0, "percentage"),
    
    // Media
    hero_image: media?.photos?.[0] || null,
    total_images: media?.photos?.length || 0,
  };
};

/**
 * Universal property card formatter (detects type automatically)
 */
export const formatPropertyCard = (data: {
  listing: any;
  address?: any;
  project?: any;
  details?: any;
  financials?: any;
  media?: any;
}) => {
  const { listing } = data;
  
  if (listing.type === "OFF_PLAN") {
    return formatOffPlanPropertyCard(data);
  } else if (listing.type === "RESALE") {
    return formatResalePropertyCard(data);
  } else {
    throw new Error(`Unsupported listing type: ${listing.type}`);
  }
};