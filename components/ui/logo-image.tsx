"use client"

import { useState, useEffect } from "react"

interface LogoImageProps {
  src: string
  alt: string
  width?: number
  height?: number
  className?: string
  priority?: boolean
}

export function LogoImage({ 
  src, 
  alt, 
  width = 120, 
  height = 40, 
  className = "", 
  priority = true 
}: LogoImageProps) {
  const [useFallback, setUseFallback] = useState(false)
  const [hasError, setHasError] = useState(false)
  const [imageSrc, setImageSrc] = useState(src)

  // Check if AVIF is supported
  useEffect(() => {
    const checkAVIFSupport = async () => {
      if (src.includes('.avif')) {
        try {
          const canvas = document.createElement('canvas')
          const ctx = canvas.getContext('2d')
          if (ctx) {
            // Try to create an image with AVIF
            const img = new Image()
            img.onload = () => {
              // AVIF is supported
              setImageSrc(src)
            }
                         img.onerror = () => {
               // AVIF not supported, use fallback
               setImageSrc('/images/placeholders/placeholder-logo.png')
               setUseFallback(true)
             }
            img.src = src
          }
        } catch (error) {
          setImageSrc('/images/placeholders/placeholder-logo.png')
          setUseFallback(true)
        }
      }
    }

    checkAVIFSupport()
  }, [src])

  const handleError = () => {
    if (!hasError) {
      setHasError(true)
      const fallbackSrc = '/images/placeholders/placeholder-logo.png'
      if (fallbackSrc && fallbackSrc !== imageSrc) {
        setImageSrc(fallbackSrc)
      }
    }
  }

  if (hasError) {
    return (
      <div className={`bg-gray-100 flex items-center justify-center ${className}`} style={{ width, height }}>
        <div className="text-center px-2">
          <div className="w-6 h-6 bg-gray-400 rounded mx-auto mb-1"></div>
          <p className="text-[10px] leading-tight text-gray-500 font-semibold break-words">New York Pizza and Pasta</p>
        </div>
      </div>
    )
  }

  return (
    <img
      src={imageSrc}
      alt={alt}
      width={width}
      height={height}
      className={className}
      onError={handleError}
      loading={priority ? "eager" : "lazy"}
      style={{ maxWidth: '100%', height: 'auto' }}
    />
  )
} 