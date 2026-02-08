import { NextRequest, NextResponse } from 'next/server'

const VOICEBIT_API_KEY = process.env.NEXT_PUBLIC_VOICEBIT_API_KEY || 'P6Brc8ba6viy4JS4ba98vlwTuk2KYzirqt0uex5WKoA'
const VOICEBIT_API_URL = process.env.NEXT_PUBLIC_VOICEBIT_API_URL || 'https://api-dev.voicebit.ai/api/v1'
const RESTAURANT_ID = process.env.NEXT_PUBLIC_VOICEBIT_RESTAURANT_ID || '724b6926-856b-4f56-928d-12ae4eab6288'
const CHECKOUT_URL = process.env.NEXT_PUBLIC_VOICEBIT_CHECKOUT_URL || 'https://checkout-dev.voicebit.ai'

export async function POST(request: NextRequest) {
  try {
    const orderData = await request.json()
    

    // Format the payload according to VoiceBit's init-web-order schema
    const workingPayload = {
      rawdata_id: orderData.rawdata_id || "web-order",
      restaurant_id: orderData.restaurant_id || RESTAURANT_ID,
      customer_phone: orderData.customer_phone,
      customer_name: orderData.customer_name,
      source: orderData.source || "web",
      notes: orderData.notes || "",
      is_order: true,
      order_number: orderData.order_number || Math.floor(Math.random() * 900000) + 100000,
      line_items: orderData.line_items || [],
      parsed_data: {
        order_type: orderData.parsed_data?.order_type || "pickup",
        ...(orderData.parsed_data?.scheduled_time && {
          scheduled_time: orderData.parsed_data.scheduled_time
        })
      },
      subtotal: Number(orderData.subtotal) || 0,
      tax: Number(orderData.tax) || 0,
      total: Number(orderData.total) || 0
    }

    // Validate required fields
    if (!workingPayload.restaurant_id) {
      console.error('Missing restaurant_id in payload')
      return NextResponse.json({ error: 'Missing restaurant_id' }, { status: 400 })
    }
    
    if (!workingPayload.customer_name) {
      console.error('Missing customer_name in payload')
      return NextResponse.json({ error: 'Missing customer_name' }, { status: 400 })
    }
    
    if (!workingPayload.customer_phone) {
      console.error('Missing customer_phone in payload')
      return NextResponse.json({ error: 'Missing customer_phone' }, { status: 400 })
    }
    
    if (!workingPayload.line_items || workingPayload.line_items.length === 0) {
      console.error('Missing or empty line_items in payload')
      return NextResponse.json({ error: 'Missing line_items' }, { status: 400 })
    }

    
    const response = await fetch(`${VOICEBIT_API_URL}/callreports/init-web-order`, {
      method: 'POST',
      headers: {
        'X-API-Key': VOICEBIT_API_KEY,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(workingPayload),
    })


    if (!response.ok) {
      const errorText = await response.text()
      console.error('VoiceBit API error:', response.status, errorText)
      console.error('Request payload that failed:', JSON.stringify(workingPayload, null, 2))
      
      return NextResponse.json(
        { 
          success: false,
          error: `VoiceBit API error: ${response.status} ${response.statusText}`,
          details: errorText,
          requestPayload: workingPayload
        },
        { status: response.status }
      )
    }

    const result = await response.json()
    
    // Check if we got an order_id in the response
    if (result.order_id) {
      const checkoutUrl = `${CHECKOUT_URL}/${result.order_id}`
      
      return NextResponse.json({
        success: true,
        voiceBitResponse: result,
        orderId: result.order_id,
        checkoutUrl: checkoutUrl,
        message: 'Order created successfully! Navigate to checkout URL.'
      })
    } else {
      return NextResponse.json({
        success: false,
        error: 'No order_id received from VoiceBit API',
        response: result
      })
    }

  } catch (error) {
    console.error('Error in VoiceBit API route:', error)
    return NextResponse.json(
      { 
        success: false,
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
