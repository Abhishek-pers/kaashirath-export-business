import Head from 'next/head'
import { localBusinessSchema, websiteSchema, organizationSchema } from '@/lib/schema'

interface SEOProps {
  title?: string
  description?: string
  keywords?: string
  canonical?: string
  ogImage?: string
  ogType?: string
  structured?: boolean
  location?: {
    city: string
    state: string
    country: string
  }
}

export default function SEO({
  title = "Kaashirath Enterprises - Premium Export Company from Varanasi-Kashi, UP",
  description = "Leading export company from Varanasi-Kashi, Uttar Pradesh. Premium textiles, spices, vegetables, grains with government subsidy benefits. International shipping worldwide.",
  keywords = "export company Varanasi, Kashi textiles export, UP government certified exports, international shipping, bulk orders India",
  canonical = "https://kaashirath.com",
  ogImage = "/og-image.jpg",
  ogType = "website",
  structured = true,
  location = {
    city: "Varanasi-Kashi",
    state: "Uttar Pradesh", 
    country: "India"
  }
}: SEOProps) {
  const fullTitle = title.includes('Kaashirath') ? title : `${title} | Kaashirath Enterprises`
  
  return (
    <Head>
      {/* Basic Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="author" content="Kaashirath Enterprises" />
      <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <link rel="canonical" href={canonical} />
      
      {/* Language and Region */}
      <meta httpEquiv="content-language" content="en-IN" />
      <meta name="geo.region" content="IN-UP" />
      <meta name="geo.placename" content={`${location.city}, ${location.state}`} />
      <meta name="geo.position" content="25.3176;82.9739" />
      <meta name="ICBM" content="25.3176, 82.9739" />
      
      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={ogType} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="Kaashirath Enterprises - Export Company from Varanasi-Kashi" />
      <meta property="og:site_name" content="Kaashirath Enterprises" />
      <meta property="og:locale" content="en_IN" />
      
      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="twitter:image:alt" content="Kaashirath Enterprises - Export Company from Varanasi-Kashi" />
      
      {/* Business Meta */}
      <meta name="rating" content="5.0" />
      <meta name="price" content="$$" />
      <meta name="availability" content="in stock" />
      <meta name="business:contact_data:street_address" content="Varanasi-Kashi" />
      <meta name="business:contact_data:locality" content="Varanasi" />
      <meta name="business:contact_data:region" content="Uttar Pradesh" />
      <meta name="business:contact_data:postal_code" content="221001" />
      <meta name="business:contact_data:country_name" content="India" />
      <meta name="business:contact_data:phone_number" content="+91-9811130661" />
      <meta name="business:contact_data:email" content="kaashirathenterprises@gmail.com" />
      
      {/* Additional SEO */}
      <meta name="theme-color" content="#800000" />
      <meta name="msapplication-TileColor" content="#800000" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      <meta name="apple-mobile-web-app-title" content="Kaashirath Enterprises" />
      
      {/* Favicon */}
      <link rel="icon" href="/favicon.ico" />
      <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
      <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
      <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
      <link rel="manifest" href="/site.webmanifest" />
      
      {/* Structured Data */}
      {structured && (
        <>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(localBusinessSchema)
            }}
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(websiteSchema)
            }}
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(organizationSchema)
            }}
          />
        </>
      )}
      
      {/* Preconnect for Performance */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      
      {/* Google Analytics - Replace with your GA ID */}
      <script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
      <script
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'GA_MEASUREMENT_ID');
          `
        }}
      />
    </Head>
  )
}
