import { NextResponse } from "next/server"
import { ordersStorage } from "@/lib/orders-storage"

// API key for admin actions (change this value as needed)
const ADMIN_API_KEY = "REPLACE_ME_WITH_YOUR_OWN_SECURE_KEY";

export async function GET(request: Request) {
  // If ?lockStatus=1, return lock status for frontend polling
  const url = new URL(request.url);
  if (url.searchParams.get("lockStatus") === "1") {
    return NextResponse.json({ ordersOpen: ordersStorage.getOrdersOpen() });
  }
  return NextResponse.json(ordersStorage.getAllOrders());
}

export async function POST(request: Request) {
  try {
    const orderData = await request.json()
    
    // Create new order with ID
    const newOrder = {
      id: `ORD-${Date.now()}`,
      ...orderData,
      status: "confirmed",
      createdAt: new Date().toISOString(),
    }
    
    // Add to orders storage
    ordersStorage.addOrder(newOrder)
    

    
    return NextResponse.json(newOrder, { status: 201 })
  } catch (error) {
    console.error("Error creating order:", error)
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 })
  }
}

// PATCH endpoint for admin to update order status or lock
export async function PATCH(request: Request) {
  try {
    const { action, orderId, status, apiKey, lock } = await request.json();
    // API key check for admin actions
    if (apiKey !== ADMIN_API_KEY) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (action === "updateStatus") {
      // Allowed statuses
      const allowed = ["confirmed", "in oven", "baked", "out for delivery", "delivered"];
      if (!allowed.includes(status)) {
        return NextResponse.json({ error: "Invalid status" }, { status: 400 });
      }
      const updatedOrder = ordersStorage.updateOrder(orderId, { status });
      if (!updatedOrder) {
        return NextResponse.json({ error: "Order not found" }, { status: 404 });
      }
      return NextResponse.json(updatedOrder);
    } else if (action === "setLock") {
      // Lock or unlock online orders
      const newStatus = ordersStorage.setOrdersOpen(!lock);
      return NextResponse.json({ ordersOpen: newStatus });
    } else {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    return NextResponse.json({ error: "Failed to process admin action" }, { status: 500 });
  }
}
