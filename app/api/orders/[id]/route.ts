import { NextResponse } from "next/server"
import { ordersStorage } from "@/lib/orders-storage"

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const orderId = params.id
    
    
    
    // Find the order by ID
    const order = ordersStorage.getOrderById(orderId)
    
    if (!order) {
          return NextResponse.json({ error: "Order not found" }, { status: 404 })
  }
    return NextResponse.json(order)
  } catch (error) {
    console.error("Error fetching order:", error)
    return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 })
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const orderId = params.id
    const updates = await request.json()
    
    // Update the order
    const updatedOrder = ordersStorage.updateOrder(orderId, updates)
    
    if (!updatedOrder) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }
    
    return NextResponse.json(updatedOrder)
  } catch (error) {
    console.error("Error updating order:", error)
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 })
  }
}
