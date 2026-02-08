"use client"

import { usePathname } from 'next/navigation'
import { Facebook, Instagram } from 'lucide-react'

function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-8 px-4 mt-auto">
      <div className="container mx-auto text-center">
        <div className="text-sm text-gray-300 mb-4">
          Powered by <a href="https://voicebit.ai" className="text-blue-500">VoiceBit.ai</a>
        </div>
        <div className="text-sm text-gray-300 mb-4">
          <a href="/privacy-policy" className="text-blue-500">Privacy Policy</a> | 2025 NYP Pleasant Hill, Inc
        </div>

        <div className="text-sm text-gray-300">
          Get connected with us:&nbsp;
          <a
            href="https://www.facebook.com/NewYorkPizzaPleasantHIll/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
            className="inline-block text-blue-500 hover:text-blue-700 mx-2 p-2 rounded-full hover:bg-blue-100 transition-colors duration-200"
          >
            <Facebook className="inline-block w-6 h-6 sm:w-8 sm:h-8" />
          </a>
          <a
            href="https://www.instagram.com/nypizzapleasanthill/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="inline-block text-pink-500 hover:text-pink-700 mx-2 p-2 rounded-full hover:bg-pink-100 transition-colors duration-200"
          >
            <Instagram className="inline-block w-6 h-6 sm:w-8 sm:h-8" />
          </a>
        </div>
      </div>

    </footer>
  );
}

export default function ConditionalFooter() {
  const pathname = usePathname()
  const isHomePage = pathname === '/'

  if (!isHomePage) {
    return null
  }

  return <Footer />
}
