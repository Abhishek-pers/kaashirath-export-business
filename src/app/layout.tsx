import './globals.css'
import '../styles/responsive.css'
import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { CartProvider } from '@/contexts/CartContext'
import { AuthProvider } from '@/contexts/AuthContext'
import Cart from '@/components/ui/Cart'
import ChatAgent from '@/components/chat/SmartChatAgent'

const inter = Inter({ subsets: ['latin'] })
const playfair = Playfair_Display({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Kaashirath Enterprises - Premium Export Company | Textiles, Spices, Vegetables from Varanasi-Kashi, UP',
  description: 'Leading export company from Varanasi-Kashi, Uttar Pradesh. Premium textiles, handloom, garments, spices, fresh vegetables, grains with government subsidy benefits. Direct factory prices, bulk orders, international shipping.',
  keywords: 'export company Varanasi, Kashi textiles export, Banarasi saree export, UP government subsidy export, Indian spices export, fresh vegetables export, grains export, handloom export Varanasi, textile manufacturer Kashi, bulk export orders India, international shipping Varanasi, export import Uttar Pradesh, wholesale textiles India, premium Indian products export',
  authors: [{ name: 'Kaashirath Enterprises' }],
  creator: 'Kaashirath Enterprises',
  publisher: 'Kaashirath Enterprises',
  robots: 'index, follow, max-image-preview:large',
  viewport: 'width=device-width, initial-scale=1',
  verification: {
    google: 'your-google-verification-code', // Add your Google Search Console verification
  },
  openGraph: {
    title: 'Kaashirath Enterprises - Premium Export Company from Varanasi-Kashi, UP',
    description: 'Leading export company from Varanasi-Kashi, Uttar Pradesh. Premium textiles, spices, vegetables, grains with government subsidy benefits.',
    type: 'website',
    url: 'https://kaashirath.com', // Replace with your actual domain
    siteName: 'Kaashirath Enterprises',
    locale: 'en_IN',
    images: [
      {
        url: '/og-image.jpg', // Add this image to your public folder
        width: 1200,
        height: 630,
        alt: 'Kaashirath Enterprises - Export Company from Varanasi-Kashi',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kaashirath Enterprises - Premium Export Company from Varanasi-Kashi',
    description: 'Leading export company specializing in textiles, spices, vegetables from Varanasi-Kashi, UP',
    images: ['/og-image.jpg'],
  },
  alternates: {
    canonical: 'https://kaashirath.com', // Replace with your actual domain
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="canonical" href="https://kaashirath.com" />
        <meta name="geo.region" content="IN-UP" />
        <meta name="geo.placename" content="Varanasi, Uttar Pradesh" />
        <meta name="geo.position" content="25.3176;82.9739" />
        <meta name="ICBM" content="25.3176, 82.9739" />
        
        {/* Structured Data for SEO */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "name": "Kaashirath Enterprises",
              "alternateName": "काशीरथ एंटरप्राइजेज",
              "url": "https://kaashirath.com",
              "logo": "https://kaashirath.com/logo.png",
              "description": "Leading export company from Varanasi-Kashi, Uttar Pradesh specializing in textiles, handloom, garments, spices, fresh vegetables, and grains with government subsidy benefits.",
              "address": {
                "@type": "PostalAddress",
                "streetAddress": "Varanasi-Kashi",
                "addressLocality": "Varanasi",
                "addressRegion": "Uttar Pradesh",
                "addressCountry": "IN"
              },
              "geo": {
                "@type": "GeoCoordinates",
                "latitude": 25.3176,
                "longitude": 82.9739
              },
              "contactPoint": {
                "@type": "ContactPoint",
                "telephone": "+91-9811130661",
                "email": "kaashirathenterprises@gmail.com",
                "contactType": "customer service",
                "availableLanguage": ["Hindi", "English"]
              },
              "sameAs": [
                "https://facebook.com/kaashirathenterprises",
                "https://linkedin.com/company/kaashirathenterprises"
              ],
              "foundingLocation": {
                "@type": "Place",
                "name": "Varanasi-Kashi, Uttar Pradesh, India"
              },
              "areaServed": "Worldwide",
              "knowsAbout": [
                "Textile Export",
                "Handloom Products",
                "Banarasi Sarees",
                "Indian Spices",
                "Fresh Vegetables Export",
                "Grains Export",
                "Government Subsidy Export"
              ],
              "makesOffer": {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Product",
                  "name": "Export Products",
                  "category": "Textiles, Spices, Vegetables, Grains"
                },
                "businessFunction": "http://purl.org/goodrelations/v1#Sell"
              }
            })
          }}
        />
        
        {/* Local Business Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "LocalBusiness",
              "name": "Kaashirath Enterprises",
              "image": "https://kaashirath.com/logo.png",
              "@id": "https://kaashirath.com",
              "url": "https://kaashirath.com",
              "telephone": "+91-9811130661",
              "email": "kaashirathenterprises@gmail.com",
              "address": {
                "@type": "PostalAddress",
                "streetAddress": "Varanasi-Kashi",
                "addressLocality": "Varanasi",
                "addressRegion": "Uttar Pradesh",
                "postalCode": "221001",
                "addressCountry": "IN"
              },
              "geo": {
                "@type": "GeoCoordinates",
                "latitude": 25.3176,
                "longitude": 82.9739
              },
              "openingHoursSpecification": {
                "@type": "OpeningHoursSpecification",
                "dayOfWeek": [
                  "Monday",
                  "Tuesday",
                  "Wednesday",
                  "Thursday",
                  "Friday",
                  "Saturday"
                ],
                "opens": "09:00",
                "closes": "18:00"
              },
              "sameAs": [
                "https://facebook.com/kaashirathenterprises",
                "https://linkedin.com/company/kaashirathenterprises"
              ]
            })
          }}
        />
      </head>
      <body className={inter.className}>
        <AuthProvider>
          <CartProvider>
            <Header />
            <main className="min-h-screen">
              {children}
            </main>
            <Footer />
            <Cart />
            <ChatAgent />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
