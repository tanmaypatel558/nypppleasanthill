'use client'

import Image from "next/image"
import { useRouter } from "next/navigation"
import { X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { useEffect, useState } from "react"
import {
  buildYourOwnSauceOptions,
  crustOptions,
  specialCrustOptions,
  specialCrustPrice,
  cheeseOptions,
  pizzaSliceCheeseOptions,
  preparationOptions,
  cheesePricing,
  toppingOptions,
  pizzaToppingOptions,
  toppingPricing,
  freshMozzarellaPricing,
  extraOptions,
  saladDressingOptions,
  calzoneFillingOptions,
  burgerAddons,
  burgerCheeseOptions,
  subAddons,
  crustSurcharge,
  defaultDrinks,
  drinkTypeOptions,
  drinkPricing,
  resolveSizes,
  extrasTemplates,
} from "@/lib/products-data"

type ToppingApplication = 'left' | 'right' | 'whole'

interface ItemModalProps {
  selectedItem: any
  isEditMode?: boolean
  onSaveEdit?: (updatedItem: any) => void
  onAddToCart: (item: any, quantity: number) => void
  onClose: () => void
}

export default function ItemModal(props: ItemModalProps) {
  const {
    selectedItem,
    isEditMode = false,
    onSaveEdit,
    onAddToCart,
    onClose,
  } = props

  const router = useRouter()

  // Internal state management
  const [selectedSize, setSelectedSize] = useState<string>("")
  const [selectedFlavor, setSelectedFlavor] = useState<string>("")
  const [selectedSauce, setSelectedSauce] = useState<string>("House Mix Red Sauce")
  const [selectedCrust, setSelectedCrust] = useState<string>("Regular")
  const [selectedPreparation, setSelectedPreparation] = useState<string>("Regular Cook")
  const [selectedCheese, setSelectedCheese] = useState<string>("Shredded Mozzarella")
  const [selectedToppings, setSelectedToppings] = useState<string[]>([])
  const [selectedDressing, setSelectedDressing] = useState<string>("")
  const [selectedQuantity, setSelectedQuantity] = useState<number>(1)
  const [specialInstructions, setSpecialInstructions] = useState<string>("")
  const [toppingApplication, setToppingApplication] = useState<{ [key: string]: 'left' | 'right' | 'whole' }>({})
  const [orderAsSlice, setOrderAsSlice] = useState<boolean>(false)
  const [selectedBurgerCheese, setSelectedBurgerCheese] = useState<string>("");
  const [selectedBurgerAddons, setSelectedBurgerAddons] = useState<string[]>([]);
  const [selectedBurgerSauces, setSelectedBurgerSauces] = useState<{ [s: string]: boolean }>({ Mayo: false, Mustard: false, Ketchup: false });
  const [selectedSubAddons, setSelectedSubAddons] = useState<string[]>([])
  const [selectedSubSauce, setSelectedSubSauce] = useState<string>("No Sauce")
  // Generic extras/addons state - works for wraps and any category
  const [selectedExtras, setSelectedExtras] = useState<string[]>([])
  const [extraMeatballCount, setExtraMeatballCount] = useState<number>(0)
  const [extraChickenCount, setExtraChickenCount] = useState<number>(0)
  const [selectedSpecialDrink, setSelectedSpecialDrink] = useState<string>("")
  const [selectedDrinkType, setSelectedDrinkType] = useState<string>("")
  const [familySpecialToppings, setFamilySpecialToppings] = useState<{ pizzaOne: string[]; pizzaTwo: string[] }>({ pizzaOne: [], pizzaTwo: [] })
  const [selectedRavioliType, setSelectedRavioliType] = useState<string>("")

  // Helper functions - defined early so they can be used in useEffect hooks
  const isPizza = () => selectedItem?.category === "pizza"
  const isPizzaSlice = () => selectedItem?.category === "pizza-slice"
  const isBuildYourOwnOrSpecialty = () => selectedItem?.category === "pizza"
  const isSpecialtyPizza = () => {
    const specialtyPizzas = [
      "White Truffle Pizza", "Meat Lover's Pizza", "Combination Pizza", "Greek Supreme Pizza",
      "Garlic Chicken Pizza", "New York Margherita Pizza", "New York White Pizza",
      "Barbeque Chicken Pizza", "Hawaiian Pizza", "Pesto Chicken Pizza", "Ray's Special", "Vegetarian Pizza"
    ]
    return selectedItem?.name && specialtyPizzas.includes(selectedItem.name)
  }
  const isCalzone = () => selectedItem?.category === "calzone"
  const isSalad = () => selectedItem?.category === "salad"
  const isAppetizer = () => selectedItem?.category === "appetizer"
  const isGyro = () => selectedItem?.category === "gyro"
  const isPasta = () => selectedItem?.category === "pasta"
  const isSub = () => selectedItem?.category === "sub"
  const isSides = () => selectedItem?.category === "slidesItems"
  const isDrink = () => selectedItem?.category === "drink"
  const isBurger = () => selectedItem?.category === "burger"
  const isWrap = () => selectedItem?.category === "wrap"
  const isSpecial = () => selectedItem?.category === "special"
  const isCatering = () => selectedItem?.category === "catering"
  const isSoup = () => selectedItem?.category === "soup"
  const isFamilySpecial = () => {
    // Check if item has isFamilySpecial flag in toppingConfig
    const toppingConfig = (selectedItem as any)?.toppingConfig
    if (toppingConfig?.isFamilySpecial) {
      return true
    }
    // Fallback to name check for backward compatibility
    return selectedItem?.name === "Family Special — Two Mediums" || selectedItem?.name === "Family Special — Two Larges"
  }

  // Helper functions to check UI configuration from JSON
  const getUiConfig = () => (selectedItem as any)?.uiConfig || {}
  const requiresDrink = () => getUiConfig().requiresDrink === true
  const showToppings = () => getUiConfig().showToppings !== false // Default to true if not specified
  const showFlavorSelector = () => getUiConfig().showFlavorSelector === true
  const showSizeSelector = () => getUiConfig().showSizeSelector !== false // Default to true if sizes exist

  // DATA-DRIVEN HELPERS: Check actual data properties instead of category names
  // These allow ANY category to use sizes, toppings, flavors, etc. just by adding them to products.json
  
  // Check if item has sizes (from sizes array or sizeTemplate)
  const hasSizes = () => {
    if (!selectedItem) return false
    const uiConfig = getUiConfig()
    // If showSizeSelector is explicitly false, don't show sizes
    if (uiConfig.showSizeSelector === false) return false
    // Otherwise, show sizes if they exist
    return itemSizes.length > 0
  }

  // Check if item has toppings configuration
  const hasToppings = () => {
    if (!selectedItem) return false
    const uiConfig = getUiConfig()
    // If showToppings is explicitly false, don't show toppings
    if (uiConfig.showToppings === false) return false
    // Show toppings if toppingConfig exists OR if it's a pizza (backward compatibility)
    return (selectedItem as any)?.toppingConfig !== undefined || isPizza() || isPizzaSlice()
  }

  // Check if item has flavors
  const hasFlavors = () => {
    if (!selectedItem) return false
    const uiConfig = getUiConfig()
    // If showFlavorSelector is explicitly true, show it
    if (uiConfig.showFlavorSelector === true) return true
    // Otherwise, show flavors if they exist in the item
    return Array.isArray((selectedItem as any)?.flavors) && (selectedItem as any).flavors.length > 0
  }

  // Check if item has extras/addons (data-driven)
  const hasExtras = () => {
    if (!selectedItem) return false
    const uiConfig = getUiConfig()
    // If showExtras is explicitly false, don't show extras
    if (uiConfig.showExtras === false) return false
    
    // Check for extrasTemplate (like sizeTemplate)
    const extrasTemplate = (selectedItem as any)?.extrasTemplate
    if (extrasTemplate && extrasTemplates[extrasTemplate]) {
      return extrasTemplates[extrasTemplate].length > 0
    }
    
    // Fallback to inline extras array
    return Array.isArray((selectedItem as any)?.extras) && (selectedItem as any).extras.length > 0
  }

  // Get extras for current item - supports both inline extras and extrasTemplate from config
  const getExtras = () => {
    if (!selectedItem) return []
    
    // Check if item has extrasTemplate (like sizeTemplate)
    const extrasTemplate = (selectedItem as any)?.extrasTemplate
    if (extrasTemplate && extrasTemplates[extrasTemplate]) {
      return extrasTemplates[extrasTemplate] || []
    }
    
    // Fallback to inline extras array
    return (selectedItem as any)?.extras || []
  }

  // Get price for an extra based on selected size (supports size-based pricing)
  const getExtraPrice = (extra: any) => {
    if (!extra) return 0
    
    // If extra has size-based pricing (sizePricing object)
    if (extra.sizePricing && selectedSize) {
      // Find matching size price
      const sizePrice = extra.sizePricing[selectedSize]
      if (sizePrice !== undefined) return sizePrice
    }
    
    // Fallback to fixed price
    return extra.price || 0
  }
  const isCombo1 = () => {
    const uiConfig = getUiConfig()
    return uiConfig.requiresDrink && !uiConfig.showFlavorSelector && selectedItem?.name === "Combo 1"
  }
  const isCombo2 = () => {
    const uiConfig = getUiConfig()
    return uiConfig.requiresDrink && uiConfig.showFlavorSelector && selectedItem?.name === "Combo 2"
  }
  const isPickupSpecial = () => {
    const uiConfig = getUiConfig()
    return uiConfig.showSizeSelector && selectedItem?.name === "Pickup Special"
  }
  const isSpecialtyPizza6Toppings = () => {
    const toppingConfig = (selectedItem as any)?.toppingConfig
    return toppingConfig?.maxToppings === 6 && selectedItem?.name === "Specialty Pizza (up to 6 toppings)"
  }
  const isLargeOneToppingSoda = () => {
    const uiConfig = getUiConfig()
    return uiConfig.requiresDrink && uiConfig.defaultDrinkSize === "2liter" && selectedItem?.name === "Large 16 inch One Topping + 2 Liter Soda"
  }
  const isSpaghettiChoice = () => selectedItem?.name?.toLowerCase().includes("spaghetti with choice of sauce")
  const isRavioliChoice = () => selectedItem?.name?.toLowerCase().includes("ravioli with choice of sauce")
  const isToastedRavioli = () => selectedItem?.name?.toLowerCase().includes("toasted") && selectedItem?.name?.toLowerCase().includes("ravioli")

  // Resolve sizes from template or inline definition
  const itemSizes = selectedItem ? resolveSizes(selectedItem) : []

  // Options arrays - defined early so they can be used in useEffect hooks
  const spaghettiSauceOptions = ["Marinara", "Bolognese", "Pesto", "Pomodoro", "Alfredo", "Tomato béchamel"]
  // Default ravioli type options; can be overridden by product-config (fillingsOptions)
  const defaultRavioliTypeOptions = ["Cheese", "Meat"]
  const ravioliTypeOptions = selectedItem?.fillingsOptions && selectedItem.fillingsOptions.length > 0
    ? selectedItem.fillingsOptions
    : defaultRavioliTypeOptions
  const subSauceOptions = ["No Sauce", "Marinara Sauce", "Meat Sauce"]

  // Initialize state with selectedItem values when in edit mode
  useEffect(() => {
    if (isEditMode && selectedItem) {
      setSelectedSize(selectedItem.size || "")
      setSelectedFlavor(selectedItem.flavor || "")
      setSelectedSauce(selectedItem.sauce || "House Mix Red Sauce")
      setSelectedCrust(selectedItem.crust || "Regular")
      setSelectedPreparation(selectedItem.preparation || "Regular Cook")
      setSelectedCheese(selectedItem.cheese || "Shredded Mozzarella")
      setSelectedToppings(selectedItem.toppings || [])
      setSelectedExtras(selectedItem.extras || [])
      setSelectedDressing(selectedItem.dressing || "")
      setSelectedQuantity(selectedItem.quantity || 1)
      setSpecialInstructions(selectedItem.specialInstructions || "")
      setToppingApplication(selectedItem.toppingApplication || {})
      setSelectedBurgerCheese(selectedItem.cheese || "");
      setSelectedBurgerAddons(selectedItem.addons || []);
      setSelectedBurgerSauces(selectedItem.sauces || { Mayo: false, Mustard: false, Ketchup: false });
      setSelectedSubAddons(selectedItem.addons || [])
      setSelectedSubSauce(selectedItem.sauce || "No Sauce")
      setSelectedExtras(selectedItem.extras || [])
      setOrderAsSlice(Boolean(selectedItem.orderAsSlice))
      setExtraMeatballCount(selectedItem.extraMeatball || 0)
      setExtraChickenCount(selectedItem.extraChicken || 0)
      setSelectedSpecialDrink(selectedItem.specialDrink || selectedItem.drink || "")
      if (isSpaghettiChoice()) {
        setSelectedSauce(selectedItem.sauce || spaghettiSauceOptions[0])
      }
      if (isRavioliChoice()) {
        setSelectedSauce(selectedItem.sauce || spaghettiSauceOptions[0])
        setSelectedRavioliType(
          selectedItem.pastaType || selectedItem.ravioliType || selectedItem.pastaSelection || ravioliTypeOptions[0]
        )
      } else {
        setSelectedRavioliType("")
      }
      if (isFamilySpecial()) {
        const hasStructuredFamilyToppings = Boolean(selectedItem.familyToppings && (
          Array.isArray(selectedItem.familyToppings.pizzaOne) || Array.isArray(selectedItem.familyToppings.pizza1)
        ))
        const existingToppings = selectedItem.toppings || []
        const pizzaOne = hasStructuredFamilyToppings
          ? (selectedItem.familyToppings?.pizzaOne || selectedItem.familyToppings?.pizza1 || [])
          : existingToppings.slice(0, 3)
        const pizzaTwo = hasStructuredFamilyToppings
          ? (selectedItem.familyToppings?.pizzaTwo || selectedItem.familyToppings?.pizza2 || [])
          : existingToppings.slice(3, 6)
        setFamilySpecialToppings({ pizzaOne, pizzaTwo })
        setSelectedToppings([...(pizzaOne || []), ...(pizzaTwo || [])])
      } else {
        setFamilySpecialToppings({ pizzaOne: [], pizzaTwo: [] })
      }
    } else {
      // Reset counts when opening a new item (not in edit mode)
      setExtraMeatballCount(0)
      setExtraChickenCount(0)
      setSelectedSpecialDrink("")
      setFamilySpecialToppings({ pizzaOne: [], pizzaTwo: [] })
      setSelectedRavioliType("")
      setSelectedExtras([]) // Reset extras when opening new item
    }
  }, [isEditMode, selectedItem])


  // Set default size for ANY item with sizes when not in edit mode
  // Works for catering, soups, or any category that has sizes
  useEffect(() => {
    if (!isEditMode && hasSizes() && !selectedSize) {
      // For catering, prefer "Half Tray" if available
      if (isCatering()) {
        const halfTray = itemSizes.find((size: any) => size.name === "Half Tray")
        if (halfTray) {
          setSelectedSize("Half Tray")
          return
        }
      }
      // Otherwise, use the first available size
      if (itemSizes[0]) {
        setSelectedSize(itemSizes[0].name)
      }
    }
  }, [selectedItem, isEditMode, itemSizes])

  useEffect(() => {
    if (!isEditMode && selectedItem?.name === "Build Your Own Pizza") {
      setSelectedSauce("Red sauce")
    }
  }, [selectedItem, isEditMode])

  useEffect(() => {
    if (!isEditMode && selectedItem?.name === "Large 16 inch One Topping + 2 Liter Soda") {
      setSelectedSpecialDrink("2 Liter")
      setSelectedDrinkType("Coke")
    }
    // Initialize defaults from uiConfig
    if (!isEditMode && selectedItem) {
      const uiConfig = getUiConfig()
      if (uiConfig.defaultDrinkSize) {
        setSelectedSpecialDrink(uiConfig.defaultDrinkSize)
      }
      if (uiConfig.defaultDrinkType) {
        setSelectedDrinkType(uiConfig.defaultDrinkType)
      }
      if (uiConfig.defaultFlavor) {
        setSelectedFlavor(uiConfig.defaultFlavor)
      }
    }
  }, [selectedItem, isEditMode])

  useEffect(() => {
    if (!isEditMode && isPasta()) {
      if (isSpaghettiChoice()) {
        setSelectedSauce((prev) => (spaghettiSauceOptions.includes(prev) ? prev : spaghettiSauceOptions[0]))
      }
      if (isRavioliChoice()) {
        setSelectedSauce((prev) => (spaghettiSauceOptions.includes(prev) ? prev : spaghettiSauceOptions[0]))
        setSelectedRavioliType((prev) => (prev || ravioliTypeOptions[0]))
      } else {
        setSelectedRavioliType("")
      }
    }
    if (!isEditMode && isToastedRavioli()) {
      setSelectedRavioliType((prev) => (prev || ravioliTypeOptions[0]))
    }
    if (!isEditMode && isSub()) {
      setSelectedSubSauce("No Sauce")
    }
    if (!isEditMode && isDrink()) {
      // Auto-set size based on drink item name
      if (selectedItem?.name === "12 oz Drink") {
        setSelectedSize("12 oz")
        setSelectedDrinkType("")
      } else if (selectedItem?.name === "2 Liter Drink") {
        setSelectedSize("2 Liter")
        setSelectedDrinkType("")
      }
    }
  }, [selectedItem, isEditMode])

  // Cheese options based on item type
  const displayCheeseOptions = isPizzaSlice() ? pizzaSliceCheeseOptions : cheeseOptions

  const handleToppingToggle = (topping: string) => {
    setSelectedToppings(prev => {
      if (prev.includes(topping)) {
        const newToppings = prev.filter(t => t !== topping)
        const newApplication = { ...toppingApplication }
        delete newApplication[topping]
        setToppingApplication(newApplication)
        return newToppings
      } else {
        // Check maxToppings from product configuration
        const toppingConfig = (selectedItem as any)?.toppingConfig
        if (toppingConfig?.maxToppings !== null && toppingConfig?.maxToppings !== undefined) {
          if (prev.length >= toppingConfig.maxToppings) {
            toast.error(`Maximum ${toppingConfig.maxToppings} topping${toppingConfig.maxToppings > 1 ? 's' : ''} allowed`)
            return prev
          }
        }
        setToppingApplication(prev => ({ ...prev, [topping]: 'whole' }))
        return [...prev, topping]
      }
    })
  }

  const handleToppingApplication = (topping: string, application: 'left' | 'right' | 'whole') => {
    setToppingApplication(prev => ({ ...prev, [topping]: application }))
  }

  const handleExtraToggle = (extra: string) => {
    setSelectedExtras(prev =>
      prev.includes(extra)
        ? prev.filter(e => e !== extra)
        : [...prev, extra]
    )
  }

  const handleFamilyToppingToggle = (pizza: 'pizzaOne' | 'pizzaTwo', topping: string) => {
    setFamilySpecialToppings((prev) => {
      const current = prev[pizza]
      let updated: string[]

      if (current.includes(topping)) {
        updated = current.filter((t) => t !== topping)
      } else {
        // Check maxToppings from product configuration
        const toppingConfig = (selectedItem as any)?.toppingConfig
        const maxToppings = toppingConfig?.maxToppings ?? 3 // Default to 3 for family specials
        if (current.length >= maxToppings) {
          toast.error(`You can choose up to ${maxToppings} topping${maxToppings > 1 ? 's' : ''} per pizza`)
          return prev
        }
        updated = [...current, topping]
      }

      const next = { ...prev, [pizza]: updated }
      setSelectedToppings([...(next.pizzaOne || []), ...(next.pizzaTwo || [])])
      return next
    })
  }

  const calculateTotalPrice = () => {
    if (!selectedItem) return 0

    let basePrice = 0

    if (isPizzaSlice()) {
      // For pizza slices, use the selected flavor price
      const selectedFlavorData = selectedItem.flavors?.find((flavor: any) => flavor.name === selectedFlavor)
      basePrice = selectedFlavorData?.price || selectedItem.basePrice || 0
    } else if (isPizza()) {
      // For pizzas, use slice price when toggled, otherwise selected size price
      if (orderAsSlice) {
        basePrice = Number(selectedItem.slicePrice || 0)
      } else {
        const selectedSizeData = itemSizes.find((size: any) => size.name === selectedSize)
        basePrice = selectedSizeData?.price || selectedItem.basePrice || 0
      }
    } else if (isBurger()) {
      basePrice = selectedItem.basePrice || 0;
      let addonsCost = selectedBurgerAddons.reduce((t, a) => {
        const found = burgerAddons.find(opt => opt.name === a);
        return t + (found ? found.price : 0);
      }, 0);
      return basePrice + addonsCost;
    } else if (isSub()) {
      basePrice = selectedItem.basePrice || 0
      const addonsCost = selectedSubAddons.reduce((total, name) => {
        const found = subAddons.find(a => a.name === name)
        return total + (found?.price || 0)
      }, 0)
      return basePrice + addonsCost
    } else if (isPasta()) {
      // For pasta items, use base price
      basePrice = selectedItem.basePrice || 0
      // Add extra meatball and chicken costs
      const extraMeatballCost = extraMeatballCount * 2.50
      const extraChickenCost = extraChickenCount * 2.50
      return basePrice + extraMeatballCost + extraChickenCost
    }
    else if (isCalzone()) {
      // For calzones, use selected size price
      if (itemSizes.length > 0) {
        const selectedSizeData = itemSizes.find((size: any) => size.name === selectedSize)
        basePrice = selectedSizeData?.price || selectedItem.basePrice || 0
      } else {
        basePrice = selectedItem.basePrice || 0
      }
    }
    else if (isSpecial()) {
      if (itemSizes.length > 0) {
        const selectedSizeData = itemSizes.find((size: any) => size.name === selectedSize)
        if (selectedSizeData) {
          basePrice = selectedSizeData.price
        } else {
          basePrice = selectedItem.basePrice || itemSizes[0]?.price || 0
        }
      } else {
        basePrice = selectedItem.basePrice || 0
      }
    }
    else if (isCatering()) {
      // For catering items, use selected size price (Half Tray or Full Tray)
      if (itemSizes.length > 0) {
        const selectedSizeData = itemSizes.find((size: any) => size.name === selectedSize)
        basePrice = selectedSizeData?.price || selectedItem.basePrice || 0
      } else {
        basePrice = selectedItem.basePrice || 0
      }
    }
    else if (isDrink()) {
      // For drinks, use selected size price
      if (selectedSize === "12 oz") {
        basePrice = drinkPricing["12oz"]
      } else if (selectedSize === "2 Liter") {
        basePrice = drinkPricing["2liter"]
      } else {
        basePrice = selectedItem.basePrice || 0
      }
    }
    else {
      // GENERIC FALLBACK: For ANY item with sizes (soups, etc.), use selected size price
      // This makes it work automatically for any category just by adding sizes to products.json
      if (hasSizes() && selectedSize) {
        const selectedSizeData = itemSizes.find((size: any) => size.name === selectedSize)
        basePrice = selectedSizeData?.price || selectedItem.basePrice || 0
      } else {
        // For other items without sizes, use base price
        basePrice = selectedItem.basePrice || 0
      }
    }

    let toppingCost = 0
    if (isPizzaSlice()) {
      // Pizza slices use configured slice topping pricing
      const sliceToppingPrice = (toppingPricing['Slice' as keyof typeof toppingPricing] as number) || 0.50
      toppingCost = selectedToppings.length * sliceToppingPrice
    } else if (isPizza()) {
      // Pizzas use size-based topping pricing with portion multipliers
      toppingCost = selectedToppings.reduce((total, topping) => {
        let baseToppingPrice = orderAsSlice
          ? (toppingPricing['Slice' as keyof typeof toppingPricing] as number) || 0.50
          : toppingPricing[selectedSize as keyof typeof toppingPricing] || 1.50

        const portion = toppingApplication[topping] || 'whole'
        const portionMultiplier = (portion === 'left' || portion === 'right') ? 0.5 : 1
        return total + (baseToppingPrice * portionMultiplier)
      }, 0)
    } else if (isCalzone()) {
      // Calzones: additional toppings are $2 each
      // The base calzone already includes some fillings, so we charge $2 for each additional topping
      toppingCost = selectedToppings.length * 2.00
    } else if (isSpecial() || hasToppings()) {
      // Use toppingConfig from JSON if available (works for wraps, specials, and any category with toppingConfig)
      const toppingConfig = (selectedItem as any)?.toppingConfig
      
      if (toppingConfig) {
        // Use JSON configuration for pricing
        // Check if item has special combo 2 logic (Build Your Own vs Specialty flavors)
        if (toppingConfig.buildYourOwnIncludedToppings !== undefined) {
          // Combo 2 has special logic: Build Your Own vs Specialty flavors
          const sliceToppingPrice = toppingConfig.specialtyToppingPrice || 0.50
          const isBuildYourOwnFlavor = selectedFlavor === "Build Your Own"
          const includedToppings = isBuildYourOwnFlavor 
            ? (toppingConfig.buildYourOwnIncludedToppings || 4)
            : 0
          const chargeableToppings = Math.max(0, selectedToppings.length - includedToppings)
          toppingCost = chargeableToppings * sliceToppingPrice
        } else {
          // Standard logic: included toppings are free, additional ones cost extra
          const includedToppings = toppingConfig.includedToppings || 0
          const additionalToppings = Math.max(0, selectedToppings.length - includedToppings)
          toppingCost = additionalToppings * (toppingConfig.additionalToppingPrice || 0)
        }
      } else {
        // Fallback to hardcoded logic for backward compatibility (only if no toppingConfig)
        if (!toppingConfig) {
          if (selectedItem.name === "Pickup Special") {
            const additionalToppings = Math.max(0, selectedToppings.length - 1)
            toppingCost = additionalToppings * 3.00
          } else if (selectedItem.name === "Combo 1") {
            const additionalToppings = Math.max(0, selectedToppings.length - 1)
            toppingCost = additionalToppings * 1.00
          } else if (selectedItem.name === "Combo 2") {
            const sliceToppingPrice = (toppingPricing['Slice' as keyof typeof toppingPricing] as number) || 0.50
            const isBuildYourOwnFlavor = selectedFlavor === "Build Your Own"
            let chargeableToppings = 0
            if (isBuildYourOwnFlavor) {
              chargeableToppings = Math.max(0, selectedToppings.length - 4)
            } else {
              chargeableToppings = selectedToppings.length
            }
            toppingCost = chargeableToppings * sliceToppingPrice
          } else if (selectedItem.name === "Large 16 inch One Topping + 2 Liter Soda") {
            const additionalToppings = Math.max(0, selectedToppings.length - 1)
            toppingCost = additionalToppings * 1.00
          } else if (selectedItem.name === "18\" Extra Large — Up to Three Toppings") {
            toppingCost = 0
          } else if (selectedItem.name === "Specialty Pizza (up to 6 toppings)") {
            toppingCost = 0
          } else if (isFamilySpecial()) {
            toppingCost = 0
          } else if (selectedItem.name === "Pizza & Wings") {
            toppingCost = 0
          } else if (selectedItem.type === "pizza") {
            if (selectedSize) {
              const baseToppingPrice = toppingPricing[selectedSize as keyof typeof toppingPricing] || 1.50
              toppingCost = selectedToppings.reduce((total, topping) => {
                const portion = toppingApplication[topping] || 'whole'
                const portionMultiplier = (portion === 'left' || portion === 'right') ? 0.5 : 1
                return total + (baseToppingPrice * portionMultiplier)
              }, 0)
            }
          }
        }
      }
    }

    let cheeseCost = 0
    if (selectedCheese === "Vegan Cheese") {
      if (isPizzaSlice() || (isPizza() && orderAsSlice)) {
        cheeseCost = 2.00 // Fixed price for pizza slices
      } else if (isPizza()) {
        const sizeKey = selectedSize?.includes("Small") ? "small" :
          selectedSize?.includes("Medium") ? "medium" :
            selectedSize?.includes("Large") ? "large" : "xlarge"
        cheeseCost = cheesePricing[selectedCheese as keyof typeof cheesePricing]?.[sizeKey as keyof typeof cheesePricing[keyof typeof cheesePricing]] || 0
      }
    }

    const specialCrustCost = (!orderAsSlice && selectedCrust === "Gluten Free" && selectedSize === "Medium/14 inch") ? specialCrustPrice : 0
    const thickCrustCost = orderAsSlice ? 0 : (selectedCrust && selectedSize && crustSurcharge[selectedCrust]?.[selectedSize] || 0)

    // Calculate extras cost - supports both legacy extraOptions and new data-driven extras
    let extrasCost = 0
    if (hasExtras()) {
      // Use data-driven extras from products.json with size-based pricing support
      const availableExtras = getExtras()
      extrasCost = selectedExtras.reduce((total, extraName) => {
        const extraOption = availableExtras.find((e: any) => e.name === extraName)
        if (extraOption) {
          return total + getExtraPrice(extraOption)
        }
        return total
      }, 0)
    } else {
      // Fallback to legacy extraOptions for backward compatibility
      extrasCost = selectedExtras.reduce((total, extra) => {
        const extraOption = extraOptions.find(opt => opt.name === extra)
        return total + (extraOption?.price || 0)
      }, 0)
    }

    return basePrice + toppingCost + cheeseCost + specialCrustCost + thickCrustCost + extrasCost
  }

  const createCustomizedItem = () => {
    if (isPizzaSlice()) {
      if (!selectedFlavor) {
        toast.error("Please select a flavor for your pizza slice")
        return null
      }
      // Create customized item with all selections
      return {
        ...selectedItem,
        flavor: selectedFlavor,
        cheese: selectedCheese,
        toppings: selectedToppings,
        extras: selectedExtras,
        specialInstructions: specialInstructions,
        price: calculateTotalPrice(),
        name: `Pizza Slice - ${selectedFlavor}`,
        toppingApplication: toppingApplication,
        quantity: selectedQuantity,
      }
    } else if (isPizza()) {
      // Slice flow for pizzas
      if (orderAsSlice) {
        if (!('slicePrice' in selectedItem) || !Number(selectedItem.slicePrice)) {
          toast.error("Slice option not available for this pizza")
          return null
        }
        return {
          ...selectedItem,
          size: 'Slice',
          orderAsSlice: true,
          toppings: selectedToppings,
          sauce: selectedSauce,
          cheese: selectedCheese,
          extras: selectedExtras,
          specialInstructions,
          price: calculateTotalPrice(),
          toppingApplication,
          quantity: selectedQuantity,
        }
      }
      if (!selectedSize) {
        toast.error("Please select your size")
        return null
      }
      // Whole pizza flow
      return {
        ...selectedItem,
        size: selectedSize,
        toppings: selectedToppings,
        sauce: selectedSauce,
        crust: selectedCrust,
        preparation: selectedPreparation,
        cheese: selectedCheese,
        extras: selectedExtras,
        specialInstructions: specialInstructions,
        price: calculateTotalPrice(),
        toppingApplication: toppingApplication,
        quantity: selectedQuantity,
      }
    } else if (isCalzone()) {
      if (!selectedSize) {
        toast.error("Please select a size for your calzone")
        return null
      }
      // Create customized item with all selections
      return {
        ...selectedItem,
        size: selectedSize,
        toppings: selectedToppings,
        specialInstructions: specialInstructions,
        price: calculateTotalPrice(),
        quantity: selectedQuantity,
      }
    } else if (isSalad()) {
      if (!selectedDressing) {
        toast.error("Please select a dressing for your salad")
        return null
      }
      // Create customized item with all selections
      return {
        ...selectedItem,
        dressing: selectedDressing,
        specialInstructions: specialInstructions,
        price: calculateTotalPrice(),
        quantity: selectedQuantity,
      }
    } else if (isSides()) {
      // For sides items, don't include special instructions
      return {
        ...selectedItem,
        price: calculateTotalPrice(),
        quantity: selectedQuantity,
      }
    } else if (isDrink()) {
      // For drinks, include size and type
      if (!selectedSize || !selectedDrinkType) {
        toast.error("Please select a size and drink type")
        return null
      }
      return {
        ...selectedItem,
        size: selectedSize,
        drinkType: selectedDrinkType,
        name: `${selectedSize} ${selectedDrinkType}`,
        price: calculateTotalPrice(),
        quantity: selectedQuantity,
      }
    } else if (isBurger()) {
      return {
        ...selectedItem,
        cheese: selectedBurgerCheese,
        addons: selectedBurgerAddons,
        sauces: Object.entries(selectedBurgerSauces).filter(([k, v]) => v).map(([k]) => k),
        specialInstructions: specialInstructions,
        price: calculateTotalPrice(),
        quantity: selectedQuantity,
      }
    } else if (isSub()) {
      return {
        ...selectedItem,
        addons: selectedSubAddons,
        sauce: selectedSubSauce,
        specialInstructions,
        price: calculateTotalPrice(),
        quantity: selectedQuantity,
      }
    } else if (isWrap()) {
      // For wraps, include extras, toppings, and size if available
      return {
        ...selectedItem,
        size: selectedSize || undefined,
        extras: selectedExtras,
        toppings: selectedToppings,
        specialInstructions: specialInstructions,
        price: calculateTotalPrice(),
        quantity: selectedQuantity,
      }
    } else if (isPasta()) {
      // For pasta items, include extra meatball and chicken
      const pastaItem: any = {
        ...selectedItem,
        extraMeatball: extraMeatballCount,
        extraChicken: extraChickenCount,
        specialInstructions: specialInstructions,
        price: calculateTotalPrice(),
        quantity: selectedQuantity,
      }
      if (isSpaghettiChoice() && selectedSauce) {
        pastaItem.sauce = selectedSauce
      }
      if (isRavioliChoice()) {
        if (!selectedRavioliType) {
          toast.error("Please pick your ravioli type")
          return null
        }
        if (!selectedSauce) {
          toast.error("Please pick your sauce")
          return null
        }
        pastaItem.pastaType = selectedRavioliType
        pastaItem.ravioliType = selectedRavioliType
        pastaItem.sauce = selectedSauce
      }
      return pastaItem
    } else if (isCatering()) {
      // For catering items, require size selection (Half Tray or Full Tray)
      if (!selectedSize) {
        toast.error("Please select a tray size")
        return null
      }
      return {
        ...selectedItem,
        size: selectedSize,
        specialInstructions: specialInstructions,
        price: calculateTotalPrice(),
        quantity: selectedQuantity,
      }
    } else if (isSpecial()) {
      // Handle specials - pizza-like specials need size and toppings, combo specials may have toppings too
      if (selectedItem.type === "pizza" && itemSizes.length > 0) {
        if (!selectedSize) {
          toast.error("Please select a size")
          return null
        }
        return {
          ...selectedItem,
          size: selectedSize,
          toppings: selectedToppings,
          sauce: selectedSauce,
          crust: selectedCrust,
          cheese: selectedCheese,
          specialInstructions: specialInstructions,
          price: calculateTotalPrice(),
          quantity: selectedQuantity,
        }
      }
      // For combo specials that have toppings - check from uiConfig
      const uiConfig = getUiConfig()
      const hasToppings = selectedToppings.length > 0
      const shouldShowToppings = showToppings()
      const needsDrinkValidation = requiresDrink()
      
      if (hasToppings || shouldShowToppings || isFamilySpecial() || 
          isPickupSpecial() || isSpecialtyPizza6Toppings() || isLargeOneToppingSoda() ||
          isCombo1() || isCombo2()) {
        // Validate drink requirement from uiConfig
        if (needsDrinkValidation && !selectedDrinkType) {
          toast.error("Please choose your drink type")
          return null
        }
        return {
          ...selectedItem,
          size: selectedSize || undefined,
          toppings: selectedToppings,
          sauce: selectedSauce || undefined,
          crust: selectedCrust || undefined,
          cheese: selectedCheese || undefined,
          drink: selectedDrinkType ? `${selectedSpecialDrink} ${selectedDrinkType}` : undefined,
          specialDrink: selectedDrinkType ? `${selectedSpecialDrink} ${selectedDrinkType}` : undefined,
          drinkSize: selectedSpecialDrink || undefined,
          drinkType: selectedDrinkType || undefined,
          specialInstructions: specialInstructions,
          price: calculateTotalPrice(),
          quantity: selectedQuantity,
          familyToppings: isFamilySpecial()
            ? {
              pizzaOne: [...familySpecialToppings.pizzaOne],
              pizzaTwo: [...familySpecialToppings.pizzaTwo],
            }
            : undefined,
        }
      }
      // For combo and discount specials without toppings, just return with basic info
      return {
        ...selectedItem,
        size: selectedSize || undefined,
        specialInstructions: specialInstructions,
        price: calculateTotalPrice(),
        quantity: selectedQuantity,
      }
    } else {
      // For other items, just add special instructions
      const item: any = {
        ...selectedItem,
        specialInstructions: specialInstructions,
        price: calculateTotalPrice(),
        quantity: selectedQuantity,
      }
      // Add ravioli type for toasted ravioli
      if (isToastedRavioli()) {
        if (!selectedRavioliType) {
          toast.error("Please pick your ravioli type (meat or cheese)")
          return null
        }
        item.ravioliType = selectedRavioliType
        item.pastaType = selectedRavioliType
      }
      return item
    }
  }

  const handleAddToCart = () => {
    const customizedItem = createCustomizedItem()
    if (customizedItem) {
      onAddToCart(customizedItem, selectedQuantity)
      onClose()
    }
  }

  const handleSaveChanges = () => {
    const customizedItem = createCustomizedItem()
    if (customizedItem) {
      if (onSaveEdit) {
        onSaveEdit(customizedItem)
      }
      onClose()
      toast.success("Changes saved successfully!")
    }
  }

  if (!selectedItem) return null

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm">
      <div className="relative w-full h-full sm:h-auto sm:max-w-[1120px] sm:max-h-[90vh] bg-white sm:rounded-3xl shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] overflow-hidden sm:border sm:border-gray-200/50 flex flex-col z-[10000] pizza-modal-fullscreen" style={{ maxHeight: '100vh' }}>
        {/* HEADER */}
        <div className="sticky top-0 bg-red-600 font-bold text-white z-10 p-3 sm:p-6">
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            {/* Rest of header ... */}
            <div className="flex-shrink-0 w-10 sm:w-12"></div>
            <div className="flex-1 text-center min-w-0 px-2">
              <h2 className="text-xl sm:text-3xl lg:text-4xl text-white block max-w-[100%] mx-auto line-clamp-2 sm:truncate sm:whitespace-nowrap overflow-hidden">
                {selectedItem?.name}
              </h2>
            </div>
            <div className="flex-shrink-0 flex justify-end">
              <button
                onClick={onClose}
                className="rounded-full p-2 sm:p-3 bg-black/40 hover:bg-black/60 transition-all duration-200 backdrop-blur-sm flex items-center justify-center border border-white/20 shadow-lg flex-shrink-0"
                aria-label="Close"
              >
                <X className="h-5 w-5 sm:h-6 sm:w-6 text-white drop-shadow-lg" />
              </button>
            </div>
          </div>
        </div>
        {/* MAIN CONTENT */}
        <div className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 overflow-y-auto p-3 sm:p-6 lg:p-8 bg-transparent pizza-modal-scroll">
            {selectedItem && (
              <>
                {!isSides() && (
                  <div className="relative w-full h-40 sm:h-48 lg:h-56 rounded-3xl overflow-hidden shadow-2xl mb-4 sm:mb-6">
                    <Image
                      src={selectedItem.image || "/img/pizza pic.jpg"}
                      alt={selectedItem.name}
                      fill
                      className="object-cover hover:scale-105 transition-transform duration-500"
                      priority={true}
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
                    {/* {selectedItem.type === "vegetarian" && (
                      <Badge className="absolute top-4 right-4 px-4 py-2 text-sm font-bold shadow-xl rounded-full bg-green-500 text-white">
                        Veg
                      </Badge>
                    )} */}
                  </div>
                )}
                <div className="space-y-4 sm:space-y-8">
                  <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-4 sm:p-6 rounded-2xl border-l-4 border-red-500 shadow-lg">
                    <p className="text-gray-700 font-medium leading-relaxed text-base sm:text-lg">{selectedItem.description}</p>
                  </div>

                  {((isPizza() || (isSpecial() && selectedItem.type === "pizza")) && hasSizes()) && (
                    <div className="space-y-2">
                      {false && isPizza() && selectedItem.slicePrice !== undefined && (
                        <div className="flex items-center gap-2">
                          <input id="order-slice" type="checkbox" checked={orderAsSlice} onChange={(e) => setOrderAsSlice(e.target.checked)} />
                          <label htmlFor="order-slice" className="text-sm font-medium">Order as Slice</label>
                          {orderAsSlice && (
                            <span className="text-xs font-semibold text-red-600 ml-2">${Number(selectedItem.slicePrice || 0).toFixed(2)}</span>
                          )}
                        </div>
                      )}
                      {!orderAsSlice && itemSizes.length > 0 && (
                        <div className="space-y-1 sm:space-y-2">
                          <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                            <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                              Choose Your Size
                            </span>
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5 border-1-muted-foreground rounded-md p-1">
                            {false && isPizza() && selectedItem.slicePrice !== undefined && (
                              <button
                                key="Slice"
                                onClick={() => { setOrderAsSlice(true); setSelectedSize("") }}
                                className={`relative p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${orderAsSlice
                                  ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                  : "bg-white text-gray-700 border-hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                                  }`}
                              >
                                {orderAsSlice && (
                                  <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                  </div>
                                )}
                                {isPizza() && (
                                  <div className="text-center space-y-0.5">
                                    <div className="font-semibold text-xs leading-tight">Slice</div>
                                    <div className={`text-sm font-bold ${orderAsSlice ? 'text-white' : 'text-red-600'}`}>
                                      ${Number(selectedItem.slicePrice || 0).toFixed(2)}
                                    </div>
                                  </div>
                                )}
                              </button>
                            )}
                            {itemSizes.map((size: any) => (
                              <button
                                key={size.name}
                                onClick={() => { setSelectedSize(size.name); setOrderAsSlice(false) }}
                                className={`relative p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedSize === size.name
                                  ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                  : "bg-white text-gray-700 border-hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                                  }`}
                                style={{
                                  backgroundColor: selectedSize === size.name ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                                  borderColor: selectedSize === size.name ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)',
                                  color: selectedSize === size.name ? 'white' : 'inherit'
                                }}
                              >
                                {selectedSize === size.name && (
                                  <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                  </div>
                                )}

                                <div className="text-center space-y-0.5">
                                  <div className="font-semibold text-xs leading-tight">{size.name}</div>
                                  <div className={`text-sm font-bold ${selectedSize === size.name ? 'text-white' : 'text-red-600'}`}>
                                    ${size.price}
                                  </div>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {isPizzaSlice() && selectedItem.flavors && (
                    <div className="space-y-1 sm:space-y-2">
                      <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                        <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                          Choose Flavor
                        </span>
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5">
                        {selectedItem.flavors.map((flavor: any) => (
                          <button
                            key={flavor.name}
                            onClick={() => setSelectedFlavor(flavor.name)}
                            className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedFlavor === flavor.name
                              ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                              : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                              }`}
                          >
                            {selectedFlavor === flavor.name && (
                              <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}

                            <div className="text-center space-y-0.5">
                              <div className="font-semibold text-xs leading-tight">{flavor.name}</div>
                              <div className={`text-sm font-bold ${selectedFlavor === flavor.name ? 'text-white' : 'text-red-600'}`}>
                                ${flavor.price}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {isPizzaSlice() && (
                    <div className="space-y-1 sm:space-y-2">
                      <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                        <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                          Select Your Cheese Base
                        </span>
                      </label>

                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5">
                        {displayCheeseOptions.map((cheese) => (
                          <button
                            key={cheese}
                            onClick={() => setSelectedCheese(cheese)}
                            className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedCheese === cheese
                              ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                              : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                              }`}
                          >
                            {selectedCheese === cheese && (
                              <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}

                            <div className="text-center space-y-1">
                              <div className="font-semibold text-xs leading-tight">{cheese}</div>
                              {cheese === "Vegan Cheese" && (
                                <div className="text-xs font-bold text-red-600">
                                  +$2.00
                                </div>
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}


                  {(isBuildYourOwnOrSpecialty() && !orderAsSlice) && (
                    <div className="space-y-1 sm:space-y-2">
                      <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                        <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                          Choose Your Crust
                        </span>
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5">
                        {crustOptions.map((crust) => (
                          <button
                            key={crust}
                            onClick={() => setSelectedCrust(crust)}
                            className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedCrust === crust
                              ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                              : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                              }`}
                          >
                            {selectedCrust === crust && (
                              <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}

                            <div className="text-center space-y-1">
                              <div className="font-semibold text-xs leading-tight">{crust}</div>
                              {crustSurcharge[crust] && selectedSize ? (
                                <div className="text-xs opacity-75">+${(crustSurcharge[crust]?.[selectedSize] || 0).toFixed(2)}</div>
                              ) : null}
                            </div>
                          </button>
                        ))}
                        {selectedSize === "Medium/14 inch" && specialCrustOptions.map((crust) => (
                          <button
                            key={crust}
                            onClick={() => setSelectedCrust(crust)}
                            className={`relative p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedCrust === crust
                              ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                              : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                              }`}
                          >
                            {selectedCrust === crust && (
                              <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}

                            <div className="absolute -top-1.5 -left-1.5 bg-yellow-500 text-black text-xs font-bold px-1.5 py-0.5 rounded-full shadow-md">
                              PREMIUM
                            </div>

                            <div className="text-center space-y-1">
                              <div className="font-semibold text-xs leading-tight">{crust}</div>
                              <div className="text-xs opacity-75">+${specialCrustPrice}</div>
                              {crust !== "Gluten Free" && (
                                <div className="text-xs opacity-60">Specialty</div>
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}


                  {isPizza() && selectedItem?.name === "Build Your Own Pizza" && !orderAsSlice && (
                    <div className="space-y-1 sm:space-y-2">
                      <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                        <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                          Pick Your Sauce
                        </span>
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5">
                        {buildYourOwnSauceOptions.map((sauce) => (
                          <button
                            key={sauce}
                            onClick={() => setSelectedSauce(sauce)}
                            className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedSauce === sauce
                              ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                              : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                              }`}
                          >
                            {selectedSauce === sauce && (
                              <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}
                            <div className="text-center space-y-1">
                              <div className="font-semibold text-xs leading-tight">{sauce}</div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {isBuildYourOwnOrSpecialty() && !orderAsSlice && !["White Truffle Pizza", "New York White Pizza", "New York Margherita Pizza"].includes(selectedItem?.name) && (
                    <div className="space-y-1 sm:space-y-2">
                      <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                        <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                          Select Your Cheese Base
                        </span>
                      </label>

                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5">
                        {displayCheeseOptions.map((cheese) => (
                          <button
                            key={cheese}
                            onClick={() => setSelectedCheese(cheese)}
                            className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedCheese === cheese
                              ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                              : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                              }`}
                          >
                            {selectedCheese === cheese && (
                              <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}

                            <div className="text-center space-y-1">
                              <div className="font-semibold text-xs leading-tight">{cheese}</div>
                              {cheese === "Vegan Cheese" && (
                                <div className="text-xs font-bold text-red-600">
                                  +${(() => {
                                    const sizeKey = selectedSize?.includes("Small") ? "small" :
                                      selectedSize?.includes("Medium") ? "medium" :
                                        selectedSize?.includes("Large") ? "large" : "xlarge"
                                    return cheesePricing[cheese as keyof typeof cheesePricing]?.[sizeKey as keyof typeof cheesePricing[keyof typeof cheesePricing]] || 0
                                  })()}
                                </div>
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {(isCalzone() && hasSizes()) && (
                    <div className="space-y-1 sm:space-y-2">
                      <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                        <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                          Choose Your Size
                        </span>
                      </label>
                      <div className="grid grid-cols-3 gap-1 sm:gap-1.5">
                        {itemSizes.map((size: any) => (
                          <button
                            key={size.name}
                            onClick={() => setSelectedSize(size.name)}
                            className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedSize === size.name
                              ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                              : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                              }`}
                          >
                            {selectedSize === size.name && (
                              <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}
                            <div className="text-center space-y-0.5">
                              <div className="font-semibold text-xs leading-tight">{size.name}</div>
                              <div className={`text-xs font-bold ${selectedSize === size.name ? 'text-white' : 'text-red-600'}`}>
                                ${size.price.toFixed(2)}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {(isCatering() && hasSizes()) && (
                    <div className="space-y-1 sm:space-y-2">
                      <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                        <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                          Choose Your Tray Size
                        </span>
                      </label>
                      <div className="grid grid-cols-2 gap-1 sm:gap-1.5">
                        {itemSizes.map((size: any) => (
                          <button
                            key={size.name}
                            onClick={() => setSelectedSize(size.name)}
                            className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedSize === size.name
                              ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                              : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                              }`}
                          >
                            {selectedSize === size.name && (
                              <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}
                            <div className="text-center space-y-0.5">
                              <div className="font-semibold text-xs leading-tight">{size.name}</div>
                              <div className={`text-xs font-bold ${selectedSize === size.name ? 'text-white' : 'text-red-600'}`}>
                                ${size.price.toFixed(2)}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* GENERIC SIZE SELECTOR: Works for ANY category with sizes (soups, etc.) */}
                  {/* Only show if sizes exist AND not already handled by pizza/calzone/catering */}
                  {(hasSizes() && !isPizza() && !isPizzaSlice() && !isCalzone() && !isCatering() && !(isSpecial() && selectedItem.type === "pizza")) && (
                    <div className="space-y-1 sm:space-y-2">
                      <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                        <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                          Choose Your Size
                        </span>
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 sm:gap-1.5">
                        {itemSizes.map((size: any) => (
                          <button
                            key={size.name}
                            onClick={() => setSelectedSize(size.name)}
                            className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedSize === size.name
                              ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                              : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                              }`}
                          >
                            {selectedSize === size.name && (
                              <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}
                            <div className="text-center space-y-1">
                              <div className="font-semibold text-xs leading-tight">{size.name}</div>
                              <div className={`text-xs font-bold ${selectedSize === size.name ? 'text-white' : 'text-red-600'}`}>
                                ${size.price.toFixed(2)}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {isCalzone() && (
                    <div className="space-y-1 sm:space-y-2">
                      <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                        <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                          Add Fillings ($2.00 each)
                        </span>
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5 max-h-60 sm:max-h-72 overflow-y-auto pr-1 sm:pr-2">
                        {[...calzoneFillingOptions, "Shredded Mozzarella", "Vegan Cheese"].map((filling) => (
                          <button
                            key={filling}
                            onClick={() => handleToppingToggle(filling)}
                            className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedToppings.includes(filling)
                              ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                              : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                              }`}
                          >
                            {selectedToppings.includes(filling) && (
                              <div className="absolute -top-1.5 -right-1.5 w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                <svg className="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}
                            <div className="text-center space-y-0.5">
                              <div className="font-semibold text-xs leading-tight">{filling}</div>
                              <div className={`text-xs font-bold ${selectedToppings.includes(filling) ? 'text-white' : 'text-red-600'}`}>
                                +$2.00
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {isPizza() && (
                    <div className="space-y-1 sm:space-y-2">
                      <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                        <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                          Add toppings ($0.50 each)
                        </span>
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5 max-h-60 sm:max-h-72 overflow-y-auto pr-1 sm:pr-2">
                        {pizzaToppingOptions.map((topping) => (
                          <button
                            key={topping}
                            onClick={() => handleToppingToggle(topping)}
                            className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedToppings.includes(topping)
                              ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                              : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                              }`}
                          >
                            {selectedToppings.includes(topping) && (
                              <div className="absolute -top-1.5 -right-1.5 w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                <svg className="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}

                            <div className="text-center space-y-0.5">
                              <div className="font-semibold text-xs leading-tight">{topping}</div>
                              <div className="text-xs font-bold text-red-600">
                                +${(toppingPricing[selectedSize as keyof typeof toppingPricing] || 1.50).toFixed(2)}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>

                      {selectedToppings.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-sm font-medium text-gray-700">Select portion for toppings:</div>
                          {selectedToppings.map((topping) => (
                            <div key={topping} className="border border-gray-200 rounded-lg p-2">
                              <div className="flex items-center justify-between mb-2">
                                <span className="font-medium text-gray-900">{topping}</span>
                                <span className="text-sm font-semibold text-red-600">
                                  +${(toppingPricing[selectedSize as keyof typeof toppingPricing] || 1.50).toFixed(2)}
                                </span>
                              </div>

                              <div className="flex space-x-1">
                                <button
                                  onClick={() => handleToppingApplication(topping, 'left')}
                                  className={`flex-1 flex items-center justify-center space-x-1 p-2 rounded-md text-xs font-medium transition-all ${toppingApplication[topping] === 'left'
                                    ? 'bg-gray-800 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                                >
                                  <div className="w-3 h-3 rounded-full border border-current">
                                    <div className="w-1.5 h-3 bg-current rounded-l-full"></div>
                                  </div>
                                  <span>Left Half</span>
                                </button>

                                <button
                                  onClick={() => handleToppingApplication(topping, 'right')}
                                  className={`flex-1 flex items-center justify-center space-x-1 p-2 rounded-md text-xs font-medium transition-all ${toppingApplication[topping] === 'right'
                                    ? 'bg-gray-800 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                                >
                                  <div className="w-3 h-3 rounded-full border border-current">
                                    <div className="w-1.5 h-3 bg-current rounded-r-full ml-1.5"></div>
                                  </div>
                                  <span>Right Half</span>
                                </button>

                                <button
                                  onClick={() => handleToppingApplication(topping, 'whole')}
                                  className={`flex-1 flex items-center justify-center space-x-1 p-2 rounded-md text-xs font-medium transition-all ${toppingApplication[topping] === 'whole'
                                    ? 'bg-gray-800 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                                >
                                  <div className="w-3 h-3 rounded-full border border-current bg-current"></div>
                                  <span>Whole</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {isPizzaSlice() && (
                    <div className="space-y-1 sm:space-y-2">
                      <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                        <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                          Add toppings ($0.50 each)
                        </span>
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5 max-h-60 sm:max-h-72 overflow-y-auto pr-1 sm:pr-2">
                        {toppingOptions.map((topping) => (
                          <button
                            key={topping}
                            onClick={() => handleToppingToggle(topping)}
                            className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedToppings.includes(topping)
                              ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                              : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                              }`}
                          >
                            {selectedToppings.includes(topping) && (
                              <div className="absolute -top-1.5 -right-1.5 w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                <svg className="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}

                            <div className="text-center space-y-0.5">
                              <div className="font-semibold text-xs leading-tight">{topping}</div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {isBuildYourOwnOrSpecialty() && (
                    <div className="space-y-1 sm:space-y-2">
                      <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                        <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                          Cooking Style
                        </span>
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5">
                        {preparationOptions.map((prep) => (
                          <button
                            key={prep}
                            onClick={() => setSelectedPreparation(prep)}
                            className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedPreparation === prep
                              ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                              : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                              }`}
                          >
                            {selectedPreparation === prep && (
                              <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}

                            <div className="text-center space-y-1">
                              <div className="font-semibold text-xs leading-tight">{prep}</div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {isSalad() && (
                    <div className="space-y-1 sm:space-y-2">
                      <label className="text-sm font-medium">Select Dressing:</label>
                      <div className="grid grid-cols-2 gap-1 sm:gap-2">
                        {saladDressingOptions.map((dressing) => (
                          <button
                            key={dressing}
                            onClick={() => setSelectedDressing(dressing)}
                            className={`p-1.5 sm:p-2 text-sm border rounded-lg transition-colors ${selectedDressing === dressing
                              ? "bg-red-600 text-white border-red-600"
                              : "bg-transparent text-gray-700 border-transparent hover:border-red-300"
                              }`}
                          >
                            {dressing}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {isToastedRavioli() && (
                    <div className="space-y-1 sm:space-y-2">
                      <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                        <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                          Pick your filling
                        </span>
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 sm:gap-1.5">
                        {ravioliTypeOptions.map((type) => (
                          <button
                            key={type}
                            onClick={() => setSelectedRavioliType(type)}
                            className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedRavioliType === type
                              ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                              : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                              }`}
                          >
                            {selectedRavioliType === type && (
                              <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}
                            <div className="text-center space-y-0.5">
                              <div className="font-semibold text-xs leading-tight">{type}</div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {!isSides() && !isDrink() && !isPasta() && !isSpecial() && (
                    <div className="space-y-1 sm:space-y-2">
                      <label className="text-sm font-medium">
                        {isAppetizer() ? "Special Notes:" : "Special Instructions:"}
                      </label>
                      <textarea
                        value={specialInstructions}
                        onChange={(e) => setSpecialInstructions(e.target.value)}
                        placeholder="Any special requests or instructions.."
                        className="w-full p-1.5 sm:p-2 border border-gray-300 rounded-lg text-sm resize-none"
                        rows={3}
                      />
                    </div>
                  )}

                  {isPizzaSlice() && (
                    <div className="space-y-2 sm:space-y-3">
                      <label className="text-lg font-bold text-gray-800 mb-2 sm:mb-3">
                        <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                          Extras
                        </span>
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5">
                        {extraOptions.map((extra) => (
                          <button
                            key={extra.name}
                            onClick={() => handleExtraToggle(extra.name)}
                            className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedExtras.includes(extra.name)
                              ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                              : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                              }`}
                          >
                            {selectedExtras.includes(extra.name) && (
                              <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}

                            <div className="text-center space-y-0.5">
                              <div className="font-semibold text-xs leading-tight">{extra.name}</div>
                              <div className={`text-xs font-bold ${selectedExtras.includes(extra.name) ? 'text-white' : 'text-red-600'}`}>
                                +${extra.price}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {isPizza() && (
                    <div className="space-y-2 sm:space-y-3">
                      <label className="text-lg font-bold text-gray-800 mb-2 sm:mb-3">
                        <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                          Extras
                        </span>
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5">
                        {extraOptions.map((extra) => (
                          <button
                            key={extra.name}
                            onClick={() => handleExtraToggle(extra.name)}
                            className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedExtras.includes(extra.name)
                              ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                              : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                              }`}
                          >
                            {selectedExtras.includes(extra.name) && (
                              <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}

                            <div className="text-center space-y-0.5">
                              <div className="font-semibold text-xs leading-tight">{extra.name}</div>
                              <div className={`text-xs font-bold ${selectedExtras.includes(extra.name) ? 'text-white' : 'text-red-600'}`}>
                                +${extra.price.toFixed(2)}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}


                  {isBurger() && (
                    <div className="space-y-4">
                      <div>
                        <label className="text-lg font-bold">Choose Your Cheese:</label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5 mt-2">
                          {burgerCheeseOptions.map(opt => (
                            <button
                              key={opt.name}
                              onClick={() => setSelectedBurgerCheese(opt.name)}
                              className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedBurgerCheese === opt.name
                                  ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                  : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                                }`}
                            >
                              {selectedBurgerCheese === opt.name && (
                                <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                </div>
                              )}
                              <div className="text-center space-y-1">
                                <div className="font-semibold text-xs leading-tight">{opt.name}</div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="text-lg font-bold">Add Ons:</label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5 mt-2">
                          {burgerAddons
                            .filter(a => !['Extra Mayo', 'Extra Mustard', 'Extra Ketchup'].includes(a.name))
                            .map(opt => (
                              <button
                                key={opt.name}
                                onClick={() =>
                                  setSelectedBurgerAddons(
                                    selectedBurgerAddons.includes(opt.name)
                                      ? selectedBurgerAddons.filter(x => x !== opt.name)
                                      : [...selectedBurgerAddons, opt.name]
                                  )
                                }
                                className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedBurgerAddons.includes(opt.name)
                                    ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                    : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                                  }`}
                              >
                                {selectedBurgerAddons.includes(opt.name) && (
                                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                  </div>
                                )}
                                <div className="text-center space-y-0.5">
                                  <div className="font-semibold text-xs leading-tight">{opt.name}</div>
                                  {opt.price > 0 && (
                                    <div className={`text-xs font-bold ${selectedBurgerAddons.includes(opt.name) ? 'text-white' : 'text-red-600'}`}>+${opt.price}</div>
                                  )}
                                </div>
                              </button>
                            ))}
                        </div>
                      </div>
                      <div>
                        <label className="text-md font-semibold">Sauces (no charge):</label>
                        <div className="grid grid-cols-3 gap-1 sm:gap-1.5 mt-2">
                          {['Mayo', 'Mustard', 'Ketchup'].map(s => (
                            <button
                              key={s}
                              onClick={() => setSelectedBurgerSauces(p => ({ ...p, [s]: !p[s] }))}
                              className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedBurgerSauces[s]
                                  ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                  : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                                }`}
                            >
                              {selectedBurgerSauces[s] && (
                                <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                </div>
                              )}
                              <div className="text-center space-y-1">
                                <div className="font-semibold text-xs leading-tight">{s}</div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {isSub() && (
                    <>
                      <div className="space-y-1 sm:space-y-2">
                        <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                          <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                            Select Sauce
                          </span>
                        </label>
                        <div className="grid grid-cols-3 gap-1 sm:gap-1.5 mt-1">
                          {subSauceOptions.map(sauce => (
                            <button
                              key={sauce}
                              onClick={() => setSelectedSubSauce(sauce)}
                              className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedSubSauce === sauce
                                ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                                }`}
                            >
                              {selectedSubSauce === sauce && (
                                <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                </div>
                              )}
                              <div className="text-center">
                                <div className="font-semibold text-xs leading-tight">{sauce}</div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-1 sm:space-y-2">
                        <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                          <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                            Add Ons
                          </span>
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5 mt-1">
                          {subAddons.map(opt => (
                            <button
                              key={opt.name}
                              onClick={() => setSelectedSubAddons(prev => prev.includes(opt.name) ? prev.filter(x => x !== opt.name) : [...prev, opt.name])}
                              className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedSubAddons.includes(opt.name)
                                ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                              }`}
                            >
                              {selectedSubAddons.includes(opt.name) && (
                                <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                </div>
                              )}
                              <div className="text-center space-y-0.5">
                                <div className="font-semibold text-xs leading-tight">{opt.name}</div>
                                <div className="text-xs font-bold text-black">+${opt.price.toFixed(2)}</div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}

                  {/* GENERIC EXTRAS SELECTOR: Works for wraps and ANY category with extras */}
                  {hasExtras() && (
                    <div className="space-y-1 sm:space-y-2">
                      <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                        <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                          Add Extras
                        </span>
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5 mt-1">
                        {getExtras().map((extra: any) => {
                          const extraPrice = getExtraPrice(extra)
                          const isSelected = selectedExtras.includes(extra.name)
                          return (
                            <button
                              key={extra.name}
                              onClick={() => setSelectedExtras(prev => 
                                prev.includes(extra.name) 
                                  ? prev.filter(x => x !== extra.name) 
                                  : [...prev, extra.name]
                              )}
                              className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${isSelected
                                ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                              }`}
                            >
                              {isSelected && (
                                <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                </div>
                              )}
                              <div className="text-center space-y-0.5">
                                <div className="font-semibold text-xs leading-tight">{extra.name}</div>
                                {extraPrice > 0 && (
                                  <div className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-red-600'}`}>
                                    +${extraPrice.toFixed(2)}
                                    {extra.sizePricing && selectedSize && (
                                      <span className="text-[10px] opacity-75 ml-1">({selectedSize})</span>
                                    )}
                                  </div>
                                )}
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* GENERIC TOPPINGS SELECTOR: Works for wraps and ANY category with toppingConfig */}
                  {hasToppings() && !isPizza() && !isPizzaSlice() && (
                    <div className="space-y-1 sm:space-y-2">
                      <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                        <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                          {(() => {
                            const toppingConfig = (selectedItem as any)?.toppingConfig
                            const includedToppings = toppingConfig?.includedToppings || 0
                            const maxToppings = toppingConfig?.maxToppings
                            if (includedToppings > 0 && maxToppings === includedToppings) {
                              return `Choose ${maxToppings} Toppings (Free)`
                            } else if (includedToppings > 0) {
                              return `Choose Toppings (${includedToppings} free, ${maxToppings ? `max ${maxToppings}` : 'unlimited'})`
                            } else {
                              const additionalPrice = toppingConfig?.additionalToppingPrice || 0
                              return `Add Toppings${additionalPrice > 0 ? ` ($${additionalPrice.toFixed(2)} each)` : ' (Free)'}`
                            }
                          })()}
                        </span>
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5 max-h-60 sm:max-h-72 overflow-y-auto pr-1 sm:pr-2">
                        {toppingOptions.map((topping) => {
                          const toppingConfig = (selectedItem as any)?.toppingConfig
                          const maxToppings = toppingConfig?.maxToppings
                          const isAtMax = maxToppings !== null && maxToppings !== undefined && selectedToppings.length >= maxToppings
                          const isSelected = selectedToppings.includes(topping)
                          const isDisabled = isAtMax && !isSelected
                          
                          return (
                            <button
                              key={topping}
                              onClick={() => handleToppingToggle(topping)}
                              disabled={isDisabled}
                              className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${
                                isDisabled
                                  ? 'opacity-50 cursor-not-allowed bg-gray-100'
                                  : isSelected
                                  ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                  : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                              }`}
                            >
                              {isSelected && (
                                <div className="absolute -top-1.5 -right-1.5 w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                  <svg className="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                  </svg>
                                </div>
                              )}
                              <div className="text-center space-y-0.5">
                                <div className="font-semibold text-xs leading-tight">{topping}</div>
                              </div>
                            </button>
                          )
                        })}
                      </div>
                      {(() => {
                        const toppingConfig = (selectedItem as any)?.toppingConfig
                        const maxToppings = toppingConfig?.maxToppings
                        const includedToppings = toppingConfig?.includedToppings || 0
                        if (maxToppings !== null && maxToppings !== undefined) {
                          return (
                            <p className="text-xs text-gray-600 mt-1">
                              {selectedToppings.length} / {maxToppings} selected
                              {includedToppings > 0 && selectedToppings.length <= includedToppings && (
                                <span className="text-green-600 ml-1">(Free)</span>
                              )}
                            </p>
                          )
                        }
                        return null
                      })()}
                    </div>
                  )}

                  {isPizza() && (
                    <div className="bg-gradient-to-r from-red-50 to-orange-50 p-3 sm:p-4 rounded-2xl border-2 border-red-100">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1 sm:space-y-2">
                          {(orderAsSlice || selectedSize) && (
                            <div className="text-sm text-gray-700 font-semibold">
                              {orderAsSlice
                                ? (<>
                                  Size: Slice - ${Number(selectedItem.slicePrice || 0).toFixed(2)}
                                </>)
                                : (<>
                                  Size: {selectedSize} - ${itemSizes.find((s: any) => s.name === selectedSize)?.price || selectedItem.basePrice}
                                </>)}
                            </div>
                          )}
                          {selectedToppings.length > 0 && (
                            <div className="text-sm text-gray-600 font-medium">
                              Extra toppings: {selectedToppings.length} items
                              {selectedToppings.map((topping) => {
                                const portion = toppingApplication[topping] || 'whole'
                                const basePrice = toppingPricing[selectedSize as keyof typeof toppingPricing] || 1.50
                                const portionMultiplier = (portion === 'left' || portion === 'right') ? 0.5 : 1
                                const actualPrice = basePrice * portionMultiplier
                                let portionAbbr = 'W'
                                if (portion === 'left') portionAbbr = 'L'
                                else if (portion === 'right') portionAbbr = 'R'
                                return (
                                  <div key={topping} className="text-xs text-gray-500 ml-2">
                                    • {topping} ({portionAbbr}) - ${actualPrice.toFixed(2)}
                                  </div>
                                )
                              })}
                            </div>
                          )}
                          {selectedCheese === "Vegan Cheese" && (
                            <div className="text-sm text-gray-600 font-medium">
                              Vegan cheese: +${(() => {
                                const sizeKey = selectedSize?.includes("Small") ? "small" :
                                  selectedSize?.includes("Medium") ? "medium" :
                                    selectedSize?.includes("Large") ? "large" : "xlarge"
                                return cheesePricing[selectedCheese as keyof typeof cheesePricing]?.[sizeKey as keyof typeof cheesePricing[keyof typeof cheesePricing]] || 0
                              })()}
                            </div>
                          )}
                          {(selectedCrust === "Gluten Free") && selectedSize === "Medium/14 inch" && (
                            <div className="text-sm text-gray-600 font-medium">
                              Special crust: +${specialCrustPrice}
                            </div>
                          )}
                          {(crustSurcharge[selectedCrust] && selectedSize) && (
                            <div className="text-sm text-gray-600 font-medium">
                              Crust: +${(crustSurcharge[selectedCrust]?.[selectedSize] || 0).toFixed(2)}
                            </div>
                          )}
                          {selectedExtras.length > 0 && (
                            <div className="text-sm text-gray-600 font-medium">
                              Extras: {selectedExtras.length} items
                              {selectedExtras.map((extra) => {
                                const extraOption = extraOptions.find(opt => opt.name === extra)
                                return (
                                  <div key={extra} className="text-xs text-gray-500 ml-2">
                                    • {extra} - ${extraOption?.price || 0}
                                  </div>
                                )
                              })}
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500 font-medium">Total Price</div>
                          <span className="text-3xl font-bold text-black">
                            ${calculateTotalPrice().toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {isPizzaSlice() && (
                    <div className="bg-gradient-to-r from-red-50 to-orange-50 p-3 sm:p-4 rounded-2xl border-2 border-red-100">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1 sm:space-y-2">
                          {selectedFlavor && (
                            <div className="text-sm text-gray-700 font-semibold">
                              Flavor: {selectedFlavor} - ${selectedItem.flavors?.find((f: any) => f.name === selectedFlavor)?.price || selectedItem.basePrice}
                            </div>
                          )}
                          {selectedToppings.length > 0 && (
                            <div className="text-sm text-gray-600 font-medium">
                              Extra toppings: {selectedToppings.length} items
                              {selectedToppings.map((topping) => (
                                <div key={topping} className="text-xs text-gray-500 ml-2">
                                  • {topping} - $0.50
                                </div>
                              ))}
                            </div>
                          )}
                          {selectedExtras.length > 0 && (
                            <div className="text-sm text-gray-600 font-medium">
                              Extras: {selectedExtras.length} items
                              {selectedExtras.map((extra) => {
                                const extraOption = extraOptions.find(opt => opt.name === extra)
                                return (
                                  <div key={extra} className="text-xs text-gray-500 ml-2">
                                    • {extra} - ${extraOption?.price || 0}
                                  </div>
                                )
                              })}
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500 font-medium">Total Price</div>
                          <span className="text-3xl font-bold text-black">
                            ${calculateTotalPrice().toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {isAppetizer() && (
                    <div className="bg-gradient-to-r from-orange-50 to-yellow-50 p-3 sm:p-4 rounded-2xl border-2 border-orange-100">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1 sm:space-y-2">
                          <div className="text-sm text-gray-700 font-semibold">
                            {selectedItem?.name}
                          </div>
                          {isToastedRavioli() && selectedRavioliType && (
                            <div className="text-xs text-gray-600">
                              Filling: {selectedRavioliType}
                            </div>
                          )}
                          {specialInstructions && (
                            <div className="text-sm text-gray-600 font-medium">
                              Special notes added
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500 font-medium">Price</div>
                          <span className="text-3xl font-bold text-black">
                            ${calculateTotalPrice().toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {isGyro() && (
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-3 sm:p-4 rounded-2xl border-2 border-green-100">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1 sm:space-y-2">
                          <div className="text-sm text-gray-700 font-semibold">
                            {selectedItem?.name}
                          </div>
                          {specialInstructions && (
                            <div className="text-sm text-gray-600 font-medium">
                              Special instructions added
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500 font-medium">Price</div>
                          <span className="text-3xl font-bold text-black">
                            ${calculateTotalPrice().toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {isPasta() && (
                    <>
                      {isSpaghettiChoice() && (
                        <div className="space-y-1 sm:space-y-2">
                          <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                            <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                              Pick Your Base Sauce
                            </span>
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 sm:gap-1.5">
                            {spaghettiSauceOptions.map((sauce) => (
                              <button
                                key={sauce}
                                onClick={() => setSelectedSauce(sauce)}
                                className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedSauce === sauce
                                  ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                  : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                                  }`}
                              >
                                {selectedSauce === sauce && (
                                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                  </div>
                                )}
                                <div className="text-center space-y-0.5">
                                  <div className="font-semibold text-xs leading-tight">{sauce}</div>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {isRavioliChoice() && (
                        <>
                          <div className="space-y-1 sm:space-y-2">
                            <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                              <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                                Pick your type
                              </span>
                            </label>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 sm:gap-1.5">
                              {ravioliTypeOptions.map((type) => (
                                <button
                                  key={type}
                                  onClick={() => setSelectedRavioliType(type)}
                                  className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedRavioliType === type
                                    ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                    : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                                    }`}
                                >
                                  {selectedRavioliType === type && (
                                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                      </svg>
                                    </div>
                                  )}
                                  <div className="text-center space-y-0.5">
                                    <div className="font-semibold text-xs leading-tight">{type}</div>
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-1 sm:space-y-2">
                            <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                              <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                                Pick your sauce
                              </span>
                            </label>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 sm:gap-1.5">
                              {spaghettiSauceOptions.map((sauce) => (
                                <button
                                  key={sauce}
                                  onClick={() => setSelectedSauce(sauce)}
                                  className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedSauce === sauce
                                    ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                    : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                                    }`}
                                >
                                  {selectedSauce === sauce && (
                                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                      </svg>
                                    </div>
                                  )}
                                  <div className="text-center space-y-0.5">
                                    <div className="font-semibold text-xs leading-tight">{sauce}</div>
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        </>
                      )}

                      <div className="space-y-1 sm:space-y-2">
                        <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                          <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                            Add Extra Protein
                          </span>
                        </label>
                        <div className="grid grid-cols-2 gap-3 sm:gap-4">
                          {/* Extra Meatball */}
                          <div className="border-2 border-gray-200 rounded-xl p-3 sm:p-4">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm sm:text-base font-semibold text-gray-700">Extra Meatball</span>
                              <span className="text-sm font-bold text-green-600">$2.50 each</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <button
                                onClick={() => setExtraMeatballCount(Math.max(0, extraMeatballCount - 1))}
                                className="w-8 h-8 rounded-lg bg-gray-200 hover:bg-gray-300 flex items-center justify-center font-bold text-gray-700 transition-colors"
                              >
                                -
                              </button>
                              <span className="text-lg font-bold text-gray-900">{extraMeatballCount}</span>
                              <button
                                onClick={() => setExtraMeatballCount(extraMeatballCount + 1)}
                                className="w-8 h-8 rounded-lg bg-black hover:bg-gray-800 text-white flex items-center justify-center font-bold transition-colors"
                              >
                                +
                              </button>
                            </div>
                          </div>
                          {/* Extra Chicken */}
                          <div className="border-2 border-gray-200 rounded-xl p-3 sm:p-4">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm sm:text-base font-semibold text-gray-700">Extra Chicken</span>
                              <span className="text-sm font-bold text-green-600">$2.50 each</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <button
                                onClick={() => setExtraChickenCount(Math.max(0, extraChickenCount - 1))}
                                className="w-8 h-8 rounded-lg bg-gray-200 hover:bg-gray-300 flex items-center justify-center font-bold text-gray-700 transition-colors"
                              >
                                -
                              </button>
                              <span className="text-lg font-bold text-gray-900">{extraChickenCount}</span>
                              <button
                                onClick={() => setExtraChickenCount(extraChickenCount + 1)}
                                className="w-8 h-8 rounded-lg bg-black hover:bg-gray-800 text-white flex items-center justify-center font-bold transition-colors"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="bg-gradient-to-r from-red-50 to-orange-50 p-3 sm:p-4 rounded-2xl border-2 border-red-100">
                        <div className="flex items-center justify-between">
                          <div className="space-y-1 sm:space-y-2">
                            <div className="text-sm text-gray-700 font-semibold">
                              {selectedItem?.name}
                            </div>
                            {isSpaghettiChoice() && selectedSauce && (
                              <div className="text-xs text-gray-600">
                                Sauce: {selectedSauce}
                              </div>
                            )}
                            {isRavioliChoice() && selectedRavioliType && (
                              <div className="text-xs text-gray-600">
                                Type: {selectedRavioliType}
                              </div>
                            )}
                            {isRavioliChoice() && selectedSauce && (
                              <div className="text-xs text-gray-600">
                                Sauce: {selectedSauce}
                              </div>
                            )}
                            {isToastedRavioli() && selectedRavioliType && (
                              <div className="text-xs text-gray-600">
                                Filling: {selectedRavioliType}
                              </div>
                            )}
                            {(extraMeatballCount > 0 || extraChickenCount > 0) && (
                              <div className="text-xs text-gray-600">
                                {extraMeatballCount > 0 && `+${extraMeatballCount} Meatball${extraMeatballCount > 1 ? 's' : ''}`}
                                {extraMeatballCount > 0 && extraChickenCount > 0 && ' • '}
                                {extraChickenCount > 0 && `+${extraChickenCount} Chicken`}
                              </div>
                            )}
                            {specialInstructions && (
                              <div className="text-sm text-gray-600 font-medium">
                                Special instructions added
                              </div>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="text-sm text-gray-500 font-medium">Total Price</div>
                            <span className="text-3xl font-bold text-black">
                              ${calculateTotalPrice().toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-1 sm:space-y-2">
                        <label className="text-sm font-medium">
                          Special Instructions:
                        </label>
                        <textarea
                          value={specialInstructions}
                          onChange={(e) => setSpecialInstructions(e.target.value)}
                          placeholder="Any special requests or instructions.."
                          className="w-full p-1.5 sm:p-2 border border-gray-300 rounded-lg text-sm resize-none"
                          rows={3}
                        />
                      </div>
                    </>
                  )}

                  {isSub() && (
                    <div className="bg-gradient-to-r from-purple-50 to-violet-50 p-3 sm:p-4 rounded-2xl border-2 border-purple-100">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1 sm:space-y-2">
                          <div className="text-sm text-gray-700 font-semibold">
                            {selectedItem?.name}
                          </div>
                          {selectedSubSauce && selectedSubSauce !== "No Sauce" && (
                            <div className="text-sm text-gray-600 font-medium">
                              Sauce: {selectedSubSauce}
                            </div>
                          )}
                          {selectedSubAddons.length > 0 && (
                            <div className="text-sm text-gray-600 font-medium">
                              Add Ons: {selectedSubAddons.length} items
                              {selectedSubAddons.map((addon) => {
                                const found = subAddons.find(a => a.name === addon)
                                return (
                                  <div key={addon} className="text-xs text-gray-500 ml-2">
                                    • {addon} - +${found?.price.toFixed(2) || '0.00'}
                                  </div>
                                )
                              })}
                            </div>
                          )}
                          {specialInstructions && (
                            <div className="text-sm text-gray-600 font-medium">
                              Special instructions added
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500 font-medium">Total Price</div>
                          <span className="text-3xl font-bold text-black">
                            ${calculateTotalPrice().toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {isCalzone() && (
                    <div className="bg-gradient-to-r from-red-50 to-orange-50 p-3 sm:p-4 rounded-2xl border-2 border-red-100">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1 sm:space-y-2">
                          {selectedSize && (
                            <div className="text-sm text-gray-700 font-semibold">
                              Size: {selectedSize} - ${itemSizes.find((s: any) => s.name === selectedSize)?.price || selectedItem.basePrice}
                            </div>
                          )}
                          {selectedToppings.length > 0 && (
                            <div className="text-sm text-gray-600 font-medium">
                              Fillings: {selectedToppings.length} items
                              {selectedToppings.map((filling) => (
                                <div key={filling} className="text-xs text-gray-500 ml-2">
                                  • {filling} - $2.00
                                </div>
                              ))}
                            </div>
                          )}
                          {selectedExtras.length > 0 && (
                            <div className="text-sm text-gray-600 font-medium">
                              Extras: {selectedExtras.length} items
                              {selectedExtras.map((extra) => {
                                const extraOption = extraOptions.find(opt => opt.name === extra)
                                return (
                                  <div key={extra} className="text-xs text-gray-500 ml-2">
                                    • {extra} - ${extraOption?.price || 0}
                                  </div>
                                )
                              })}
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500 font-medium">Total Price</div>
                          <span className="text-3xl font-bold text-black">
                            ${calculateTotalPrice().toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {isSalad() && (
                    <div className="bg-gradient-to-r from-teal-50 to-cyan-50 p-3 sm:p-4 rounded-2xl border-2 border-teal-100">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1 sm:space-y-2">
                          <div className="text-sm text-gray-700 font-semibold">
                            {selectedItem?.name}
                          </div>
                          {selectedDressing && (
                            <div className="text-sm text-gray-600 font-medium">
                              Dressing: {selectedDressing}
                            </div>
                          )}
                          {specialInstructions && (
                            <div className="text-sm text-gray-600 font-medium">
                              Special instructions added
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500 font-medium">Price</div>
                          <span className="text-3xl font-bold text-black">
                            ${calculateTotalPrice().toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {isDrink() && (
                    <>
                      {selectedSize && (
                        <div className="space-y-1 sm:space-y-2">
                          <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                            <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                              Choose Your Drink Type
                            </span>
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5 max-h-60 sm:max-h-72 overflow-y-auto pr-1 sm:pr-2">
                            {((selectedItem?.name === "12 oz Drink" || selectedSize === "12 oz") ? drinkTypeOptions["12oz"] : drinkTypeOptions["2liter"]).map((drinkType) => {
                              const isSelected = selectedDrinkType === drinkType
                              return (
                                <button
                                  key={drinkType}
                                  onClick={() => setSelectedDrinkType(drinkType)}
                                  className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${isSelected
                                    ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                    : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                                    }`}
                                >
                                  {isSelected && (
                                    <div className="absolute -top-1.5 -right-1.5 w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                      <svg className="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                      </svg>
                                    </div>
                                  )}
                                  <div className="text-center space-y-0.5">
                                    <div className="font-semibold text-xs leading-tight">{drinkType}</div>
                                  </div>
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )}

                      {isDrink() && selectedSize && selectedDrinkType && (
                        <div className="bg-gradient-to-r from-cyan-50 to-blue-50 p-3 sm:p-4 rounded-2xl border-2 border-cyan-100">
                          <div className="flex items-center justify-between">
                            <div className="space-y-1 sm:space-y-2">
                              <div className="text-sm text-gray-700 font-semibold">
                                {selectedSize} {selectedDrinkType}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm text-gray-500 font-medium">Price</div>
                              <span className="text-3xl font-bold text-black">
                                ${calculateTotalPrice().toFixed(2)}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {isSpecial() && (
                    <>
                      {/* Combo 1 - Slice with toppings, salad, soda */}
                      {isCombo1() && (
                        <div className="space-y-1 sm:space-y-2">
                          <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                            <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                              Select Your Toppings (1 included, additional $1.00 each)
                            </span>
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5 max-h-60 sm:max-h-72 overflow-y-auto pr-1 sm:pr-2">
                            {toppingOptions.map((topping) => {
                              const isSelected = selectedToppings.includes(topping)
                              const extraCharge = isSelected && selectedToppings.indexOf(topping) > 0
                              return (
                                <button
                                  key={topping}
                                  onClick={() => handleToppingToggle(topping)}
                                  className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${isSelected
                                    ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                    : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                                    }`}
                                >
                                  {isSelected && (
                                    <div className="absolute -top-1.5 -right-1.5 w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                      <svg className="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                      </svg>
                                    </div>
                                  )}
                                  <div className="text-center space-y-0.5">
                                    <div className="font-semibold text-xs leading-tight">{topping}</div>
                                    {extraCharge && (
                                      <div className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-red-600'}`}>
                                        +$1.00
                                      </div>
                                    )}
                                  </div>
                                </button>
                              )
                            })}
                          </div>
                          {selectedToppings.length > 0 && null}
                        </div>
                      )}

                      {/* Combo 1 - Drink Selection */}
                      {isCombo1() && (
                        <div className="space-y-1 sm:space-y-2">
                          <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                            <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                              Choose Your Drink Type
                            </span>
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5 max-h-60 sm:max-h-72 overflow-y-auto pr-1 sm:pr-2">
                            {drinkTypeOptions["12oz"].map((drinkType) => {
                              const isSelected = selectedDrinkType === drinkType
                              return (
                                <button
                                  key={drinkType}
                                  onClick={() => setSelectedDrinkType(drinkType)}
                                  className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${isSelected
                                      ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                      : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                                    }`}
                                >
                                  {isSelected && (
                                    <div className="absolute -top-1.5 -right-1.5 w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                      <svg className="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                      </svg>
                                    </div>
                                  )}
                                  <div className="text-center space-y-0.5">
                                    <div className="font-semibold text-xs leading-tight">{drinkType}</div>
                                  </div>
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )}

                      {/* Combo 2 - Slice-style flavor chooser + toppings */}
                      {isCombo2() && (
                        <>
                          {/* Choose Flavor - same as slice but without showing prices */}
                          {selectedItem.flavors && (
                            <div className="space-y-1 sm:space-y-2">
                              <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                                <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                                  Choose Flavor
                                </span>
                              </label>
                              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5">
                                {selectedItem.flavors.map((flavor: any) => (
                                  <button
                                    key={flavor.name}
                                    onClick={() => setSelectedFlavor(flavor.name)}
                                    className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${selectedFlavor === flavor.name
                                      ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                      : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                                      }`}
                                  >
                                    {selectedFlavor === flavor.name && (
                                      <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                      </div>
                                    )}
                                    <div className="text-center space-y-0.5">
                                      <div className="font-semibold text-xs leading-tight">{flavor.name}</div>
                                    </div>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Toppings - BYO first 4 free, others $0.50; specialty all $0.50 */}
                          <div className="space-y-1 sm:space-y-2">
                            <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                              <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                                Add toppings
                              </span>
                            </label>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5 max-h-60 sm:max-h-72 overflow-y-auto pr-1 sm:pr-2">
                              {toppingOptions.map((topping) => {
                                const isSelected = selectedToppings.includes(topping)
                                const index = selectedToppings.indexOf(topping)
                                const isBuildYourOwnFlavor = selectedFlavor === "Build Your Own"

                                // Show "+$0.50" for chargeable toppings based on rules
                                const extraCharge = isBuildYourOwnFlavor
                                  ? isSelected && index >= 4
                                  : isSelected

                                return (
                                  <button
                                    key={topping}
                                    onClick={() => handleToppingToggle(topping)}
                                    className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${isSelected
                                      ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                      : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                                      }`}
                                  >
                                    {isSelected && (
                                      <div className="absolute -top-1.5 -right-1.5 w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                        <svg className="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                      </div>
                                    )}
                                    <div className="text-center space-y-0.5">
                                      <div className="font-semibold text-xs leading-tight">{topping}</div>
                                      {extraCharge && (
                                        <div className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-red-600'}`}>
                                          +$0.50
                                        </div>
                                      )}
                                    </div>
                                  </button>
                                )
                              })}
                            </div>
                          </div>

                          {/* Drink selection for Combo 2 */}
                          <div className="space-y-1 sm:space-y-2">
                            <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                              <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                                Choose Your Drink Type
                              </span>
                            </label>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5 max-h-60 sm:max-h-72 overflow-y-auto pr-1 sm:pr-2">
                              {drinkTypeOptions["12oz"].map((drinkType) => {
                                const isSelected = selectedDrinkType === drinkType
                                return (
                                  <button
                                    key={drinkType}
                                    onClick={() => setSelectedDrinkType(drinkType)}
                                    className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${isSelected
                                      ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                      : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                                      }`}
                                  >
                                    {isSelected && (
                                      <div className="absolute -top-1.5 -right-1.5 w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                        <svg className="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                      </div>
                                    )}
                                    <div className="text-center space-y-0.5">
                                      <div className="font-semibold text-xs leading-tight">{drinkType}</div>
                                    </div>
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        </>
                      )}

                      {/* Pickup Special - Size selection and toppings */}
                      {isPickupSpecial() && itemSizes.length > 0 && (
                        <div className="space-y-1 sm:space-y-2">
                          <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                            <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                              Select Your Toppings (1 included, additional $3.00 each)
                            </span>
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5 max-h-60 sm:max-h-72 overflow-y-auto pr-1 sm:pr-2">
                            {toppingOptions.map((topping) => {
                              const isSelected = selectedToppings.includes(topping)
                              const extraCharge = isSelected && selectedToppings.indexOf(topping) > 0
                              return (
                                <button
                                  key={topping}
                                  onClick={() => handleToppingToggle(topping)}
                                  className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${isSelected
                                    ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                    : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                                    }`}
                                >
                                  {isSelected && (
                                    <div className="absolute -top-1.5 -right-1.5 w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                      <svg className="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                      </svg>
                                    </div>
                                  )}
                                  <div className="text-center space-y-0.5">
                                    <div className="font-semibold text-xs leading-tight">{topping}</div>
                                    {extraCharge && (
                                      <div className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-red-600'}`}>
                                        +$3.00
                                      </div>
                                    )}
                                  </div>
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )}

                      {/* 18" Extra Large — Up to Three Toppings */}
                      {selectedItem.name === "18\" Extra Large — Up to Three Toppings" && (
                        <div className="space-y-1 sm:space-y-2">
                          <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                            <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                              Select Your Toppings (up to 3 toppings)
                            </span>
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5 max-h-60 sm:max-h-72 overflow-y-auto pr-1 sm:pr-2">
                            {toppingOptions.map((topping) => {
                              const isSelected = selectedToppings.includes(topping)
                              const isDisabled = selectedToppings.length >= 3 && !isSelected
                              return (
                                <button
                                  key={topping}
                                  onClick={() => {
                                    if (!isDisabled || isSelected) {
                                      handleToppingToggle(topping)
                                    }
                                  }}
                                  disabled={isDisabled}
                                  className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${isSelected
                                    ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                    : isDisabled
                                      ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                                      : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                                    }`}
                                >
                                  {isSelected && (
                                    <div className="absolute -top-1.5 -right-1.5 w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                      <svg className="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                      </svg>
                                    </div>
                                  )}
                                  <div className="text-center space-y-0.5">
                                    <div className="font-semibold text-xs leading-tight">{topping}</div>
                                  </div>
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )}

                      {/* Specialty Pizza (up to 6 toppings) */}
                      {isSpecialtyPizza6Toppings() && (
                        <div className="space-y-1 sm:space-y-2">
                          <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                            <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                              Select Your Toppings (up to 6 toppings)
                            </span>
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5 max-h-60 sm:max-h-72 overflow-y-auto pr-1 sm:pr-2">
                            {toppingOptions.map((topping) => {
                              const isSelected = selectedToppings.includes(topping)
                              const isDisabled = selectedToppings.length >= 6 && !isSelected
                              return (
                                <button
                                  key={topping}
                                  onClick={() => {
                                    if (!isDisabled || isSelected) {
                                      handleToppingToggle(topping)
                                    }
                                  }}
                                  disabled={isDisabled}
                                  className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${isSelected
                                    ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                    : isDisabled
                                      ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                                      : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                                    }`}
                                >
                                  {isSelected && (
                                    <div className="absolute -top-1.5 -right-1.5 w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                      <svg className="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                      </svg>
                                    </div>
                                  )}
                                  <div className="text-center space-y-0.5">
                                    <div className="font-semibold text-xs leading-tight">{topping}</div>
                                  </div>
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )}

                      {/* Large 16 inch One Topping + 2 Liter Soda */}
                      {selectedItem.name === "Large 16 inch One Topping + 2 Liter Soda" && (
                        <div className="space-y-2 sm:space-y-3">
                          <div className="space-y-1 sm:space-y-2">
                            <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                              <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                                Select Your Toppings (1 included, additional $1.00 each)
                              </span>
                            </label>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5 max-h-60 sm:max-h-72 overflow-y-auto pr-1 sm:pr-2">
                              {toppingOptions.map((topping) => {
                                const isSelected = selectedToppings.includes(topping)
                                const extraCharge = isSelected && selectedToppings.indexOf(topping) > 0
                                return (
                                  <button
                                    key={topping}
                                    onClick={() => handleToppingToggle(topping)}
                                    className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${isSelected
                                      ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                      : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                                      }`}
                                  >
                                    {isSelected && (
                                      <div className="absolute -top-1.5 -right-1.5 w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                        <svg className="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                      </div>
                                    )}
                                    <div className="text-center space-y-0.5">
                                      <div className="font-semibold text-xs leading-tight">{topping}</div>
                                      {extraCharge && (
                                        <div className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-red-600'}`}>
                                          +$1.00
                                        </div>
                                      )}
                                    </div>
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                          <div className="space-y-1 sm:space-y-2">
                            <label className="text-sm font-semibold text-gray-800">
                              Choose Your 2 Liter Drink Type
                            </label>
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-1.5 max-h-60 sm:max-h-72 overflow-y-auto pr-1 sm:pr-2">
                              {drinkTypeOptions["2liter"].map((drinkType) => {
                                const isSelected = selectedDrinkType === drinkType
                                return (
                                  <button
                                    key={drinkType}
                                    onClick={() => setSelectedDrinkType(drinkType)}
                                    className={`relative p-1.5 sm:p-2.5 border rounded-md transition-all duration-200 hover:scale-102 group ${isSelected
                                        ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                        : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                                      }`}
                                  >
                                    {isSelected && (
                                      <div className="absolute -top-1.5 -right-1.5 w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                        <svg className="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                      </div>
                                    )}
                                    <div className="text-center space-y-0.5">
                                      <div className="font-semibold text-xs leading-tight">{drinkType}</div>
                                    </div>
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Family Special — Two Mediums/Larges */}
                      {isFamilySpecial() && (() => {
                        const toppingConfig = (selectedItem as any)?.toppingConfig
                        const maxToppings = toppingConfig?.maxToppings ?? 3
                        const pizzaLabels = toppingConfig?.pizzaLabels || ["Pizza 1", "Pizza 2"]
                        return (
                        <div className="space-y-2 sm:space-y-3">
                          <label className="text-lg font-bold text-gray-800 mb-1 sm:mb-2">
                            <span className="bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                              Select Your Toppings (up to {maxToppings} topping{maxToppings > 1 ? 's' : ''} per pizza)
                            </span>
                          </label>
                          <div className="bg-yellow-50 p-2 rounded-lg border-l-4 border-yellow-400">
                            <p className="text-sm text-yellow-800">
                              {toppingConfig?.note || `Note: Gluten free crust not available for this special. Each pizza includes up to ${maxToppings} toppings at no extra charge.`}
                            </p>
                          </div>
                          <div className="grid sm:grid-cols-2 gap-2 sm:gap-3">
                            {["pizzaOne", "pizzaTwo"].map((key, index) => {
                              const pizzaKey = key as 'pizzaOne' | 'pizzaTwo'
                              const toppings = familySpecialToppings[pizzaKey]
                              const pizzaLabel = pizzaLabels[index] || `Pizza ${index + 1}`
                              return (
                                <div key={pizzaKey} className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <p className="text-sm font-semibold text-gray-800">{pizzaLabel} Toppings</p>
                                    <span className="text-xs text-gray-500">{toppings.length}/{maxToppings} selected</span>
                                  </div>
                                  <div className="grid grid-cols-2 gap-1 sm:gap-1.5 max-h-48 sm:max-h-56 overflow-y-auto pr-1">
                                    {toppingOptions.map((topping) => {
                                      const isSelected = toppings.includes(topping)
                                      return (
                                        <button
                                          key={topping}
                                          onClick={() => handleFamilyToppingToggle(pizzaKey, topping)}
                                          className={`relative p-1.5 sm:p-2 border rounded-md transition-all duration-200 hover:scale-102 ${isSelected
                                              ? "bg-gradient-to-br from-red-500 via-red-600 to-orange-600 text-white border-red-600 shadow-md"
                                              : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:shadow-sm hover:bg-gray-50"
                                            }`}
                                        >
                                          {isSelected && (
                                            <div className="absolute -top-1.5 -right-1.5 w-5 h-5 sm:w-6 sm:h-6 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                              <svg className="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                              </svg>
                                            </div>
                                          )}
                                          <div className="text-center space-y-0.5">
                                            <div className="font-semibold text-xs leading-tight">{topping}</div>
                                          </div>
                                        </button>
                                      )
                                    })}
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        </div>
                        )
                      })()}

                      {/* Price Display for Specials */}
                      <div className="bg-gradient-to-r from-red-50 to-orange-50 p-3 sm:p-4 rounded-2xl border-2 border-red-100">
                        <div className="flex items-center justify-between">
                          <div className="space-y-1 sm:space-y-2">
                            {selectedSize && (
                              <div className="text-sm text-gray-700 font-semibold">
                                Size: {selectedSize} - ${itemSizes.find((s: any) => s.name === selectedSize)?.price || selectedItem.basePrice}
                              </div>
                            )}
                            {isFamilySpecial() ? (
                              <div className="space-y-1">
                                <div className="text-sm text-gray-600 font-medium">
                                  Pizza 1 Toppings: {familySpecialToppings.pizzaOne.length > 0 ? familySpecialToppings.pizzaOne.length + " items" : "None"}
                                  {familySpecialToppings.pizzaOne.length > 0 && familySpecialToppings.pizzaOne.map((topping) => (
                                    <div key={topping} className="text-xs text-gray-500 ml-2">
                                      • {topping}
                                    </div>
                                  ))}
                                </div>
                                <div className="text-sm text-gray-600 font-medium">
                                  Pizza 2 Toppings: {familySpecialToppings.pizzaTwo.length > 0 ? familySpecialToppings.pizzaTwo.length + " items" : "None"}
                                  {familySpecialToppings.pizzaTwo.length > 0 && familySpecialToppings.pizzaTwo.map((topping) => (
                                    <div key={topping} className="text-xs text-gray-500 ml-2">
                                      • {topping}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ) : (
                              selectedToppings.length > 0 && (
                                <div className="text-sm text-gray-600 font-medium">
                                  Extra toppings: {selectedToppings.length} items
                                  {selectedToppings.map((topping) => {
                                    // Calculate topping price based on special type
                                    let toppingPrice = 0
                                    if (selectedItem.name === "Combo 1") {
                                      toppingPrice = selectedToppings.indexOf(topping) > 0 ? 1.00 : 0
                                    } else if (selectedItem.name === "Combo 2") {
                                      toppingPrice = selectedToppings.indexOf(topping) >= 4 ? 1.00 : 0
                                    } else if (selectedItem.name === "Large 16 inch One Topping + 2 Liter Soda") {
                                      toppingPrice = selectedToppings.indexOf(topping) > 0 ? 1.00 : 0
                                    } else if (selectedSize) {
                                      const basePrice = toppingPricing[selectedSize as keyof typeof toppingPricing] || 1.50
                                      toppingPrice = basePrice
                                    }
                                    return (
                                      <div key={topping} className="text-xs text-gray-500 ml-2">
                                        • {topping}{toppingPrice > 0 ? ` - $${toppingPrice.toFixed(2)}` : ""}
                                      </div>
                                    )
                                  })}
                                </div>
                              )
                            )}
                            {selectedItem.name === "Large 16 inch One Topping + 2 Liter Soda" && selectedDrinkType && (
                              <div className="text-sm text-gray-600 font-medium">
                                Drink: 2 Liter {selectedDrinkType}
                              </div>
                            )}
                            {isCombo1() && selectedDrinkType && (
                              <div className="text-sm text-gray-600 font-medium">
                                Drink: 12 oz {selectedDrinkType}
                              </div>
                            )}
                            {selectedExtras.length > 0 && (
                              <div className="text-sm text-gray-600 font-medium">
                                Extras: {selectedExtras.length} items
                                {selectedExtras.map((extra) => {
                                  const extraOption = extraOptions.find(opt => opt.name === extra)
                                  return (
                                    <div key={extra} className="text-xs text-gray-500 ml-2">
                                      • {extra} - ${extraOption?.price || 0}
                                    </div>
                                  )
                                })}
                              </div>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="text-sm text-gray-500 font-medium">Total Price</div>
                            <span className="text-3xl font-bold text-black">
                              ${calculateTotalPrice().toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-1 sm:space-y-2">
                        <label className="text-sm font-medium">
                          Special Instructions:
                        </label>
                        <textarea
                          value={specialInstructions}
                          onChange={(e) => setSpecialInstructions(e.target.value)}
                          placeholder="Any special requests for your special (e.g., sauce on the side, substitute toppings, etc.)..."
                          className="w-full p-1.5 sm:p-2 border border-gray-300 rounded-lg text-sm resize-none"
                          rows={3}
                        />
                      </div>
                    </>
                  )}

                  {isSides() && (
                    <div className="bg-gradient-to-r from-orange-50 to-red-50 p-3 sm:p-4 rounded-2xl border-2 border-orange-100">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1 sm:space-y-2">
                          <div className="text-sm text-gray-700 font-semibold">
                            {selectedItem?.name}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500 font-medium">Price</div>
                          <span className="text-3xl font-bold text-black">
                            ${calculateTotalPrice().toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
          {/* FOOTER BUTTONS (always after fragment children above) */}
          <div className="p-3 sm:p-6 bg-transparent mt-auto border-t border-gray-100 relative z-10">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-xl font-bold text-gray-700 border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500 transition-all duration-300 hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={() => {
                    setSelectedQuantity(Math.max(1, selectedQuantity - 1))
                  }}
                  disabled={selectedQuantity <= 1}
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="text-lg font-bold w-6 text-center transition-all duration-300 transform hover:scale-110 hover:text-red-600">{selectedQuantity}</span>
                <button
                  className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-xl font-bold text-gray-700 border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500 transition-all duration-300 hover:scale-110"
                  onClick={() => {
                    setSelectedQuantity(selectedQuantity + 1)
                  }}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
              <Button
                onClick={() => {
                  if (isEditMode) {
                    handleSaveChanges()
                  } else {
                    handleAddToCart()
                  }
                }}
                className="flex-1 max-w-xs h-16 px-4 text-sm font-semibold rounded-2xl bg-red-600 hover:bg-gray-800 text-white flex items-center justify-center gap-2 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-110 hover:rotate-1 transform"
                size="lg"
              >
                <span className="text-lg text-white">{isEditMode ? "✓" : "+"}</span>
                <span className="font-extrabold text-white">{isEditMode ? "Save Changes" : "Add to Cart"}</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


