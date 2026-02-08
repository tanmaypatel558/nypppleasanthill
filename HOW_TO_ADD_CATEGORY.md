# How to Add a New Category and Items

This guide shows you how to add a new category (e.g., "Wraps") and items to your menu system.

## Step 1: Add Category to JSON (`data/products.json`)

Add your new category in the `products` object. Example for "Wraps":

```json
{
  "products": {
    "pizzas": [...],
    "salads": [...],
    // ... other categories ...
    "wraps": [
      {
        "id": 1,
        "name": "Chicken Caesar Wrap",
        "description": "Grilled chicken, romaine lettuce, parmesan cheese, and Caesar dressing wrapped in a flour tortilla.",
        "basePrice": 9.99,
        "category": "wrap",
        "type": "non-vegetarian",
        "image": "/images/wraps/chicken-caesar-wrap.jpg",
        "available": true
      },
      {
        "id": 2,
        "name": "Vegetarian Wrap",
        "description": "Fresh vegetables, hummus, and feta cheese wrapped in a flour tortilla.",
        "basePrice": 8.99,
        "category": "wrap",
        "type": "vegetarian",
        "image": "/images/wraps/vegetarian-wrap.jpg",
        "available": true
      }
    ]
  }
}
```

## Step 2: Export Category in `lib/products-data.ts`

Add the export for your new category:

```typescript
export const defaultWraps = products.wraps || []
```

## Step 3: Update Types (`lib/types.ts`)

Add your category to the CartItem interface:

```typescript
export interface CartItem {
  category: "pizza" | "drink" | "salad" | "sub" | "pasta" | "appetizer" | "dessert" | "gyro" | "calzone" | "slidesItems" | "pizza-slice" | "wrap"
  // ... rest of the interface
}
```

## Step 4: Add to `app/page.tsx`

### 4a. Import the new category:

```typescript
import {
  defaultPizzas,
  defaultSalads,
  // ... other imports ...
  defaultWraps  // Add this
} from "@/lib/products-data"
```

### 4b. Add state:

```typescript
const [wraps, setWraps] = useState<any[]>(defaultWraps)
```

### 4c. Add filtering:

```typescript
const filteredWraps = wraps.filter((wrap) => 
  wrap.name?.toLowerCase().includes(searchTerm.toLowerCase())
)
```

### 4d. Add to tab validation (in useEffect):

```typescript
if (tabFromUrl && ['pizzas', 'appetizers', 'pasta', 'subs', 'salads', 'drinks', 'desserts', 'calzones', 'slidesItems', 'specials', 'chickenDinners', 'seafood', 'catering', 'wraps'].includes(tabFromUrl)) {
  setActiveTab(tabFromUrl)
}
```

### 4e. Add tab button:

```typescript
{/* Wraps */}
<Button
  variant={activeTab === "wraps" ? "default" : "outline"}
  onClick={() => handleTabChange("wraps")}
  className="text-xs md:text-sm w-full h-10 flex items-center justify-center px-0 border-gray-200 hover:border-gray-300"
>
  Wraps
</Button>
```

### 4f. Add rendering for tab view:

```typescript
{activeTab === "wraps" && !searchTerm && (
  <ProductGrid
    products={filteredWraps}
    onOpenModal={openPizzaModal}
    searchTerm={searchTerm}
  />
)}
```

### 4g. Add to search results:

```typescript
{/* Wraps */}
{filteredWraps.length > 0 && (
  <div>
    <h4 className="text-xl font-semibold mb-4 text-gray-700">Wraps</h4>
    <ProductGrid
      products={filteredWraps}
      onOpenModal={openPizzaModal}
      searchTerm={searchTerm}
    />
  </div>
)}
```

### 4h. Add to "No Results" check:

```typescript
{filteredPizzas.length === 0 &&
  filteredDrinks.length === 0 &&
  // ... other categories ...
  filteredWraps.length === 0 && (  // Add this
    <div className="text-center py-12">
      <h4 className="text-xl font-semibold text-gray-600 mb-2">No items found</h4>
      <p className="text-gray-500">Try searching with different keywords</p>
    </div>
  )}
```

## Step 5: Item Configuration Options

### Basic Item Structure:
```json
{
  "id": 1,
  "name": "Item Name",
  "description": "Item description",
  "basePrice": 9.99,
  "category": "wrap",
  "type": "vegetarian" | "non-vegetarian" | "customizable",
  "image": "/images/wraps/item.jpg",
  "available": true
}
```

### Item with Sizes:
```json
{
  "id": 1,
  "name": "Wrap with Sizes",
  "basePrice": 9.99,
  "sizes": [
    { "name": "Regular", "price": 9.99 },
    { "name": "Large", "price": 12.99 }
  ]
}
```

### Item with Toppings Configuration:
```json
{
  "id": 1,
  "name": "Customizable Wrap",
  "toppingConfig": {
    "maxToppings": 5,
    "includedToppings": 2,
    "additionalToppingPrice": 0.75
  }
}
```

### Item with UI Configuration:
```json
{
  "id": 1,
  "name": "Special Wrap",
  "uiConfig": {
    "requiresDrink": false,
    "showToppings": true,
    "showSizeSelector": true,
    "showFlavorSelector": false
  }
}
```

## Summary Checklist

- [ ] Add category array to `data/products.json` under `products`
- [ ] Export category in `lib/products-data.ts`
- [ ] Update `CartItem` type in `lib/types.ts` (if needed)
- [ ] Import category in `app/page.tsx`
- [ ] Add state variable in `app/page.tsx`
- [ ] Add filtering logic in `app/page.tsx`
- [ ] Add to tab validation array
- [ ] Add tab button
- [ ] Add rendering for tab view
- [ ] Add to search results
- [ ] Add to "No Results" check

That's it! Your new category will automatically work with the unified ProductGrid component.
