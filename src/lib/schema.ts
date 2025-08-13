// Local Business Schema for better Google My Business integration
export const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": "https://kaashirath.com",
  "name": "Kaashirath Enterprises",
  "alternateName": "काशीरथ एंटरप्राइजेज",
  "description": "Leading export company from Varanasi-Kashi, Uttar Pradesh specializing in textiles, handloom, garments, spices, fresh vegetables, and grains with government subsidy benefits.",
  "url": "https://kaashirath.com",
  "telephone": "+91-9811130661",
  "email": "kaashirathenterprises@gmail.com",
  "priceRange": "$$",
  "paymentAccepted": "Cash, Credit Card, Bank Transfer, LC, TT",
  "currenciesAccepted": "INR, USD, EUR, GBP",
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
  "openingHoursSpecification": [
    {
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
    }
  ],
  "contactPoint": [
    {
      "@type": "ContactPoint",
      "telephone": "+91-9811130661",
      "contactType": "customer service",
      "email": "kaashirathenterprises@gmail.com",
      "availableLanguage": ["Hindi", "English"],
      "areaServed": "Worldwide"
    },
    {
      "@type": "ContactPoint",
      "telephone": "+91-9811130661",
      "contactType": "sales",
      "email": "kaashirathenterprises@gmail.com",
      "availableLanguage": ["Hindi", "English"],
      "areaServed": "Worldwide"
    }
  ],
  "sameAs": [
    "https://facebook.com/kaashirathenterprises",
    "https://linkedin.com/company/kaashirathenterprises",
    "https://instagram.com/kaashirathenterprises"
  ],
  "foundingLocation": {
    "@type": "Place",
    "name": "Varanasi-Kashi, Uttar Pradesh, India"
  },
  "areaServed": [
    {
      "@type": "Country",
      "name": "India"
    },
    {
      "@type": "Place",
      "name": "Worldwide"
    }
  ],
  "knowsAbout": [
    "Textile Export",
    "Handloom Products",
    "Banarasi Sarees", 
    "Indian Spices",
    "Fresh Vegetables Export",
    "Grains Export",
    "Government Subsidy Export",
    "International Shipping",
    "Bulk Orders",
    "Export-Import Business"
  ],
  "makesOffer": [
    {
      "@type": "Offer",
      "itemOffered": {
        "@type": "Product",
        "name": "Premium Textiles and Handloom Products",
        "category": "Textiles",
        "description": "Authentic Banarasi sarees, premium silk fabrics, traditional handwoven textiles"
      },
      "businessFunction": "http://purl.org/goodrelations/v1#Sell",
      "price": "1200-25000",
      "priceCurrency": "INR"
    },
    {
      "@type": "Offer", 
      "itemOffered": {
        "@type": "Product",
        "name": "Authentic Indian Spices",
        "category": "Food",
        "description": "Premium turmeric, cardamom, black pepper, cinnamon from certified organic farms"
      },
      "businessFunction": "http://purl.org/goodrelations/v1#Sell",
      "price": "180-1200",
      "priceCurrency": "INR"
    },
    {
      "@type": "Offer",
      "itemOffered": {
        "@type": "Product", 
        "name": "Fresh Vegetables",
        "category": "Food",
        "description": "Export-quality onions, potatoes, tomatoes with cold chain logistics"
      },
      "businessFunction": "http://purl.org/goodrelations/v1#Sell",
      "price": "15-80",
      "priceCurrency": "INR"
    }
  ],
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "Export Products Catalog",
    "itemListElement": [
      {
        "@type": "OfferCatalog",
        "name": "Textiles & Handloom",
        "description": "Premium fabrics and handwoven products from Varanasi"
      },
      {
        "@type": "OfferCatalog", 
        "name": "Garments",
        "description": "Ready-to-wear clothing and ethnic wear"
      },
      {
        "@type": "OfferCatalog",
        "name": "Spices & Flavours", 
        "description": "Premium quality spices from Indian farms"
      },
      {
        "@type": "OfferCatalog",
        "name": "Fresh Vegetables",
        "description": "Fresh produce with cold chain logistics"
      },
      {
        "@type": "OfferCatalog",
        "name": "Grains & Cereals",
        "description": "Traditional Indian grains and cereals"
      }
    ]
  }
}

// Website Schema
export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "Kaashirath Enterprises",
  "url": "https://kaashirath.com", 
  "description": "Leading export company from Varanasi-Kashi, Uttar Pradesh specializing in textiles, spices, vegetables, grains with government subsidy benefits.",
  "publisher": {
    "@type": "Organization",
    "name": "Kaashirath Enterprises"
  },
  "potentialAction": {
    "@type": "SearchAction",
    "target": "https://kaashirath.com/search?q={search_term_string}",
    "query-input": "required name=search_term_string"
  }
}

// Organization Schema  
export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Kaashirath Enterprises", 
  "alternateName": "काशीरथ एंटरप्राइजेज",
  "url": "https://kaashirath.com",
  "logo": {
    "@type": "ImageObject",
    "url": "https://kaashirath.com/logo.png",
    "width": 300,
    "height": 100
  },
  "description": "Government-certified export company from Varanasi-Kashi, UP specializing in premium textiles, spices, vegetables, grains with international quality standards.",
  "foundingDate": "2010",
  "foundingLocation": {
    "@type": "Place", 
    "name": "Varanasi-Kashi, Uttar Pradesh, India"
  },
  "slogan": "From Sacred Kashi to Global Markets — We Export Excellence",
  "legalName": "Kaashirath Enterprises",
  "taxID": "UP-GST-123456789", // Replace with actual GST number
  "duns": "123456789", // Replace with actual DUNS number if available
  "naics": "424990", // Wholesale trade classification
  "isicV4": "4690", // International Standard Industrial Classification
  "vatID": "UP-VAT-123456789" // Replace with actual VAT number
}
