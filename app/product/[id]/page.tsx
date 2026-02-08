"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { X, Plus, Minus } from "lucide-react"
import { ImageWithFallback } from "@/components/ui/image-with-fallback"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useCartStore } from "@/lib/store"
import { toast } from "sonner"

// Product data - you can move this to lib/data.ts later
const products: any[] = [

]

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const { addItem } = useCartStore()
  const [quantity, setQuantity] = useState(1)
  const [selectedSize, setSelectedSize] = useState<any>(null)
  const [specialInstructions, setSpecialInstructions] = useState("")

  const product = products.find(p => p.id === parseInt(params.id))

  useEffect(() => {
    if (product && product.sizes && product.sizes.length > 0) {
      setSelectedSize(product.sizes[0])
    }
  }, [product])

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Product not found</h1>
          <Link href="/" className="text-blue-600 hover:underline">
            Return to menu
          </Link>
        </div>
      </div>
    )
  }

  const handleAddToCart = () => {
    if (!selectedSize) {
      toast.error("Please select a size")
      return
    }

    addItem({
      id: product.id,
      name: product.name,
      category: product.category || "pizza", // Default to pizza if not specified
      price: selectedSize.price,
      quantity: quantity,
      size: selectedSize.name,
      image: product.image,
      type: product.type,
      specialInstructions: specialInstructions.trim() || undefined
    })

    toast.success("Added to cart!")
  }

  const increaseQuantity = () => setQuantity(prev => prev + 1)
  const decreaseQuantity = () => setQuantity(prev => prev > 1 ? prev - 1 : 1)

  return (
    <div className="min-h-screen bg-white">
      {/* Header Banner */}
      <div className="- text-white p-4 relative">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold bg-red text-center flex-1">
            {product.name}
          </h1>
          <button
            onClick={() => router.back()}
            className="text-white hover:text-gray-200"
          >
            <X size={24} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-4 space-y-6 product-page-content">
        {/* Food Image */}
        <div className="relative">
          <div className="relative w-full h-64 rounded-lg overflow-hidden">
            <ImageWithFallback
              src={product.image}
              alt={product.name}
              fill
              className="object-cover"
              fallbackSrc="/placeholder.jpg"
            />
          </div>
          {/* Dietary Badge */}
          {/* {product.type === "vegetarian" && (
            <div className="absolute top-2 right-2">
              <Badge className="bg-green-600 text-white text-xs px-2 py-1 rounded">
                Veg
              </Badge>
            </div>
          )} */}
        </div>

        {/* Description Box */}
        <div className="bg-gray-100 rounded-lg p-4">
          <p className="text-gray-700 text-sm leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Choose Your Size */}
        <div className="space-y-3">
          <h2 className="text-red-600 font-semibold text-lg">Choose Your Size</h2>
          <div className="space-y-2">
            {product.sizes?.map((size: any, index: number) => (
              <button
                key={index}
                onClick={() => setSelectedSize(size)}
                className={`w-full p-4 border rounded-lg text-left transition-colors ${selectedSize?.name === size.name
                    ? 'border-red-500 bg-red-50'
                    : 'border-gray-300 hover:border-gray-400'
                  }`}
              >
                <div className="flex justify-between items-center">
                  <span className="font-medium">{size.name}</span>
                  <span className="text-black font-bold">${size.price}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Pick Your Sauce - Empty for lunch special */}
        <div className="space-y-3">
          <h2 className="text-red-600 font-semibold text-lg">Pick Your Sauce</h2>
          <div className="bg-gray-50 rounded-lg p-4 text-gray-500 text-sm">
            No sauce options available for this item
          </div>
        </div>

        {/* Special Instructions */}
        <div className="space-y-3">
          <h2 className="text-red-600 font-semibold text-lg">Special Instructions</h2>
          <textarea
            value={specialInstructions}
            onChange={(e) => setSpecialInstructions(e.target.value)}
            placeholder="Any special requests or instructions (optional)..."
            className="w-full p-3 border border-gray-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            rows={3}
          />
        </div>

        {/* Bottom Section with Quantity and Add to Cart */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 z-50 shadow-lg product-page-bottom-bar">
          <div className="flex items-center justify-between max-w-md mx-auto">
            {/* Quantity Selector */}
            <div className="flex items-center space-x-3">
              <button
                onClick={decreaseQuantity}
                className="w-12 h-12 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
              >
                <Minus size={20} />
              </button>
              <span className="text-xl font-semibold min-w-[2.5rem] text-center">
                {quantity}
              </span>
              <button
                onClick={increaseQuantity}
                className="w-12 h-12 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
              >
                <Plus size={50} />
              </button>
            </div>

            {/* Add to Cart Button */}
            <Button
              onClick={handleAddToCart}
              className="bg-gradient-to-r from-red-600 to-orange-500 text-white px-8 py-6 rounded-lg font-semibold hover:from-red-700 hover:to-orange-600 transition-all shadow-lg h-16 text-lg add-to-cart-btn bg-black"
            >
              +  Add to cart
            </Button>
          </div>
        </div>

        {/* Spacer to prevent content from being hidden behind fixed bottom bar */}
        <div className="h-24"></div>
      </div>
    </div>
  )
}
