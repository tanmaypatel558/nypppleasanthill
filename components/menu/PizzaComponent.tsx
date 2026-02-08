"use client"

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ImageWithFallback } from "@/components/ui/image-with-fallback"

interface PizzaComponentProps {
  pizzas: any[]
  onOpenModal: (pizza: any) => void
  searchTerm: string
}

export default function PizzaComponent({
  pizzas,
  onOpenModal,
  searchTerm
}: PizzaComponentProps) {
  
  const filteredPizzas = pizzas.filter((pizza) => 
    pizza.name?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getPriceRange = (item: any) => {
    if (item.sizes && item.sizes.length > 0) {
      const prices = item.sizes.map((size: any) => size.price);
      const minPrice = Math.min(...prices);
      const maxPrice = Math.max(...prices);

      if (minPrice === maxPrice) {
        return `$${Math.floor(minPrice)}`;
      }
      return `$${Math.floor(minPrice)}-$${Math.floor(maxPrice)}`;
    }
    const price = Number(item.basePrice ?? item.price ?? 0);
    return `$${price.toFixed(2)}`;
  };

  const handleCardClick = (pizza: any) => {
    if (pizza.disabled || !pizza.available) {
      return; // Don't open modal if disabled
    }
    onOpenModal(pizza);
  };

  const handleButtonClick = (e: React.MouseEvent, pizza: any) => {
    e.stopPropagation(); // Prevent card click when button is clicked
    if (pizza.disabled || !pizza.available) {
      return; // Don't open modal if disabled
    }
    onOpenModal(pizza);
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4 max-w-7xl mx-auto px-2 md:px-4">
      {filteredPizzas?.map((pizza) => {
        return (
        <Card 
          key={pizza.id} 
          className={`menu-card overflow-hidden transition-shadow flex flex-col h-[420px] md:h-[450px] ${
            pizza.disabled || !pizza.available 
              ? 'opacity-50 cursor-not-allowed bg-gray-100' 
              : 'hover:shadow-lg cursor-pointer'
          }`}
          onClick={() => handleCardClick(pizza)}
        >
          <CardHeader className="p-0 flex-shrink-0">
            <div className="relative">
              <ImageWithFallback
                src={pizza.image || "/img/pizza pic.jpg"}
                alt={pizza.name}
                width={300}
                height={300}
                className="menu-item-image w-full h-48 md:h-56 object-cover"
              />
              {pizza.category === "pizza-slice" ? (
                <Badge className="absolute top-2 right-2 text-xs bg-gray-500 text-white">
                  Slice
                </Badge>
              ) : pizza.disabled || !pizza.available ? (
                <Badge className="absolute top-2 right-2 text-xs bg-red-500 text-white">
                  Unavailable
                </Badge>
              // ) : pizza.type === "vegetarian" ? (
              //   <Badge className="absolute top-2 right-2 text-xs bg-green-500 text-white">
              //     Veg
              //   </Badge>
              ) : null}
              {/* Keep only Veg badge; remove other tags like Featured */}
            </div>
          </CardHeader>
          
          <div className="flex flex-col flex-1">
            <CardContent className="p-3 md:p-4 flex-1 flex flex-col">
              <div className="mb-2">
                <CardTitle className="text-sm md:text-lg leading-tight line-clamp-2">{pizza.name}</CardTitle>
              </div>
              <div className="flex-1">
                <p className="text-xs md:text-sm text-muted-foreground line-clamp-5 leading-relaxed">{pizza.description}</p>
              </div>
            </CardContent>
            
            <CardFooter className="p-3 md:p-4 pt-0 flex items-center justify-between border-t border-gray-100 mt-auto">
              <div className="flex items-center justify-between w-full mt-2 sm:mt-0">
                <span className="text-sm md:text-lg font-bold text-black">{getPriceRange(pizza)}</span>
                <Button 
                  size="sm" 
                  onClick={(e) => handleButtonClick(e, pizza)} 
                  disabled={pizza.disabled || !pizza.available}
                  className={`flex-shrink-0 px-2 md:px-4 py-1.5 md:py-2 h-7 md:h-9 text-xs font-semibold rounded-lg transition-all duration-300 ${
                    pizza.disabled || !pizza.available
                      ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                      : 'bg-black hover:bg-gray-800 text-white shadow-md hover:shadow-lg'
                  }`}
                >
                  <span className={`text-xs font-bold mr-1 ${
                    pizza.disabled || !pizza.available ? 'text-gray-600' : 'text-white'
                  }`}>+</span>
                  <span className={`font-bold ${
                    pizza.disabled || !pizza.available ? 'text-gray-600' : 'text-white'
                  }`}>
                    {pizza.disabled || !pizza.available ? 'Unavailable' : 'Add'}
                  </span>
                </Button>
              </div>
            </CardFooter>
          </div>
        </Card>
        );
      })}
    </div>
  )
}
