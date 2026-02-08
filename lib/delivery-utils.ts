// Delivery utilities for BAP
// Delivery fee zip codes with specific charges
// Any other zip code: Not available for delivery

export interface DeliveryInfo {
  isAvailable: boolean
  deliveryFee: number
  zipCode: string
  message?: string
}

// Delivery zip codes with their specific charges
export const DELIVERY_ZIP_CHARGES: { [key: string]: number } = {
  '94523': 3.99,
  '94553': 5.99,
  '94518': 4.99,
  '94519': 4.99,
  '94520': 4.99,
  '94521': 4.99,
  '94595': 4.99,
  '94596': 4.99,
  '94597': 4.99,
  '94598': 4.99,
  '94549': 5.99,
}

export const DELIVERY_ZIP_CODES = Object.keys(DELIVERY_ZIP_CHARGES)
export const STANDARD_DELIVERY_FEE = 7.99

/**
 * Validates zip code and calculates delivery fee
 * @param zipCode - The zip code to validate
 * @returns DeliveryInfo object with availability and fee
 */
export function calculateDeliveryInfo(zipCode: string): DeliveryInfo {
  // Clean the zip code (remove spaces, dashes, etc.)
  const cleanZipCode = zipCode.replace(/\D/g, '')
  
  // Check if zip code is valid (5 digits)
  if (cleanZipCode.length !== 5) {
    return {
      isAvailable: false,
      deliveryFee: 0,
      zipCode: cleanZipCode,
      message: 'Please enter a valid 5-digit zip code'
    }
  }
  
  // Check if zip code is in delivery area
  if (!DELIVERY_ZIP_CODES.includes(cleanZipCode)) {
    return {
      isAvailable: false,
      deliveryFee: 0,
      zipCode: cleanZipCode,
      message: 'Sorry, we do not deliver to this zip code. Please call us for pickup options.'
    }
  }
  
  // Get the delivery fee for this specific zip code
  const deliveryFee = DELIVERY_ZIP_CHARGES[cleanZipCode] || STANDARD_DELIVERY_FEE
  
  return {
    isAvailable: true,
    deliveryFee: deliveryFee,
    zipCode: cleanZipCode,
    message: 'We offer delivery to this zip code!'
  }
}

/**
 * Formats zip code for display
 * @param zipCode - The zip code to format
 * @returns Formatted zip code string
 */
export function formatZipCode(zipCode: string): string {
  const cleanZipCode = zipCode.replace(/\D/g, '')
  if (cleanZipCode.length === 5) {
    return cleanZipCode
  }
  return zipCode
}

/**
 * Validates if a zip code is in the delivery area
 * @param zipCode - The zip code to check
 * @returns boolean indicating if delivery is available
 */
export function isDeliveryAvailable(zipCode: string): boolean {
  const cleanZipCode = zipCode.replace(/\D/g, '')
  return cleanZipCode.length === 5 && DELIVERY_ZIP_CODES.includes(cleanZipCode)
}
