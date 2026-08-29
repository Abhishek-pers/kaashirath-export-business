# 🏛️ Kaashirath Export Business Website

> **Government-subsidized textile export business platform with advanced customer analytics and sales targeting**

[![Next.js](https://img.shields.io/badge/Next.js-15.4.6-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.1.6-blue)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.3.2-38B2AC)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-green)](https://nodejs.org/)

## 🌟 Overview

Kaashirath is a comprehensive export-import business website specializing in textiles, garments, handloom products, spices, vegetables, and grains from Uttar Pradesh, India. Built with modern web technologies and featuring advanced customer analytics for business growth.

## 🎯 Key Features

### 🛒 **E-Commerce Platform**
- **6 Product Categories**: Textiles, Garments, Handloom, Spices, Vegetables, Grains
- **Smart Cart System**: Real-time cart management with localStorage persistence
- **Advanced Search**: Global search with real-time filtering
- **Quote System**: Automated quotation generation for bulk orders

### 📊 **Advanced Analytics Dashboard**
- **Customer Clickstream Tracking**: Real-time user behavior monitoring
- **Geographic Intelligence**: IP-based location tracking and market analysis
- **Interest Scoring Algorithm**: Automated lead qualification (90%+ = immediate call)
- **Sales Targeting**: Personalized outreach recommendations
- **Export Data**: CSV download for CRM integration

### 🔐 **Authentication & User Management**
- **Role-based Access**: Admin and Client portals
- **JWT Security**: Secure authentication with bcrypt password hashing
- **Excel Upload**: Admin product management via spreadsheet upload
- **Order Tracking**: Complete purchase order workflow

### 🌍 **International Export Focus**
- **Government Subsidy Benefits**: Competitive pricing advantage
- **Multi-currency Support**: International pricing display
- **Export Documentation**: Automated paperwork generation
- **Global Shipping**: Worldwide delivery capabilities

## Installation & Setup

### Prerequisites
- Node.js 18 or higher
- npm, yarn, or pnpm

### Installation
1. Clone the repository or download the files
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   ```
   
4. Configure your environment variables in `.env.local`:
   - `DATABASE_URL` for the database
   - `JWT_SECRET` — required, the app refuses to start without it
   - SMTP settings for contact form
   - Google OAuth credentials (optional, enables "Continue with Google")
   - Google Analytics ID (optional)
   - Facebook Pixel ID (optional)

5. Create the database schema:
   ```bash
   npx prisma migrate deploy
   npx prisma generate
   ```

### Sign-in credentials

This project ships with **no default accounts and no hardcoded passwords**.
Publishing working credentials in a public repository would hand anyone who
clones it full administrator access to a live deployment, so the first admin
is created by you at install time:

```bash
# Choose your own strong password
$env:ADMIN_EMAIL="you@example.com"; $env:ADMIN_PASSWORD="<a long unique password>"
node scripts/seed-admin.js
```

The script hashes the password with bcrypt before storing it and will refuse
weak or common passwords. Everyone else signs up through `/signup`, or with
Google if OAuth is configured. Store the password in a password manager, not
in the repository — `CREDENTIALS.local.md` is git-ignored for local notes.

### Development
Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production
```bash
npm run build
npm start
```

## Configuration

### Email Setup
The contact form requires SMTP configuration. Update these variables in `.env.local`:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@yourcompany.com
ADMIN_EMAIL=info@yourcompany.com
```

For Gmail, you'll need to:
1. Enable 2-factor authentication
2. Generate an app password
3. Use the app password in SMTP_PASS

### Analytics (Optional)
Add tracking codes in your environment variables:
```env
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
NEXT_PUBLIC_FB_PIXEL_ID=XXXXXXXXXXXXXXX
```

## Customization

### Company Information
Update the following files with your company details:
- `src/components/layout/Header.tsx` - Company name and logo
- `src/components/layout/Footer.tsx` - Contact information
- `src/app/contact/page.tsx` - Contact details
- `src/app/layout.tsx` - Meta information

### Products
Add your products in:
- `src/app/products/textiles/page.tsx`
- `src/app/products/garments/page.tsx` (to be created)
- `src/app/products/handloom/page.tsx` (to be created)

### Colors & Styling
The design uses a heritage-inspired color scheme defined in `tailwind.config.js`:
- Primary colors (business)
- Heritage colors (gold, saffron, maroon, emerald)
- Custom utility classes

## Deployment

### Vercel (Recommended)
1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Other Platforms
The site can be deployed to any platform supporting Next.js:
- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify

## Domain & Hosting Recommendations

### Domain
- Choose a professional domain reflecting your business
- Consider .com, .co.in, or .export extensions
- Examples: uptextiles.com, yourcompanyname.export

### Hosting Options
1. **Vercel** (Recommended for Next.js)
   - Automatic deployments
   - Global CDN
   - Free SSL certificate

2. **Netlify**
   - Good for static sites
   - Form handling features
   - Free tier available

3. **DigitalOcean App Platform**
   - More control over infrastructure
   - Competitive pricing

## SEO Features

### Built-in SEO
- Meta tags for all pages
- OpenGraph social sharing
- Structured data markup
- Clean, semantic URLs
- Image alt texts
- Performance optimized

### Google Analytics Integration
Add your Google Analytics tracking ID to start collecting visitor data for marketing campaigns.

### Social Media Integration
- Facebook Pixel ready for retargeting campaigns
- Social sharing meta tags
- Social media links in footer

## Security Features

- Contact form validation
- CORS protection
- Environment variable protection
- Secure email handling

## Admin Panel (Future Enhancement)

The current version includes basic product display. For easy content management, consider adding:
- Headless CMS integration (Sanity, Strapi, or Contentful)
- Database for lead management
- Admin dashboard for product updates

## Support & Maintenance

### Regular Updates
- Keep dependencies updated
- Monitor security advisories
- Update content regularly

### Backup
- Code backed up in version control
- Environment variables documented
- Contact form submissions logged

## License

This project is proprietary software for UP Textiles Export Company.

## Contact

For technical support or customization requests, contact the development team.

---

Built with ❤️ for authentic Indian textile exports
