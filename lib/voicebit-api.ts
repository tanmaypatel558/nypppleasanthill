import { CartItem, VoiceBitOrderData } from './types'

const VOICEBIT_API_KEY = process.env.NEXT_PUBLIC_VOICEBIT_API_KEY || 'P6Brc8ba6viy4JS4ba98vlwTuk2KYzirqt0uex5WKoA'
const VOICEBIT_API_URL = process.env.NEXT_PUBLIC_VOICEBIT_API_URL || 'https://api-dev.voicebit.ai/api/v1'
const RESTAURANT_ID = process.env.NEXT_PUBLIC_VOICEBIT_RESTAURANT_ID || '724b6926-856b-4f56-928d-12ae4eab6288'
const CHECKOUT_URL = process.env.NEXT_PUBLIC_VOICEBIT_CHECKOUT_URL || 'https://checkout-dev.voicebit.ai'

export class VoiceBitAPI {
  private static generateOrderNumber(): number {
    return Math.floor(Math.random() * 900000) + 100000 // 6-digit number
  }





  private static formatItemNotes(item: CartItem): string {
    const notes: string[] = []

    // Define specialty pizzas that have default cheese
    const specialtyPizzas = [
      "White Truffle Pizza", "Meat Lover's Pizza", "Combination Pizza", "Greek Supreme Pizza",
      "Garlic Chicken Pizza", "New York Margherita Pizza", "New York White Pizza",
      "Barbeque Chicken Pizza", "Hawaiian Pizza", "Pesto Chicken Pizza", "Ray's Special", "Vegetarian Pizza"
    ]
    const isSpecialtyPizza = item.name && specialtyPizzas.includes(item.name)
    
    // Define specialty pizzas that DON'T have cheese selection in UI
    const pizzasWithoutCheeseSelection = [
      "White Truffle Pizza", "New York White Pizza", "New York Margherita Pizza"
    ]
    const hasNoCheeseSelection = item.name && pizzasWithoutCheeseSelection.includes(item.name)

    // Only add non-default customizations
    if (item.category === "sub") {
      // For subs, show sauce if it's not "No Sauce"
      if (item.sauce && item.sauce !== "No Sauce") {
        notes.push(`Sauce: ${item.sauce}`)
      }
    } else if (item.sauce && item.sauce !== "House Mix Red Sauce") {
      // For other items (pizza, pasta), show sauce if not default
      notes.push(`Sauce: ${item.sauce}`)
    }

    if (item.crust && item.crust !== "Regular") {
      notes.push(`Crust: ${item.crust}`)
    }

    // For cheese, only show if it's a non-default selection AND the pizza has cheese selection in UI
    if (item.cheese && !hasNoCheeseSelection) {
      if (isSpecialtyPizza) {
        // For specialty pizzas, only show cheese if it's NOT the default (Shredded Mozzarella)
        if (item.cheese !== "Shredded Mozzarella") {
          notes.push(`Base Cheese: ${item.cheese}`)
        }
      } else {
        // For build-your-own pizzas, show any non-default cheese
        if (item.cheese !== "Shredded Mozzarella") {
          notes.push(`Base Cheese: ${item.cheese}`)
        }
      }
    }

    if (item.preparation && item.preparation !== "Regular Cook") {
      notes.push(`Preparation: ${item.preparation}`)
    }

    // Add extras information (only if extras exist)
    if (item.extras && item.extras.length > 0) {
      notes.push(`Extras: ${item.extras.join(', ')}`)
    }

    // Add pasta-specific extras (meatballs and chicken) to notes as "Extra Protein"
    if (item.category === "pasta") {
      const proteinExtras: string[] = []
      
      if (item.extraMeatball && item.extraMeatball > 0) {
        const meatballText = item.extraMeatball === 1 ? "1 Meatball" : `${item.extraMeatball} Meatballs`
        proteinExtras.push(meatballText)
      }
      
      if (item.extraChicken && item.extraChicken > 0) {
        const chickenText = item.extraChicken === 1 ? "1 Chicken" : `${item.extraChicken} Chicken`
        proteinExtras.push(chickenText)
      }
      
      if (proteinExtras.length > 0) {
        notes.push(` Protein: ${proteinExtras.join(', ')}`)
      }
    }

    // Add ravioli type for toasted/fried ravioli (appetizer)
    if (item.category === "appetizer" && item.name && item.name.toLowerCase().includes("ravioli")) {
      if (item.ravioliType || item.pastaType) {
        const ravioliType = item.ravioliType || item.pastaType
        notes.push(`Filling: ${ravioliType}`)
      }
    }

    // Add special instructions
    if (item.specialInstructions) {
      notes.push(`Instructions: ${item.specialInstructions}`)
    }

    return notes.join(' ; ')
  }

  private static convertCartItemsToLineItems(items: CartItem[]) {
    return items.map(item => {
      const notes = this.formatItemNotes(item)
      
      // Format name with size
      let formattedName = item.name
      if (item.size) {
        // Extract size number for display
        const sizeMatch = item.size.match(/(\d+)/)
        if (sizeMatch) {
          const sizeNumber = sizeMatch[1]
          formattedName = `${sizeNumber}" ${item.name}`
        } else {
          formattedName = `${item.size} ${item.name}`
        }
      }

      // Keep pasta name clean (extras will be shown in notes)

      // Format toppings notes (only extra toppings)
      let toppingsNotes = ""
      
      // Check if this is a Family Special with familyToppings
      if (item.familyToppings && (item.familyToppings.pizzaOne || item.familyToppings.pizzaTwo || (item.familyToppings as any).pizza1 || (item.familyToppings as any).pizza2)) {
        const pizza1 = (item.familyToppings as any).pizzaOne || (item.familyToppings as any).pizza1 || []
        const pizza2 = (item.familyToppings as any).pizzaTwo || (item.familyToppings as any).pizza2 || []
        
        const p1Toppings = pizza1.length > 0 ? `P1: ${pizza1.join(', ')}` : 'P1: None'
        const p2Toppings = pizza2.length > 0 ? `P2: ${pizza2.join(', ')}` : 'P2: None'
        
        toppingsNotes = [p1Toppings, p2Toppings].join(' ; ')
      } else if (item.toppings && item.toppings.length > 0) {
        const toppingDetails = item.toppings.map(topping => {
          const portion = item.toppingApplication?.[topping] || 'whole'
          let portionAbbr = 'W'
          if (portion === 'left') portionAbbr = 'L'
          else if (portion === 'right') portionAbbr = 'R'
          return `${topping} (${portionAbbr})`
        })

        // Only show toppings if they exist (these are extra toppings)
        if (toppingDetails.length > 0) {
          toppingsNotes = `Toppings: ${toppingDetails.join(', ')}`
        }
      }

      // Combine notes with toppings
      const combinedNotes = [notes, toppingsNotes].filter(Boolean).join(' ; ')

      return {
        name: formattedName,
        quantity: item.quantity,
        price: Number(item.price), // Use the price as calculated by ItemModal (already includes toppings)
        notes: combinedNotes
      }
    })
  }



  static async submitOrder(orderData: {
    customerName?: string
    customerPhone?: string
    items: CartItem[]
    deliveryMethod: "pickup" | "delivery"
    pickupTime: "asap" | "schedule"
    scheduledDate?: string
    scheduledTime?: string
    subtotal: number
    deliveryFee?: number
    tax: number
    total: number
    notes?: string
    deliveryZipCode?: string
    appliedCoupon?: { code: string; discount: number }
  }): Promise<any> {
    const orderNumber = this.generateOrderNumber()
    
    try {
      
      // Convert cart items to line items (including toppings in notes and price)
      const allLineItems = this.convertCartItemsToLineItems(orderData.items)

      // Add delivery fee as a line item with special formatting (to display on VoiceBit checkout)
      if (orderData.deliveryMethod === "delivery-disabled") {
        if (orderData.deliveryFee !== undefined && orderData.deliveryFee > 0) {
          allLineItems.push({
            name: `Delivery Fee${orderData.deliveryZipCode ? ` to ${orderData.deliveryZipCode}` : ''}`,
            quantity: 1,
            price: Number(orderData.deliveryFee),
            notes: `Delivery fee for zip code ${orderData.deliveryZipCode || 'N/A'}`
          })
        } else {
          allLineItems.push({
            name: `Free Delivery${orderData.deliveryZipCode ? ` to ${orderData.deliveryZipCode}` : ''}`,
            quantity: 1,
            price: 0,
            notes: `Free delivery to zip code ${orderData.deliveryZipCode || 'N/A'}`
          })
        }
      }

      // Add coupon as the last line item (if applied)
      if (orderData.appliedCoupon) {
        allLineItems.push({
          name: `Coupon: ${orderData.appliedCoupon.code}`,
          quantity: 1,
          price: -Number(orderData.appliedCoupon.discount), // Negative price for discount
          notes: ``
        })
      }
      
      // Validate that we have line items
      if (allLineItems.length === 0) {
        throw new Error('No line items to submit')
      }

      // Format scheduled time if provided
      let scheduledTime: string | undefined
      if (orderData.pickupTime === "schedule" && orderData.scheduledDate && orderData.scheduledTime) {
        const scheduledDate = new Date(orderData.scheduledDate)
        const [hours, minutes] = orderData.scheduledTime.split(':')
        scheduledDate.setHours(parseInt(hours), parseInt(minutes), 0, 0)
        scheduledTime = scheduledDate.toISOString()
      }

      // Create notes - include order type (ASAP order or Scheduled order) and delivery zip code if delivery
      const deliveryNotes: string[] = []
      if (orderData.notes) {
        deliveryNotes.push(orderData.notes)
      }
      // Add delivery zip code for delivery orders
      if (orderData.deliveryMethod === "delivery-disabled" && orderData.deliveryZipCode) {
        deliveryNotes.push(`Zip Code: ${orderData.deliveryZipCode}`)
      }

      // Format customer name with delivery zip code for extra visibility
        // const customerNameWithZip = orderData.deliveryMethod === "delivery-disabled" && orderData.deliveryZipCode
        //   ? `${orderData.customerName || ""} (Zip: ${orderData.deliveryZipCode})`
        //   : orderData.customerName || ""

      const voiceBitData: VoiceBitOrderData = {
        // Use a neutral rawdata_id so the ticket doesn't show "WEB ORDER" before the notes
        rawdata_id: "",
        restaurant_id: RESTAURANT_ID,
        customer_name: orderData.customerName || "",
        customer_phone: orderData.customerPhone || "",
        source: "web",
        type: orderData.deliveryMethod || "pickup",
        notes: deliveryNotes.join(" | "),
        is_order: true,
        order_number: orderNumber,
        line_items: allLineItems.map(item => ({
          name: item.name,
          quantity: Number(item.quantity) || 1,
          price: Number(item.price) || 0,
          notes: item.notes || ""
        })),
        parsed_data: {
          order_type: orderData.deliveryMethod || "pickup"
        },
        // Subtotal on VoiceBit should include delivery fee so it matches displayed line items
        subtotal: Number(orderData.subtotal) + Number(orderData.deliveryFee || 0),
        tax: Number(orderData.tax) || 0,
        total: Number(orderData.total) || 0
      }


      const response = await fetch(`${VOICEBIT_API_URL}/callreports/init-web-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': VOICEBIT_API_KEY
        },
        body: JSON.stringify(voiceBitData),
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error('VoiceBit API error response:', errorText)
        throw new Error(`VoiceBit API error: ${response.status} ${response.statusText} - ${errorText}`)
      }

      const result = await response.json()
      
      if (response.ok) {
        return {
          success: true,
          orderNumber,
          orderId: result.order_id,
          checkoutUrl: `${CHECKOUT_URL}/${result.order_id}`,
          voiceBitResponse: result
        }
      } else {
        throw new Error(result.error || 'Failed to create order')
      }

    } catch (error) {
      console.error('Error submitting order to VoiceBit:', error)
      throw error
    }
  }
}
