"use client"

import { useState, useEffect, Suspense } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"

import { LogoImage } from "@/components/ui/logo-image"

import { Button } from "@/components/ui/button"

import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"

import { useCartStore } from "@/lib/store"
import { imageConfig } from "@/lib/image-config"
import { toast } from "sonner"
import { useIsMobile } from "@/components/ui/use-mobile"
import { isBefore2PM, isRestaurantOpen } from "@/lib/restaurant-config"
import ItemModal from "@/components/ItemModal"
import PopupModal from "@/components/PopupModal"
import AIButton from "@/components/AIButton"
import Header from "@/components/Header"

// Import product data from lib
import {
  getAllProducts,
  getProductsByCategory,
  categoryConfig,
  toppingOptions,
  toppingPricing,
  sauceOptions,
  crustOptions,
  specialCrustOptions,
  specialCrustPrice,
  preparationOptions,
  cheeseOptions,
  cheesePricing,
  buildYourOwnSauceOptions,
  extraOptions,
  saladDressingOptions
} from "@/lib/products-data"

// Import the unified ProductGrid component
import ProductGrid from "@/components/menu/ProductGrid"





function HomePageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState("pizzas")
  const [selectedPizza, setSelectedPizza] = useState<any>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [hideHeader, setHideHeader] = useState(false)

  // Dynamically get all products from JSON
  const allProducts = getAllProducts()
  
  // Get all category keys from JSON configuration, sorted by order
  const categoryKeys = Object.keys(categoryConfig).sort((a, b) => {
    const orderA = categoryConfig[a as keyof typeof categoryConfig]?.order || 999
    const orderB = categoryConfig[b as keyof typeof categoryConfig]?.order || 999
    return orderA - orderB
  })
  
  // Dynamically create products for all categories
  const categoryProducts: Record<string, any[]> = {}
  categoryKeys.forEach(key => {
    categoryProducts[key] = getProductsByCategory(key) || []
  })

  // Initialize activeTab from URL search params - dynamically check against JSON categories
  useEffect(() => {
    const tabFromUrl = searchParams.get('tab')
    if (tabFromUrl && categoryKeys.includes(tabFromUrl)) {
      setActiveTab(tabFromUrl)
    }
  }, [searchParams])

  // Function to update active tab and URL
  const handleTabChange = (newTab: string) => {
    setActiveTab(newTab)

    // Update URL with new tab parameter
    const params = new URLSearchParams(searchParams.toString())
    params.set('tab', newTab)
    router.push(`/?${params.toString()}`, { scroll: false })
  }

  // Ensure header is always visible on page load and refresh
  useEffect(() => {
    setHideHeader(false)
    // Force header visibility on page load
    const header = document.querySelector('header')
    if (header) {
      header.classList.remove('hidden')
      header.style.transform = 'translateY(0)'
      header.style.opacity = '1'
      header.style.visibility = 'visible'
    }
    
    // Important Notice popup removed
  }, [])


  const { addItem } = useCartStore()
  const [selectedQuantity, setSelectedQuantity] = useState(1)

  // Router and navigation
  const pathname = typeof window !== 'undefined' ? window.location.pathname : ''

  useEffect(() => {
    // Trigger store info slide-in animation after a short delay
    const timer = setTimeout(() => {
      // Animation logic removed since showStoreInfo was unused
    }, 800)

    return () => {
      clearTimeout(timer)
    }
  }, [])

  // New functions for the three buttons
  const handleStartOrder = () => {
    const menuSection = document.getElementById('menu-section')
    if (menuSection) {
      menuSection.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const handleHoursClick = () => {
    setShowHoursPopup(true)
  }

  const handleContactClick = () => {
    setShowContactPopup(true)
  }


  // New state for popups
  const [showHoursPopup, setShowHoursPopup] = useState(false)
  const [showContactPopup, setShowContactPopup] = useState(false)

  // Subs availability (Pacific Time) - locked after 2 PM and only during restaurant hours
  const forceAfter = searchParams.get('forceAfter2pm') === '1'
  const forceBefore = searchParams.get('forceBefore2pm') === '1'
  const subsAvailable = forceBefore ? true : forceAfter ? false : (isBefore2PM() && isRestaurantOpen())

  const handleAddDrink = (drink: any) => {
    try {

      const cartItem = {
        id: Date.now(),
        name: drink.name,
        category: "drink" as const,
        type: "beverage" as const,
        size: "Regular",
        toppings: [] as string[],
        price: drink.basePrice,
        quantity: 1,
        image: drink.image,
        basePrice: drink.basePrice,

      }

      addItem(cartItem)
      toast.success(`${drink.name} added to cart!`)
    } catch (error) {
      console.error("âŒ Error adding drink:", error)
      toast.error("Failed to add item to cart")
    }
  }

  const handleAddItem = (item: any, quantity: number = 1) => {
    const cartItem = {
      ...item,
      id: Date.now(),
      quantity: quantity,
      // Use the calculated price from ItemModal if available, otherwise fall back to base price
      price: item.price || item.basePrice || 0,
    }
    addItem(cartItem)
    toast.success(`${item.name} added to cart!`)
  }

  const handleAddPizzaSlice = (item: any, quantity: number = 1) => {
    const cartItem = {
      ...item,
      id: Date.now(),
      quantity: quantity,
      // Use the calculated price from ItemModal if available, otherwise fall back to base price
      price: item.price || item.basePrice || 0,
    }
    addItem(cartItem)
    toast.success(`${item.name} added to cart!`)
  }


  const handleAddPizza = (item: any, quantity: number = 1) => {
    const cartItem = {
      ...item,
      id: Date.now(),
      quantity: quantity,
      // Use the calculated price from ItemModal if available, otherwise fall back to base price
      price: item.price || item.basePrice || 0,
    }
    addItem(cartItem)
    toast.success(`${item.name} added to cart!`)
  }

  const handleAddCalzoneToCart = (item: any, quantity: number = 1) => {
    const cartItem = {
      ...item,
      id: Date.now(),
      quantity: quantity,
      // Use the calculated price from ItemModal if available, otherwise fall back to base price
      price: item.price || item.basePrice || 0,
    }
    addItem(cartItem)
    toast.success(`${item.name} added to cart!`)
  }

  const openPizzaModal = (pizza: any) => {
    setSelectedPizza(pizza)
    setIsModalOpen(true)
    setHideHeader(true)
  }


  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (showHoursPopup) setShowHoursPopup(false);
        if (showContactPopup) setShowContactPopup(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [showHoursPopup, showContactPopup]);


  const isMobile = useIsMobile()



  // Dynamically filter all categories based on search term
  const filteredCategories: Record<string, any[]> = {}
  categoryKeys.forEach(key => {
    const products = categoryProducts[key] || []
    filteredCategories[key] = products.filter((item: any) => 
      item.available !== false && item.name?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })

  return (
    <div className="min-h-screen bg-white">
      {/* Header - Hidden when modal is open */}
      <Header hideHeader={hideHeader} />

      {/* Hero Banner */}
      <section className="hero-section">
        <video
          className="absolute inset-0 w-full h-full object-cover z-1"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
        >
          <source src="/images/hero/hero.mp4" type="video/mp4" />
        </video>
        <div className="hero-content">
          {/* Hero Logo */}
          <div className="mb-6 flex justify-center">
            <LogoImage
              src={imageConfig.logo.main}
              alt="NYP Pleasant Hill Logo"
              width={200}
              height={80}
              className="hero-logo"
              priority={true}
            />
          </div>
          <h1 className="hero-title">
          New York Pizza and Pasta 
          </h1>
          <p className="hero-subtitle">Pleasant Hill</p>
          <p className="hero-description">
          Authentic New York Style Pizza
          </p>
          <div className="hero-buttons">
            <Button
              onClick={handleStartOrder}
              className="hero-button primary"
            >
              ORDER NOW
            </Button>

            <div className="hero-buttons-row">
              <Button
                onClick={handleHoursClick}
                className="hero-button outline row"
              >
                Hours
              </Button>
              <Link href="/about">
                <Button
                  className="hero-button outline row"
                >
                  About us
                </Button>
              </Link>
              <Button
                onClick={handleContactClick}
                className="hero-button outline row"
              >
                Contact
              </Button>
            </div>
          </div>
        </div>
      </section>



      {/* Search */}
      <section className="py-3 sm:py-4 border-b">
        <div className="container mx-auto px-3 sm:px-4">
          <div className="flex items-center justify-center gap-3 sm:gap-4 mb-3">
            <Input
              type="search"
              placeholder="Search for menu items"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full max-w-md"
            />

          </div>
        </div>
      </section>

      {/* Menu */}
      <section id="menu-section" className="py-0 sm:py-6">
        <div className="container mx-auto px-1 sm:px-4">
          <div className="w-full max-w-full mx-auto">
            <div className="flex justify-center mb-1 sm:mb-6">
              <div className="grid w-full grid-cols-5 md:grid-cols-5 lg:grid-cols-12 gap-1 sm:gap-2 max-w-6xl mx-auto">
                {/* Dynamically generate tab buttons from JSON categories */}
                {categoryKeys.map((categoryKey) => {
                  const categoryInfo = categoryConfig[categoryKey as keyof typeof categoryConfig]
                  const displayName = categoryInfo?.displayName || categoryKey
                  return (
                    <Button
                      key={categoryKey}
                      variant={activeTab === categoryKey ? "default" : "outline"}
                      onClick={() => handleTabChange(categoryKey)}
                      className="text-xs md:text-sm w-full h-10 flex items-center justify-center px-0 border-gray-200 hover:border-gray-300"
                    >
                      {displayName}
                    </Button>
                  )
                })}
              </div>
            </div>

            {/* Dynamically render active tab from JSON categories */}
            {!searchTerm && categoryKeys.map((categoryKey) => {
              if (activeTab === categoryKey) {
                const products = filteredCategories[categoryKey] || []
                return (
                  <ProductGrid
                    key={categoryKey}
                    products={products}
                    onOpenModal={openPizzaModal}
                    searchTerm={searchTerm}
                  />
                )
              }
              return null
            })}

            {/* Global Search Results - Dynamically generated from JSON categories */}
            {searchTerm && (
              <div className="space-y-6 sm:space-y-8 max-w-full mx-auto">
                <h3 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-center text-blue-600">
                  Search Results for "{searchTerm}"
                </h3>

                {/* Dynamically render all categories with search results */}
                {categoryKeys.map((categoryKey) => {
                  const filteredProducts = filteredCategories[categoryKey] || []
                  const categoryInfo = categoryConfig[categoryKey as keyof typeof categoryConfig]
                  const displayName = categoryInfo?.displayName || categoryKey
                  
                  if (filteredProducts.length === 0) return null
                  
                  // Special handling for subs (time-based availability)
                  const isSubs = categoryKey === "subs"
                  
                  return (
                    <div key={categoryKey}>
                      {isSubs ? (
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-xl font-semibold text-gray-700">{displayName}</h4>
                          {(() => {
                            const before2PM = isBefore2PM();
                            return !before2PM ? (
                              <span className="text-sm text-red-600 font-medium bg-red-50 px-3 py-1 rounded-full">
                                Available until 2 PM
                              </span>
                            ) : null;
                          })()}
                        </div>
                      ) : (
                        <h4 className="text-xl font-semibold mb-4 text-gray-700">{displayName}</h4>
                      )}
                      <ProductGrid
                        products={filteredProducts}
                        onOpenModal={openPizzaModal}
                        onAddToCart={categoryKey === "slidesItems" ? handleAddItem : undefined}
                        searchTerm={searchTerm}
                      />
                    </div>
                  )
                })}

                {/* No Results Message - Check all categories dynamically */}
                {categoryKeys.every(key => (filteredCategories[key] || []).length === 0) && (
                  <div className="text-center py-12">
                    <h4 className="text-xl font-semibold text-gray-600 mb-2">No items found</h4>
                    <p className="text-gray-500">Try searching with different keywords</p>
                  </div>
                )}
              </div>
            )}


          </div>
        </div>
      </section>

      {/* Pizza Modal - Using ItemModal Component */}
      {isModalOpen && selectedPizza && (
        <ItemModal
          selectedItem={selectedPizza}
          onAddToCart={(item, quantity) => {
            if (item.category === "pizza-slice") {
              handleAddPizzaSlice(item, quantity)
            } else if (item.category === "pizza") {
              handleAddPizza(item, quantity)
            } else if (item.category === "calzone") {
              handleAddCalzoneToCart(item, quantity)
            } else {
              handleAddItem(item, quantity)
            }
          }}
          onClose={() => {
            setIsModalOpen(false)
            setHideHeader(false)
          }}
        />
      )}

      {/* All inline modal code removed - now using ItemModal component above */}

      {/* Popup Modals */}
      <PopupModal
        type="hours"
        isOpen={showHoursPopup}
        onClose={() => setShowHoursPopup(false)}
      />
      <PopupModal
        type="contact"
        isOpen={showContactPopup}
        onClose={() => setShowContactPopup(false)}
      />
      
      {/* Important Notice Modal removed */}

             {/* AI Button Component */}
       <AIButton isModalOpen={isModalOpen} />



    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white"></div>}>
      <HomePageContent />
    </Suspense>
  );
}
