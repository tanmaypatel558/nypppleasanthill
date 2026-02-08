'use client'

import { X, AlertTriangle } from "lucide-react"

interface OvenIssueModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function OvenIssueModal({ isOpen, onClose }: OvenIssueModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
        >
          <X className="h-5 w-5 text-gray-600" />
        </button>

        {/* Header with icon */}
        <div className="bg-gradient-to-r from-orange-50 to-red-50 p-6 text-center">
          <div className="flex justify-center mb-4">
            <div className="bg-orange-100 p-4 rounded-full">
              <AlertTriangle className="h-8 w-8 text-orange-600" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Important Notice
          </h2>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="text-center space-y-4">
            <p className="text-gray-700 text-lg leading-relaxed">
              One oven down & Running only on one.
            </p>
            <p className="text-gray-700 text-lg leading-relaxed">
              We are unable to serve pizza slices as one of our ovens is not working. 
              Also please expect slightly longer preparation times.
            </p>
            <p className="text-gray-600 font-medium">
              Thank you for understanding!
            </p>
          </div>

          {/* Action button */}
          <div className="mt-8">
            <button
              onClick={onClose}
              className="w-full py-3 px-6 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-semibold transition-colors duration-200 shadow-md hover:shadow-lg"
            >
              Close message
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
