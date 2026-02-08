export interface CartItem {
  id: number
  name: string
  category: "pizza" | "drink" | "salad" | "sub" | "pasta" | "appetizer" | "dessert" | "gyro" | "calzone" | "slidesItems" | "pizza-slice" | "wrap" | "special" | "chickenDinners" | "seafood" | "catering"
  type: "vegetarian" | "non-vegetarian" | "customizable" | "beverage"
  size?: string
  toppings?: string[]
  toppingApplication?: { [key: string]: 'left' | 'right' | 'whole' }
  sauce?: string
  crust?: string
  cheese?: string
  preparation?: string
  extras?: string[]
  flavor?: string
  dressing?: string
  drink?: string
  specialDrink?: string
  pastaSelection?: string
  pastaType?: string
  ravioliType?: string
  // Generic per-item option sets that can come from products-data
  fillingsOptions?: string[]
  familyToppings?: {
    pizzaOne: string[]
    pizzaTwo: string[]
  }
  specialInstructions?: string
  extraMeatball?: number
  extraChicken?: number
  price: number
  quantity: number
  image?: string
  icon?: string
  basePrice?: number
}

export interface Order {
  id: string
  customerName: string
  customerPhone: string
  customerAddress?: string
  deliveryAddress?: string
  items: CartItem[]
  deliveryMethod: "pickup" | "delivery"
  pickupTime: "asap" | "schedule"
  scheduledDate?: string
  scheduledTime?: string
  paymentMethod: string
  subtotal: number
  deliveryFee: number
  tax: number
  total: number
  tipAmount: number
  status: "pending" | "confirmed" | "preparing" | "ready" | "delivered" | "cancelled"
  estimatedDelivery: string
  createdAt: string
  notes?: string
  paymentStatus: "pending" | "paid" | "failed"
  savePaymentInfo?: boolean
  createAccount?: boolean
  accountData?: {
    email: string
    receiveDeals: boolean
  }
}

export interface VoiceBitOrderData {
  rawdata_id: string
  restaurant_id: string
  customer_phone?: string
  customer_name?: string
  source: string
  type: string
  notes: string
  is_order: boolean
  order_number: number
  line_items: Array<{
    name: string
    quantity: number
    price: number
    notes: string
  }>
  parsed_data: {
    order_type: "pickup" | "delivery"
    scheduled_time?: string
  }
  subtotal: number
  tax: number
  total: number
}
