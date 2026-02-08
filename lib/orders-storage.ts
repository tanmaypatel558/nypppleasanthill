// Shared orders storage for API routes
export interface Order {
  id: string
  customerName: string
  customerPhone: string
  customerAddress?: string
  deliveryAddress?: string
  items: any[]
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

// In-memory orders storage
let orders: Order[] = []

// In-memory flag for online order lock
let ordersOpen = true

export const ordersStorage = {
  // Get all orders
  getAllOrders: () => orders,
  
  // Get order by ID
  getOrderById: (id: string) => orders.find(order => order.id === id),
  
  // Add new order
  addOrder: (order: Order) => {
    orders.push(order)
    return order
  },
  
  // Update order
  updateOrder: (id: string, updates: Partial<Order>) => {
    const orderIndex = orders.findIndex(order => order.id === id)
    if (orderIndex === -1) return null
    
    orders[orderIndex] = { ...orders[orderIndex], ...updates }
    return orders[orderIndex]
  },
  
  // Delete order
  deleteOrder: (id: string) => {
    const orderIndex = orders.findIndex(order => order.id === id)
    if (orderIndex === -1) return false
    
    orders.splice(orderIndex, 1)
    return true
  },
  
  // Get orders open status
  getOrdersOpen: () => ordersOpen,
  
  // Set orders open status
  setOrdersOpen: (open: boolean) => {
    ordersOpen = open
    return ordersOpen
  }
}
