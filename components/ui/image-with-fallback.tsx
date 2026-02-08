"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { ImageIcon } from "lucide-react"

interface ImageWithFallbackProps {
  src: string
  alt: string
  width?: number
  height?: number
  fill?: boolean
  className?: string
  fallbackSrc?: string
  priority?: boolean
}

export function ImageWithFallback({
  src,
  alt,
  width = 200,
  height = 200,
  fill = false,
  className = "",
  fallbackSrc = "/images/logo/nyphill-new.png",
  priority = false
}: ImageWithFallbackProps) {
  // Trim whitespace from src to prevent Next.js Image errors
  const trimmedSrc = src?.trim() || src
  const trimmedFallbackSrc = fallbackSrc?.trim() || fallbackSrc
  
  const [imageSrc, setImageSrc] = useState(trimmedSrc)
  const [hasError, setHasError] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const trimmed = src?.trim() || src
    setImageSrc(trimmed)
    setHasError(false)
    setIsLoading(true)
  }, [src])

  const handleError = () => {
    if (!hasError) {
      setHasError(true)
      if (trimmedFallbackSrc && trimmedFallbackSrc !== imageSrc) {
        setImageSrc(trimmedFallbackSrc)
      }
    }
  }

  const handleLoad = () => {
    setIsLoading(false)
  }

  if (hasError) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-100 ${className}`}
        style={fill ? { position: 'absolute', inset: 0 } : { width, height }}
      >
        <div className="text-center">
          <ImageIcon className="h-8 w-8 text-gray-400 mx-auto mb-2" />
          <p className="text-xs text-gray-500">Image unavailable</p>
        </div>
      </div>
    )
  }

  const imageProps = fill
    ? {
      src: imageSrc,
      alt,
      fill: true,
      className: `${className} ${isLoading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`,
      onError: handleError,
      onLoad: handleLoad,
      priority: priority,
      sizes: "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
      quality: 75,
    }
    : {
      src: imageSrc,
      alt,
      width,
      height,
      className: `${className} ${isLoading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`,
      onError: handleError,
      onLoad: handleLoad,
      priority: priority,
      quality: 75,
    }

  return (
    <div className="relative">
      {isLoading && (
        <div
          className={`absolute inset-0 bg-gray-200 animate-pulse ${className}`}
          style={fill ? { position: 'absolute', inset: 0 } : { width, height }}
        />
      )}
      <Image
        {...imageProps}
      />
    </div>
  )
} 