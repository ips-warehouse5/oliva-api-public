/**
 * Property calculation utilities for area conversions and derived values
 */

/**
 * Convert square meters to square feet
 * @param sqm - Area in square meters
 * @returns Area in square feet
 */
export const sqmToSqft = (sqm: number): number => {
  if (!sqm || sqm <= 0) return 0;
  return Number((sqm * 10.764).toFixed(2));
};

/**
 * Convert square feet to square meters
 * @param sqft - Area in square feet
 * @returns Area in square meters
 */
export const sqftToSqm = (sqft: number): number => {
  if (!sqft || sqft <= 0) return 0;
  return Number((sqft / 10.764).toFixed(2));
};

/**
 * Calculate price per square foot
 * @param price - Total property price
 * @param area_sqm - Area in square meters
 * @returns Price per square foot
 */
export const calculatePricePerSqft = (price: number, area_sqm: number): number => {
  if (!price || !area_sqm || price <= 0 || area_sqm <= 0) return 0;
  const area_sqft = sqmToSqft(area_sqm);
  return Number((price / area_sqft).toFixed(0));
};

/**
 * Calculate price per square meter
 * @param price - Total property price
 * @param area_sqm - Area in square meters
 * @returns Price per square meter
 */
export const calculatePricePerSqm = (price: number, area_sqm: number): number => {
  if (!price || !area_sqm || price <= 0 || area_sqm <= 0) return 0;
  return Number((price / area_sqm).toFixed(0));
};

/**
 * Add calculated fields to property details
 * @param propertyDetails - Property details object
 * @returns Property details with calculated fields added
 */
export const addCalculatedFields = (propertyDetails: any) => {
  if (!propertyDetails) return propertyDetails;

  const calculatedFields: any = {};

  // Add area conversions
  if (propertyDetails.area_sqm) {
    calculatedFields.area_sqft = sqmToSqft(Number(propertyDetails.area_sqm));
  }

  // Add price calculations
  if (propertyDetails.price && propertyDetails.area_sqm) {
    const price = Number(propertyDetails.price);
    const area_sqm = Number(propertyDetails.area_sqm);
    
    calculatedFields.price_per_sqft = calculatePricePerSqft(price, area_sqm);
    calculatedFields.price_per_sqm = calculatePricePerSqm(price, area_sqm);
  }

  return {
    ...propertyDetails,
    ...calculatedFields
  };
};

/**
 * Format display values for frontend
 * @param propertyDetails - Property details with calculated fields
 * @param currency - Currency symbol (default: '$')
 * @returns Formatted display strings
 */
export const formatDisplayValues = (propertyDetails: any, currency: string = '$') => {
  if (!propertyDetails) return {};

  const formatNumber = (num: number): string => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const displayValues: any = {};

  // Format area display
  if (propertyDetails.area_sqft) {
    displayValues.area_display = `${formatNumber(propertyDetails.area_sqft)} sqft`;
  }

  // Format price display
  if (propertyDetails.price) {
    displayValues.price_display = `${currency}${formatNumber(Number(propertyDetails.price))}`;
  }

  // Format price per sqft display
  if (propertyDetails.price_per_sqft) {
    displayValues.price_per_sqft_display = `${currency}${formatNumber(propertyDetails.price_per_sqft)}/sqft`;
  }

  // Format rooms display
  if (propertyDetails.total_rooms) {
    displayValues.rooms_display = `${propertyDetails.total_rooms} rooms`;
  }

  // Format bedrooms display
  if (propertyDetails.bedrooms) {
    displayValues.bedrooms_display = `${propertyDetails.bedrooms} bed`;
  }

  return displayValues;
};

/**
 * Format financial display values
 * @param financials - Financial data object
 * @param currency - Currency symbol (default: '$')
 * @returns Formatted financial display strings
 */
export const formatFinancialDisplayValues = (financials: any, currency: string = '$') => {
  if (!financials) return {};

  const formatNumber = (num: number): string => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const displayValues: any = {};

  // Format NOI display
  if (financials.NOI) {
    displayValues.annual_income_display = `${currency}${formatNumber(Number(financials.NOI))}`;
  }

  // Format yield display
  if (financials.net_yield_pct) {
    displayValues.net_yield_display = `${Number(financials.net_yield_pct).toFixed(1)}%`;
  }

  // Format cash flow display
  if (financials.cash_flow) {
    displayValues.cash_flow_display = `${currency}${formatNumber(Number(financials.cash_flow))}`;
  }

  // Format ROI display
  if (financials.ROI_pct) {
    displayValues.roi_display = `${Number(financials.ROI_pct).toFixed(1)}%`;
  }

  return displayValues;
};