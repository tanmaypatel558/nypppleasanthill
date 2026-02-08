// Centralized image configuration for NYP Pleasant Hill
// All images are now organized in category-based folders

export const imageConfig = {
  // Logo Images
  logo: {
    main: '/images/logo/nyphill-new.png',
    avif: '/images/logo/nyphill-new.png',
    fallback: '/images/placeholders/placeholder-logo.png',
    placeholder: '/images/placeholders/placeholder-logo.png'
  },

  // Hero Images
  hero: {
    backgroundVideo: 'https://videos.pexels.com/video-files/3196001/3196001-uhd_2560_1440_25fps.mp4'
  },

  // Pizza Images
  pizza: {
    // Main pizza images (using fallbacks for now since Dropbox links expired)
    bigAppleSpecialty: '/images/pizza/pizza-fallback.jpg',
    cheeseSlice: '/images/pizza/pizza-fallback.jpg',
    pepperoni: '/images/pizza/pizza-fallback.jpg',
    createYourOwn: '/images/pizza/pizza-fallback.jpg',
    whitePizza: '/images/pizza/pizza-fallback.jpg',
    meatLovers: '/images/pizza/pizza-fallback.jpg',
    combination: '/images/pizza/pizza-fallback.jpg',
    greekSupreme: '/images/pizza/pizza-fallback.jpg',
    garlicChicken: '/images/pizza/pizza-fallback.jpg',
    newYorkMargherita: '/images/pizza/pizza-fallback.jpg',
    greekSupremeAlt: '/images/pizza/pizza-fallback.jpg',
    bbqChicken: '/images/pizza/pizza-fallback.jpg',
    pestoChicken: '/images/pizza/pizza-fallback.jpg',
    raysSpecial: '/images/pizza/pizza-fallback.jpg',
    hawaiian: '/images/pizza/pizza-fallback.jpg',

    // Fallback images
    fallback: '/images/pizza/pizza-fallback.jpg',
    fallback2: '/images/pizza/pizza-fallback-2.jpg'
  },

  // Salad Images
  salad: {
    greek: '/images/salad/greek-salad.jpg',
    caesar: '/images/salad/caesar-salad.jpg',
    fallback: '/images/pizza/pizza-fallback.jpg' // Using pizza fallback for now
  },

  // Sub/Sandwich Images
  subs: {
    chickenPesto: '/images/subs/chicken-pesto-sub.jpg',
    meatball: '/images/subs/meatball-sub.jpg',
    chickenParmigiana: '/images/subs/chicken-parmigiana-sub.jpg',
    italian: '/images/subs/italian-sub.jpg',
    italianAlt: '/images/subs/italian-sub-alt.jpg',
    fallback: '/images/placeholders/generic-food-4.jpg'
  },

  // Pasta Images
  pasta: {
    chickenTikka: '/images/pasta/chicken-tikka-pasta.jpg',
    chickenParmigiana: '/images/pasta/chicken-parmigiana-pasta.jpg',
    fallback: '/images/placeholders/generic-food-5.jpg'
  },

  // Appetizer Images
  appetizers: {
    bbqWings: '/images/appetizers/bbq-wings.jpg',
    buffaloWings: '/images/appetizers/buffalo-wings.jpg',
    garlicParmesanBread: '/images/appetizers/garlic-parmesan-bread-twists.jpg',
    cheeseGarlicBread: '/images/appetizers/cheese-garlic-bread.jpg',
    creamyGarlicBread: '/images/appetizers/creamy-garlic-bread.jpg',
    fallback: '/images/placeholders/generic-food-4.jpg'
  },

  // Dessert Images
  desserts: {
    cannoli: '/images/desserts/cannoli.jpg',
    chocolateChipCookie: '/images/desserts/chocolate-chip-cookie-pizza.jpg',
    browniePizza: '/images/desserts/brownie-pizza.jpg',
    fallback: '/images/placeholders/generic-food-4.jpg'
  },

  // Gyro Images
  gyros: {
    greekChicken: '/images/gyros/greek-chicken-gyro.jpg',
    beefLamb: '/images/gyros/beef-lamb-gyro.jpg',
    generic: '/images/gyros/generic-gyro.jpg',
    fallback: '/images/placeholders/generic-food-4.jpg'
  },

  // Drink Images
  drinks: {
    drink1: '/images/drinks/drink-1.jpg',
    drink2: '/images/drinks/drink-2.jpg',
    drink3: '/images/drinks/drink-3.jpg',
    drink4: '/images/drinks/drink-4.jpg',
    orangeSoda: '/images/drinks/orange-soda.jpg',
    rootBeer: '/images/drinks/root-beer.jpg',
    sodaJars: '/images/drinks/soda-jars.jpg',
    sprite: '/images/drinks/sprite.jpg',
    cocaCola: '/images/drinks/coca-cola.jpg',
    rootBeerCreamSoda: '/images/drinks/root-beer-cream-soda.jpg',
    sunkistCan: '/images/drinks/Sunkist Can.jpg',
    genericDrink1: '/images/drinks/generic-drink-1.jpg',
    genericDrink2: '/images/drinks/generic-drink-2.jpg',
    fallback: '/images/placeholders/generic-food-6.jpg'
  },

  // Calzone Images
  calzone: {
    main: '/images/calzone/calzone-new.jpg',
    fallback: '/images/calzone/calzone-new.jpg'
  },

  // Placeholder Images
  placeholders: {
    generic: '/images/placeholders/placeholder.jpg',
    user: '/images/placeholders/placeholder-user.jpg',
    logo: '/images/placeholders/placeholder-logo.png',
    store: '/images/placeholders/store-image.jpg',
    genericFood1: '/images/placeholders/generic-food-1.jpg',
    genericFood2: '/images/placeholders/generic-food-2.jpg',
    genericFood3: '/images/placeholders/generic-food-3.jpg',
    genericFood4: '/images/placeholders/generic-food-4.jpg',
    genericFood5: '/images/placeholders/generic-food-5.jpg',
    genericFood7: '/images/placeholders/generic-food-7.jpg'
  }
};

// Helper function to get image path with fallback
export function getImagePath(category: string, itemName?: string, fallback?: string): string {
  const categoryImages = imageConfig[category as keyof typeof imageConfig];

  if (!categoryImages) {
    return fallback || imageConfig.placeholders.generic;
  }

  if (itemName && categoryImages[itemName as keyof typeof categoryImages]) {
    return categoryImages[itemName as keyof typeof categoryImages] as string;
  }

  if (categoryImages && 'fallback' in categoryImages && categoryImages.fallback) {
    return categoryImages.fallback as string;
  }

  return fallback || imageConfig.placeholders.generic;
}

// Helper function to get fallback image for category
export function getCategoryFallback(category: string): string {
  const categoryImages = imageConfig[category as keyof typeof imageConfig];

  if (categoryImages && 'fallback' in categoryImages && categoryImages.fallback) {
    return categoryImages.fallback as string;
  }

  return imageConfig.placeholders.generic;
}

// Product image mapping (for backward compatibility)
export const productImages = {
  // Pizza products
  'Create Your Own Pizza': imageConfig.pizza.createYourOwn,
  'White Pizza': imageConfig.pizza.whitePizza,
  'Meat Lover\'s Pizza': imageConfig.pizza.meatLovers,
  'Combination Pizza': imageConfig.pizza.combination,
  'Greek Supreme Pizza': imageConfig.pizza.greekSupreme,
  'Garlic Chicken Pizza': imageConfig.pizza.garlicChicken,
  'New York Margherita': imageConfig.pizza.newYorkMargherita,
  'BBQ Chicken Pizza': imageConfig.pizza.bbqChicken,
  'Pesto Chicken Pizza': imageConfig.pizza.pestoChicken,
  'Ray\'s Special': imageConfig.pizza.raysSpecial,
  'Hawaiian Pizza': imageConfig.pizza.hawaiian,

  // Salad products
  'Greek Salad': imageConfig.salad.greek,
  'Caesar Salad': imageConfig.salad.caesar,

  // Sub products
  'Chicken Pesto Sandwich': imageConfig.subs.chickenPesto,
  'Meatball Sub': imageConfig.subs.meatball,
  'Chicken Parmigiana Sub': imageConfig.subs.chickenParmigiana,
  'Italian Sub': imageConfig.subs.italian,

  // Pasta products
  'Chicken Tikka Pasta': imageConfig.pasta.chickenTikka,
  'Chicken Parmigiana Pasta': imageConfig.pasta.chickenParmigiana,

  // Appetizer products
  'BBQ Wings': imageConfig.appetizers.bbqWings,
  'Buffalo Wings': imageConfig.appetizers.buffaloWings,
  'Garlic Parmesan Bread Twists': imageConfig.appetizers.garlicParmesanBread,
  'Cheese Garlic Bread': imageConfig.appetizers.cheeseGarlicBread,
  'Creamy Garlic Bread': imageConfig.appetizers.creamyGarlicBread,

  // Dessert products
  'Cannoli': imageConfig.desserts.cannoli,
  'Chocolate Chip Cookie Pizza': imageConfig.desserts.chocolateChipCookie,
  'Brownie Pizza': imageConfig.desserts.browniePizza,

  // Gyro products
  'Greek Chicken Gyro': imageConfig.gyros.greekChicken,
  'Beef and Lamb Gyro': imageConfig.gyros.beefLamb,
  'Gyro': imageConfig.gyros.generic,

  // Calzone products
  'Calzone': imageConfig.calzone.main
};

// Helper function to get product image
export function getProductImage(productName: string): string {
  return productImages[productName as keyof typeof productImages] || imageConfig.placeholders.generic;
}
