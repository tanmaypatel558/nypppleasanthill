"use client"

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ImageWithFallback } from "@/components/ui/image-with-fallback"

interface PastaComponentProps {
  pasta: any[]
  onOpenModal: (pasta: any) => void
  searchTerm: string
}

export default function PastaComponent({
  pasta,
  onOpenModal,
  searchTerm
}: PastaComponentProps) {

  const filteredPasta = pasta.filter((pastaItem) =>
    pastaItem.name?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getPriceRange = (item: any) => {
    const price = Number(item.basePrice ?? item.price ?? 0);
    return `$${price.toFixed(2)}`;
  };

  const handleCardClick = (pastaItem: any) => {
    onOpenModal(pastaItem);
  };

  const handleButtonClick = (e: React.MouseEvent, pastaItem: any) => {
    e.stopPropagation(); // Prevent card click when button is clicked
    onOpenModal(pastaItem);
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4 max-w-7xl mx-auto px-2 md:px-4">
      {filteredPasta?.map((pastaItem) => (
        <Card 
          key={pastaItem.id} 
          className="menu-card overflow-hidden hover:shadow-lg transition-shadow flex flex-col h-[420px] md:h-[450px] cursor-pointer"
          onClick={() => handleCardClick(pastaItem)}
        >
          <CardHeader className="p-0 flex-shrink-0">
            <div className="relative">
              <ImageWithFallback
                src={pastaItem.image || "/images/placeholders/default-food.jpeg"}
                alt={pastaItem.name}
                width={300}
                height={300}
                className="menu-item-image w-full h-48 md:h-56 object-cover"
              />
            </div>
          </CardHeader>

          <div className="flex flex-col flex-1">
            <CardContent className="p-3 md:p-4 flex-1 flex flex-col">
              <div className="mb-2">
                <CardTitle className="text-sm md:text-lg leading-tight line-clamp-2">{pastaItem.name}</CardTitle>
              </div>
              <div className="flex-1">
                <p className="text-xs md:text-sm text-muted-foreground line-clamp-3 leading-relaxed">{pastaItem.description}</p>
              </div>
            </CardContent>

            <CardFooter className="p-3 md:p-4 pt-0 flex items-center justify-between border-t border-gray-100 mt-auto">
              <div className="flex items-center justify-between w-full mt-2 sm:mt-0">
                <span className="text-sm md:text-lg font-bold text-black">{getPriceRange(pastaItem)}</span>
                <Button
                  size="sm"
                  onClick={(e) => handleButtonClick(e, pastaItem)}
                  className="flex-shrink-0 bg-black hover:bg-gray-800 text-white px-2 md:px-4 py-1.5 md:py-2 h-7 md:h-9 text-xs font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
                >
                  <span className="text-xs font-bold mr-1 text-white">+</span>
                  <span className="font-bold text-white">Add</span>
                </Button>
              </div>
            </CardFooter>
          </div>
        </Card>
      ))}
    </div>
  )
}
