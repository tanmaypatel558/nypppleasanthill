"use client"

import Link from "next/link"
import { ShoppingCart, MapPin } from "lucide-react"
import { LogoImage } from "@/components/ui/logo-image"
import { useCartStore } from "@/lib/store"
import { imageConfig } from "@/lib/image-config"
import { useState, useEffect } from "react"

interface HeaderProps {
  hideHeader: boolean
}

export default function Header({ hideHeader }: HeaderProps) {
  const { items } = useCartStore()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Calculate cart items only after component is mounted to prevent hydration mismatch
  const cartItems = mounted ? items.reduce((total, item) => total + item.quantity, 0) : 0

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 w-full border-b bg-white shadow-sm ${hideHeader ? 'header-hidden' : ''}`}>
      <div className="container mx-auto flex h-16 items-center justify-between px-3 sm:px-4">
        <div className="flex items-center space-x-2 sm:space-x-3 flex-1 min-w-0">
          <div className="flex items-center flex-shrink-0 ml-[-12px]">
            <Link href="/" className="cursor-pointer">
              <LogoImage
                src={imageConfig.logo.main}
                alt="NYP Pleasant Hill Logo"
                width={68}
                height={28}
                className="header-logo hover:scale-105 transition-transform duration-200 sm:w-[60px] sm:h-[50px]"
                priority={true}
              />
            </Link>
          </div>
          <div className="flex items-center space-x-2 text-xs sm:text-sm text-gray-600 min-w-0 flex-1">
            <MapPin className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0 text-gray-500 hover:text-blue-600 transition-colors duration-200" />
            <a
              href="https://www.google.com/maps/search/?api=1&query=1649%20Contra%20Costa%20Blvd%2C%20Pleasant%20Hill%2C%20CA%2094523"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-blue-600 transition-colors duration-200 cursor-pointer hover:underline text-xs sm:text-sm truncate"
            >
              <span className="text-xs sm:text-sm truncate">1649 Contra Costa Blvd Pleasant Hill, CA - 94523</span>
            </a>
          </div>
        </div>
        <div className="flex items-center space-x-2 sm:space-x-4 flex-shrink-0">
          {/* Cart button - Icon only, fully responsive */}
          <button
            onClick={() => window.location.href = '/cart'}
            className="relative bg-white hover:bg-gray-50 hover:scale-105 transition-all duration-200 header-cart-btn border border-gray-300 rounded-lg p-2 flex items-center justify-center"
            aria-label="Shopping Cart"
          >
            <ShoppingCart className="h-5 w-5 sm:h-6 sm:w-6 hover:rotate-12 transition-transform duration-200 text-black" />
            <div className={`absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center min-w-[20px] transition-opacity duration-200 ${mounted && cartItems > 0 ? 'opacity-100' : 'opacity-0'}`}>
              <span>{mounted ? cartItems : 0}</span>
            </div>
          </button>
        </div>
      </div>
    </header>
  )
}
