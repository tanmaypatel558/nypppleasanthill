import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ImageWithFallback } from "@/components/ui/image-with-fallback"

interface BurgerItem {
  id: number,
  name: string,
  description: string,
  basePrice: number,
  category: string,
  type: string,
  image: string,
  available: boolean,
}

type Props = {
  burgers: BurgerItem[],
  searchTerm?: string,
  onOpenModal?: (burger: BurgerItem) => void,
}

export default function BurgersComponent({ burgers, searchTerm = "", onOpenModal }: Props) {
  const filteredBurgers = burgers.filter((burger) =>
    burger.name?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleCardClick = (burger: BurgerItem) => {
    if (!burger.available) return;
    onOpenModal && onOpenModal(burger);
  };

  const handleButtonClick = (e: React.MouseEvent, burger: BurgerItem) => {
    e.stopPropagation();
    if (!burger.available) return;
    onOpenModal && onOpenModal(burger);
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4 max-w-7xl mx-auto px-2 md:px-4">
      {filteredBurgers.map((burger) => (
        <Card
          key={burger.id}
          className={`menu-card overflow-hidden transition-shadow flex flex-col h-[420px] md:h-[450px] ${!burger.available
              ? 'opacity-50 cursor-not-allowed bg-gray-100'
              : 'hover:shadow-lg cursor-pointer'
            }`}
          onClick={() => handleCardClick(burger)}
        >
          <CardHeader className="p-0 flex-shrink-0">
            <div className="relative">
              <ImageWithFallback
                src={burger.image || "/images/placeholders/placeholder-8.jpg"}
                alt={burger.name}
                width={300}
                height={300}
                className="menu-item-image w-full h-48 md:h-56 object-cover"
              />
              {!burger.available ? (
                <Badge className="absolute top-2 right-2 text-xs bg-red-500 text-white">
                  Unavailable
                </Badge>
              // ) : burger.type === "vegetarian" ? (
              //   <Badge className="absolute top-2 right-2 text-xs bg-green-500 text-white">
              //     Veg
              //   </Badge>
              ) : null}
            </div>
          </CardHeader>
          <div className="flex flex-col flex-1">
            <CardContent className="p-3 md:p-4 flex-1 flex flex-col">
              <div className="mb-2">
                <CardTitle className="text-sm md:text-lg leading-tight line-clamp-2">{burger.name}</CardTitle>
              </div>
              <div className="flex-1">
                <p className="text-xs md:text-sm text-muted-foreground line-clamp-5 leading-relaxed">{burger.description}</p>
              </div>
            </CardContent>
            <CardFooter className="p-3 md:p-4 pt-0 flex items-center justify-between border-t border-gray-100 mt-auto">
              <div className="flex items-center justify-between w-full mt-2 sm:mt-0">
                <span className="text-sm md:text-lg font-bold text-black">${burger.basePrice.toFixed(2)}</span>
                {onOpenModal && (
                  <Button
                    size="sm"
                    onClick={(e) => handleButtonClick(e, burger)}
                    disabled={!burger.available}
                    className={`flex-shrink-0 px-2 md:px-4 py-1.5 md:py-2 h-7 md:h-9 text-xs font-semibold rounded-lg transition-all duration-300 ${!burger.available
                        ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                        : 'bg-black hover:bg-gray-800 text-white shadow-md hover:shadow-lg'
                      }`}
                  >
                    <span className={`text-xs font-bold mr-1 ${!burger.available ? 'text-gray-600' : 'text-white'}`}>+</span>
                    <span className={`font-bold ${!burger.available ? 'text-gray-600' : 'text-white'}`}>
                      {!burger.available ? 'Unavailable' : 'Add'}
                    </span>
                  </Button>
                )}
              </div>
            </CardFooter>
          </div>
        </Card>
      ))}
    </div>
  )
}
