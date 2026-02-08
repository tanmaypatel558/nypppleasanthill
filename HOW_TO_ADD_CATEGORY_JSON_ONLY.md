# How to Add New Category and Items - JSON Only! 🎉

**Now you can add categories and items **ONLY** by editing the JSON file! No code changes needed!**

## Step 1: Add Category Configuration to JSON

In `data/products.json`, add your category to the `categories` object:

```json
{
  "categories": {
    "pizzas": { "displayName": "Pizza", "order": 1 },
    "calzones": { "displayName": "Calzones", "order": 2 },
    // ... existing categories ...
    "wraps": { "displayName": "Wraps", "order": 14 },
    "soups": { "displayName": "Soups", "order": 15 }  // ← Add your new category here
  }
}
```

**Fields:**
- `displayName`: What shows on the tab button (e.g., "Soups")
- `order`: Tab order (1 = first, 2 = second, etc.)

## Step 2: Add Products Array

Add your products array in the `products` object:

```json
{
  "products": {
    "pizzas": [...],
    "salads": [...],
    // ... existing categories ...
    "soups": [  // ← Add your new category array here
      {
        "id": 1,
        "name": "Tomato Soup",
        "description": "Creamy tomato soup with basil",
        "basePrice": 5.99,
        "category": "soup",
        "type": "vegetarian",
        "image": "/images/soups/tomato-soup.jpg",
        "available": true
      },
      {
        "id": 2,
        "name": "Chicken Noodle Soup",
        "description": "Classic chicken noodle soup",
        "basePrice": 6.99,
        "category": "soup",
        "type": "non-vegetarian",
        "image": "/images/soups/chicken-noodle.jpg",
        "available": true
      }
    ]
  }
}
```

## That's It! 🎉

The system will automatically:
- ✅ Create a tab button with your `displayName`
- ✅ Show all items in that category
- ✅ Include it in search results
- ✅ Handle filtering
- ✅ Render with the unified ProductGrid component

## Item Configuration Options

### Basic Item:
```json
{
  "id": 1,
  "name": "Item Name",
  "description": "Description",
  "basePrice": 9.99,
  "category": "soup",
  "type": "vegetarian",
  "image": "/images/soups/item.jpg",
  "available": true
}
```

### Item with Sizes:
```json
{
  "id": 1,
  "name": "Soup with Sizes",
  "basePrice": 5.99,
  "sizes": [
    { "name": "Small", "price": 5.99 },
    { "name": "Large", "price": 8.99 }
  ]
}
```

### Item with Toppings Configuration:
```json
{
  "id": 1,
  "name": "Customizable Soup",
  "toppingConfig": {
    "maxToppings": 3,
    "includedToppings": 1,
    "additionalToppingPrice": 0.50
  }
}
```

### Item with UI Configuration:
```json
{
  "id": 1,
  "name": "Special Soup",
  "uiConfig": {
    "requiresDrink": false,
    "showToppings": true,
    "showSizeSelector": true,
    "showFlavorSelector": false
  }
}
```

## Example: Adding "Soups" Category

1. **Add to categories:**
```json
"soups": { "displayName": "Soups", "order": 15 }
```

2. **Add products:**
```json
"soups": [
  {
    "id": 1,
    "name": "Tomato Soup",
    "description": "Creamy tomato soup",
    "basePrice": 5.99,
    "category": "soup",
    "type": "vegetarian",
    "image": "/images/soups/tomato.jpg",
    "available": true
  }
]
```

**Done!** The "Soups" tab will appear automatically, and all items will be rendered!
