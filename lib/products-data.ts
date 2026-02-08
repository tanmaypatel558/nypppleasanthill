// Product data for NYP Pleasant Hill
// This file loads all menu items from JSON file

import productsData from '@/data/products.json'

// Load products and categories from JSON
const { products, config, categories } = productsData

// Dynamically export all categories from JSON
// This allows adding new categories without code changes
export const defaultPizzas = products.pizzas || []
export const defaultSalads = products.salads || []
export const defaultSubs = products.subs || []
export const defaultPasta = products.pasta || []
export const defaultAppetizers = products.appetizers || []
export const defaultDesserts = products.desserts || []
export const defaultCalzones = products.calzones || []
export const defaultDrinks = products.drinks || []
export const defaultSlidesItems = products.slidesItems || []
export const defaultSpecials = products.specials || []
export const defaultItalianChickenDinners = products.chickenDinners || []
export const defaultSeafoodDishes = products.seafood || []
export const defaultCatering = products.catering || []
export const defaultWraps = products.wraps || []

// Export categories configuration for dynamic rendering
export const categoryConfig = categories || {}

// Helper function to get all products dynamically
export const getAllProducts = () => products

// Helper function to get products by category key
export const getProductsByCategory = (categoryKey: string) => {
  return products[categoryKey as keyof typeof products] || []
}

// Export configuration options
export const toppingOptions = config.toppingOptions || []
export const toppingPricing = config.toppingPricing || {}
export const sauceOptions = config.sauceOptions || []
export const crustOptions = config.crustOptions || []
export const specialCrustOptions = config.specialCrustOptions || []
export const specialCrustPrice = config.specialCrustPrice || 2.00
export const preparationOptions = config.preparationOptions || []
export const cheeseOptions = config.cheeseOptions || []
export const saladDressingOptions = config.saladDressingOptions || []
export const drinkTypeOptions = config.drinkTypeOptions || {}
export const drinkPricing = config.drinkPricing || {}
export const calzoneFillingOptions = config.calzoneFillingOptions || []
export const sizeTemplates = config.sizeTemplates || {}
export const extrasTemplates = (config as any).extras || {}

// Helper function to resolve sizes for an item
// Supports both sizeTemplate references and inline sizes
export const resolveSizes = (item: any): any[] => {
  if (item.sizes) {
    // If sizes are defined inline, use them
    return item.sizes
  }
  if (item.sizeTemplate && sizeTemplates[item.sizeTemplate as keyof typeof sizeTemplates]) {
    // If sizeTemplate is referenced, get from templates
    return sizeTemplates[item.sizeTemplate as keyof typeof sizeTemplates]
  }
  // Return empty array if no sizes defined
  return []
}

// Legacy exports for backward compatibility
export const pizzaToppingOptions = config.toppingOptions || []
export const buildYourOwnSauceOptions = config.sauceOptions || []
export const pizzaSliceCheeseOptions = config.cheeseOptions || []

export const cheesePricing = {
  "Cheese": { small: 2.00, medium: 2.00, large: 3.00, xlarge: 3.00 }
}

export const freshMozzarellaPricing = {
  "Small/12 inch": 4.00,
  "Medium/14 inch": 4.00,
  "Large/16 inch": 6.00,
  "Extra Large/18 inch": 6.00
}

export const crustSurcharge: Record<string, Record<string, number>> = {
  "Thick": {
    "Small/12 inch": 1.00,
    "Medium/14 inch": 2.00,
    "Large/16 inch": 3.00,
    "Extra Large/18 inch": 4.00,
    "Party Size/20 inch": 5.00
  }
}

export const extraOptions = [
  { name: "Extra Sauce on The Side", price: 0.75 },
  { name: "Side of Ranch Dressing", price: 1.00 },
  { name: "Pesto Drizzle on Top", price: 2.00 }
]

// Legacy empty arrays
export const defaultBurgers: any[] = []
export const burgerAddons: any[] = []
export const burgerCheeseOptions: any[] = []
export const subAddons: any[] = []
