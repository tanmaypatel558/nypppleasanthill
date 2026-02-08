"use client"

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Utensils } from "lucide-react"
import { ImageWithFallback } from "@/components/ui/image-with-fallback"

interface ProductGridProps {
  products: any[]
  onOpenModal: (product: any) => void
  onAddToCart?: (product: any) => void
  searchTerm: string
}

export default function ProductGrid({
  products,
  onOpenModal,
  onAddToCart,
  searchTerm
}: ProductGridProps) {
  // Filter products based on search term
  const filteredProducts = products.filter((product) =>
    product.name?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Get price display for a product
  const getPriceRange = (item: any) => {
    if (item.sizes && item.sizes.length > 0) {
      const prices = item.sizes.map((size: any) => size.price)
      const minPrice = Math.min(...prices)
      const maxPrice = Math.max(...prices)

      if (minPrice === maxPrice) {
        return `$${Math.floor(minPrice)}`
      }
      return `$${Math.floor(minPrice)}-$${Math.floor(maxPrice)}`
    }
    const price = Number(item.basePrice ?? item.price ?? 0)
    return `$${price.toFixed(2)}`
  }

  // Handle card click
  const handleCardClick = (product: any) => {
    if (product.disabled || !product.available) {
      return // Don't open modal if disabled
    }
    onOpenModal(product)
  }

  // Handle button click
  const handleButtonClick = (e: React.MouseEvent, product: any) => {
    e.stopPropagation() // Prevent card click when button is clicked
    
    if (product.disabled || !product.available) {
      return // Don't open modal if disabled
    }
    
    // If onAddToCart is provided, add directly to cart, otherwise open modal
    if (onAddToCart) {
      onAddToCart(product)
    } else {
      onOpenModal(product)
    }
  }

  // Get badge for product
  const getBadge = (product: any) => {
    if (product.category === "pizza-slice") {
      return <Badge className="absolute top-2 right-2 text-xs bg-gray-500 text-white">Slice</Badge>
    }
    if (product.disabled || !product.available) {
      return <Badge className="absolute top-2 right-2 text-xs bg-red-500 text-white">Unavailable</Badge>
    }
    return null
  }

  // Get default image based on category
  const getDefaultImage = (category: string) => {
    const defaults: Record<string, string> = {
      pizza: "/img/pizza pic.jpg",
      pasta: "/images/placeholders/default-food.jpeg",
      sub: "/images/placeholders/default-food.jpeg",
      salad: "/images/placeholders/default-food.jpeg",
      appetizer: "/images/placeholders/default-food.jpeg",
      dessert: "/images/placeholders/default-food.jpeg",
      drink: "/images/placeholders/default-food.jpeg",
      calzone: "/images/placeholders/default-food.jpeg",
      slidesItems: "/images/placeholders/default-food.jpeg",
      special: "/images/placeholders/default-food.jpeg",
      chickenDinners: "/images/placeholders/default-food.jpeg",
      seafood: "/images/placeholders/default-food.jpeg",
      catering: "/images/placeholders/default-food.jpeg"
    }
    return defaults[category] || "/images/placeholders/default-food.jpeg"
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4 max-w-7xl mx-auto px-2 md:px-4">
      {filteredProducts?.map((product) => {
        const isDisabled = product.disabled || !product.available
        
        return (
          <Card
            key={product.id}
            className={`menu-card overflow-hidden transition-shadow flex flex-col h-[420px] md:h-[450px] ${
              isDisabled
                ? 'opacity-50 cursor-not-allowed bg-gray-100'
                : 'hover:shadow-lg cursor-pointer'
            }`}
            onClick={() => handleCardClick(product)}
          >
            <CardHeader className="p-0 flex-shrink-0">
              <div className="relative w-full h-48 md:h-56 bg-gray-100">
                {product.image ? (
                  <ImageWithFallback
                    src={product.image}
                    alt={product.name}
                    width={640}
                    height={360}
                    className="w-full h-48 md:h-56 object-cover"
                  />
                ) : (
                  <div className="w-full h-48 md:h-56 bg-white flex items-center justify-center">
                    <Utensils className="w-12 h-12 text-gray-300" />
                  </div>
                )}
                {getBadge(product)}
                {product.icon && (
                  <div className="absolute top-2 left-2 bg-white rounded-full p-2 shadow-md border border-gray-200">
                    <span className="text-xl">{product.icon}</span>
                  </div>
                )}
              </div>
            </CardHeader>

            <div className="flex flex-col flex-1">
              <CardContent className="p-3 md:p-4 flex-1 flex flex-col">
                <div className="mb-2">
                  <CardTitle className="text-sm md:text-lg leading-tight line-clamp-2">
                    {product.name}
                  </CardTitle>
                </div>
                <div className="flex-1">
                  <p className="text-xs md:text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                    {product.description}
                  </p>
                </div>
              </CardContent>

              <CardFooter className="p-3 md:p-4 pt-0 flex items-center justify-between border-t border-gray-100 mt-auto">
                <div className="flex items-center justify-between w-full mt-2 sm:mt-0">
                  <span className="text-sm md:text-lg font-bold text-black">
                    {getPriceRange(product)}
                  </span>
                  <Button
                    size="sm"
                    onClick={(e) => handleButtonClick(e, product)}
                    disabled={isDisabled}
                    className={`flex-shrink-0 px-2 md:px-4 py-1.5 md:py-2 h-7 md:h-9 text-xs font-semibold rounded-lg transition-all duration-300 ${
                      isDisabled
                        ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                        : 'bg-black hover:bg-gray-800 text-white shadow-md hover:shadow-lg'
                    }`}
                  >
                    <span className={`text-xs font-bold mr-1 ${
                      isDisabled ? 'text-gray-600' : 'text-white'
                    }`}>+</span>
                    <span className={`font-bold ${
                      isDisabled ? 'text-gray-600' : 'text-white'
                    }`}>
                      {isDisabled ? 'Unavailable' : 'Add'}
                    </span>
                  </Button>
                </div>
              </CardFooter>
            </div>
          </Card>
        )
      })}
    </div>
  )
}
