import type { Metadata } from 'next'
import './globals.css'
import { Toaster } from 'sonner'
import Image from "next/image";
import ConditionalFooter from '@/components/ui/conditional-footer'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'),
  title: "New York Pizza and Pasta",
  description: 'Order Online for Pickup Or Delivery!',
  generator: 'v0.dev',
  openGraph: {
    title: "New York Pizza and Pasta",
    description: 'Order Online for Pickup Or Delivery!',
    type: 'website',
    locale: 'en_US',
    siteName: "New York Pizza and Pasta",
    images: [
      {
        url: '/images/logo/nyphill-new.png',
        width: 1200,
        height: 630,
        alt: "NYP Pleasant Hill Logo",
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: "New York Pizza and Pasta",
    description: 'Order Online for Pickup Or Delivery!',
    images: ['/images/logo/nyphill-new.png'],
  },
  other: {
    'og:image:width': '1200',
    'og:image:height': '630',
  },
}



export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <title>New York Pizza and Pasta</title>
        <link rel="icon" href="/images/logo/nyphill-new.png" />
        {/* Add meta tags for mobile and theme color */}
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#6366f1" />
        {/* Speech recognition handled via Web Speech API; no external script needed */}
      </head>
      <body className="bg-background min-h-screen flex flex-col">
        <main className="flex-1">{children}</main>
        <ConditionalFooter />
        <Toaster />
      </body>
    </html>
  );
}
