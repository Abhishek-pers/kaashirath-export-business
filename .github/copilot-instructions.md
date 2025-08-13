<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# UP Textiles Export Business Website - Copilot Instructions

This is a professional export-import business website for textile, garment, and handloom products from Uttar Pradesh, India.

## Project Overview
- **Framework**: Next.js 15 with App Router and TypeScript
- **Styling**: Tailwind CSS with custom heritage-inspired design system
- **Business**: Government-subsidized textile export company
- **Target Audience**: International buyers, distributors, and importers

## Design System
- **Primary Colors**: Professional blue/orange gradient (`primary-600`, `primary-700`)
- **Heritage Colors**: Gold (#FFD700), Saffron (#FF8C00), Maroon (#800000), Emerald (#50C878)
- **Typography**: Inter (sans-serif) and Playfair Display (serif) fonts
- **Theme**: Indian heritage with modern professional aesthetics

## Code Style Guidelines
- Use TypeScript for all new components
- Follow Next.js App Router conventions
- Use Tailwind utility classes with custom components
- Implement responsive design (mobile-first approach)
- Use semantic HTML elements
- Include proper accessibility attributes

## Component Patterns
- Use `'use client'` directive for interactive components
- Implement consistent spacing with `section-padding` and `container-max` classes
- Use `heritage-gradient` for accent elements
- Follow the established button styles (`btn-primary`, `btn-secondary`)
- Include loading states and error handling

## Content Guidelines
- Maintain professional, business-oriented tone
- Emphasize government subsidy benefits and quality assurance
- Include specific product details (MOQ, pricing, specifications)
- Focus on international export markets
- Highlight traditional Indian craftsmanship

## API & Forms
- Contact form submissions go to `/api/contact` route
- Include proper validation and error handling
- Send acknowledgment emails to customers
- Log inquiries for follow-up

## SEO Requirements
- Include proper meta tags for all pages
- Use semantic heading hierarchy (h1 → h2 → h3)
- Add alt text for images
- Implement structured data where applicable
- Optimize for international textile/export keywords

## Performance Considerations
- Optimize images and use proper aspect ratios
- Implement lazy loading for below-fold content
- Use Next.js built-in optimizations
- Minimize bundle size with tree shaking

When working on this project, prioritize:
1. Professional appearance and trustworthiness
2. Clear product information and pricing
3. Easy navigation and user experience
4. Government certification and quality emphasis
5. International market appeal
