'use client'

import { useState, useEffect } from "react"
import Image from "next/image"
import Vapi from '@vapi-ai/web'
import VapiWidget from "./VapiWidget"

interface AIButtonProps {
  isModalOpen?: boolean
}

export default function AIButton({ isModalOpen = false }: AIButtonProps) {
  // AI button state
  const [showAIMessage, setShowAIMessage] = useState(false)

  // Vapi state for mobile AI
  const [vapi, setVapi] = useState<Vapi | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isConnecting, setIsConnecting] = useState(false)

  // AI message timer effect - cycle: show for 4s, hide for 10s
  useEffect(() => {
    const showMessage = () => {
      setShowAIMessage(true)

      // Hide message after 4 seconds
      setTimeout(() => {
        setShowAIMessage(false)

        // Show message again after 10 seconds
        setTimeout(showMessage, 10000)
      }, 4000)
    }

    // Start the cycle immediately
    showMessage()

    return () => { }
  }, [])

  // Initialize Vapi instance for mobile AI
  useEffect(() => {
    const vapiInstance = new Vapi(process.env.NEXT_PUBLIC_VAPI_API_KEY || "612d1dae-2848-4e6e-9f2c-480d8250d48a")
    setVapi(vapiInstance)

    // Event listeners
    const handleCallStart = () => {
      setIsConnected(true)
      setIsConnecting(false)
    }

    const handleCallEnd = () => {
      setIsConnected(false)
      setIsConnecting(false)
    }

    const handleError = (error: any) => {
      console.error('Vapi error - Mobile:', error)
      setIsConnecting(false)
    }

    // Add event listeners
    vapiInstance.on('call-start', handleCallStart)
    vapiInstance.on('call-end', handleCallEnd)
    vapiInstance.on('error', handleError)

    // Cleanup function
    return () => {
      if (vapiInstance) {
        vapiInstance.off('call-start', handleCallStart)
        vapiInstance.off('call-end', handleCallEnd)
        vapiInstance.off('error', handleError)
        vapiInstance.stop()
      }
    }
  }, [])

  // Mobile AI button functions
  const startCall = async () => {
    if (vapi) {
      setIsConnecting(true)

      // Add timeout to prevent infinite loading
      const timeoutId = setTimeout(() => {
        setIsConnecting(false)
        console.error('Connection timeout - taking too long to connect')
      }, 10000) // 10 second timeout

      try {
        await vapi.start(process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID || "4633f754-f0ed-49d7-a315-24f4da3e5592")
        clearTimeout(timeoutId)
      } catch (error) {
        console.error('Failed to start call:', error)
        setIsConnecting(false)
        clearTimeout(timeoutId)
      }
    }
  }

  const endCall = () => {
    if (vapi) {
      vapi.stop()
    }
  }

  return (
    <>
      {/* AI Logo - Only visible on desktop */}
      <div className="hidden md:block fixed bottom-24 right-4 z-[9999]" style={{
        animation: 'float 3s ease-in-out infinite'
      }}>
        <div
          className="cursor-pointer"
          onClick={() => {
            // Trigger the VapiWidget start call
            const vapiWidget = document.querySelector('[data-vapi-widget]') as HTMLElement;
            if (vapiWidget) {
              const startButton = vapiWidget.querySelector('button') as HTMLButtonElement;
              if (startButton && !startButton.disabled) {
                startButton.click();
              }
            }
          }}
        >
          <Image
            src="/images/logo/AI logo.png"
            alt="AI Assistant"
            width={80}
            height={80}
            style={{
              borderRadius: '50%',
              boxShadow: '0 4px 12px rgba(18, 165, 148, 0.3)',
              transition: 'all 0.3s ease'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'scale(1.1)';
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(18, 165, 148, 0.4)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(18, 165, 148, 0.3)';
            }}
          />
        </div>
      </div>

      {/* AI Conversation Button - Desktop Only */}
      <div className="hidden md:block fixed bottom-4 right-4 z-[9998]">
        <VapiWidget
          apiKey={process.env.NEXT_PUBLIC_VAPI_API_KEY || "612d1dae-2848-4e6e-9f2c-480d8250d48a"}
          assistantId={process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID || "4633f754-f0ed-49d7-a315-24f4da3e5592"}
        />
      </div>

      {/* AI Button - Mobile Only - Bottom Right */}
      <div className={`fixed bottom-4 right-4 z-[9998] md:hidden transition-opacity duration-200 ${!isModalOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <button
          onClick={isConnected ? endCall : startCall}
          disabled={isConnecting}
          className={`ai-button rounded-full shadow-lg focus:outline-none focus:ring-2 focus:ring-gray-400 transition-all duration-200 relative overflow-hidden ${isConnecting
            ? 'cursor-not-allowed'
            : isConnected
              ? 'hover:scale-105'
              : 'hover:scale-105'
            }`}
          style={{
            width: '72px',
            height: '72px',
            padding: '0'
          }}
          aria-label={isConnected ? 'Stop talking to AI' : 'Ask our AI'}
        >
          {isConnecting ? (
            <div className="w-full h-full bg-gray-400 rounded-full flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : isConnected ? (
            <div className="w-full h-full bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center text-white">
              <span className="text-sm font-bold">Stop</span>
            </div>
          ) : (
            <Image
              src="/images/logo/AI logo.png"
              alt="AI Assistant"
              width={72}
              height={72}
              className="rounded-full object-cover w-full h-full"
              style={{
                boxShadow: '0 4px 12px rgba(18, 165, 148, 0.3)'
              }}
            />
          )}

          {/* Connection indicator */}
          {isConnected && (
            <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-green-400 rounded-full animate-pulse border border-white"></div>
          )}
        </button>
          
        {/* AI Message Banner - Compact */}
        {showAIMessage && (
          <div className="ai-message-compact absolute bottom-full right-0 mb-6 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap shadow-xl border border-white transform transition-all duration-300 animate-pulse">
            Ask Our AI
          </div>
        )}
      </div>
    </>
  )
}
