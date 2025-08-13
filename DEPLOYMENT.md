# Hosting & Deployment Guide - KashiPuri Exports

## 🚀 **Recommended Hosting Options**

### **1. Vercel (Recommended - Easy & Fast)**

#### **Why Vercel:**
- Built specifically for Next.js applications
- Automatic deployments from GitHub
- Global CDN and edge functions
- Free SSL certificates
- Excellent performance optimization
- Easy environment variable management

#### **Deployment Steps:**

1. **Prepare Repository:**
```bash
git init
git add .
git commit -m "Initial commit - KashiPuri Exports website"
```

2. **Push to GitHub:**
```bash
# Create new repository on GitHub first
git remote add origin https://github.com/yourusername/kashipuri-exports.git
git push -u origin main
```

3. **Deploy to Vercel:**
   - Visit [vercel.com](https://vercel.com)
   - Sign up with GitHub account
   - Click "New Project"
   - Import your GitHub repository
   - Configure environment variables
   - Deploy!

#### **Environment Variables for Vercel:**
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@kashipuriexports.com
ADMIN_EMAIL=sales@kashipuriexports.com
SALES_MANAGER_EMAIL=manager@kashipuriexports.com
NEXTAUTH_URL=https://your-domain.vercel.app
```

### **2. Netlify (Alternative Option)**

#### **Deployment Steps:**
1. Connect GitHub repository
2. Build command: `npm run build`
3. Publish directory: `.next`
4. Add environment variables
5. Deploy

### **3. Traditional Hosting (VPS/Dedicated)**

#### **For Advanced Users:**
- DigitalOcean Droplets
- AWS EC2 instances
- Google Cloud Platform
- Linode servers

---

## 🔧 **Production Configuration**

### **1. Next.js Configuration**

Create optimized production config:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Production optimizations
  compress: true,
  poweredByHeader: false,
  
  // Security headers
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains',
          },
        ],
      },
    ]
  },
  
  // Image optimization
  images: {
    domains: ['your-domain.com'],
    formats: ['image/webp', 'image/avif'],
  },
  
  // Enable experimental features
  experimental: {
    optimizeCss: true,
  },
}

module.exports = nextConfig
```

### **2. Package.json Scripts**

Add production scripts:

```json
{
  "scripts": {
    "dev": "next dev -p 3001",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "export": "next export",
    "analyze": "cross-env ANALYZE=true next build"
  }
}
```

---

## 🌐 **Custom Domain Setup**

### **1. Domain Configuration:**

1. **Purchase Domain:**
   - GoDaddy, Namecheap, or Cloudflare
   - Recommended: `kashipuriexports.com`

2. **DNS Configuration:**
   ```
   Type: CNAME
   Name: www
   Value: your-site.vercel.app
   
   Type: A
   Name: @
   Value: 76.76.19.61 (Vercel's IP)
   ```

3. **Vercel Domain Setup:**
   - Go to Vercel dashboard
   - Project Settings → Domains
   - Add your custom domain
   - Verify DNS configuration

### **2. SSL Certificate:**
- Automatic with Vercel/Netlify
- Free Let's Encrypt certificates
- Automatic renewal

---

## 📧 **Email Configuration**

### **1. Business Email Setup:**

#### **Option A: Google Workspace (Recommended)**
```
Cost: $6/user/month
Features: Professional email, calendar, drive
Setup: admin@kashipuriexports.com
```

#### **Option B: Microsoft 365**
```
Cost: $5/user/month
Features: Outlook, Teams, OneDrive
```

#### **Option C: Zoho Mail (Budget)**
```
Cost: Free for 5 users
Features: Basic email hosting
```

### **2. SMTP Configuration:**

#### **Gmail App Password Setup:**
1. Enable 2-factor authentication
2. Generate app-specific password
3. Use in environment variables

#### **Transactional Email Services:**
- **SendGrid**: 100 emails/day free
- **Mailgun**: 1000 emails/month free
- **AWS SES**: $0.10 per 1000 emails

---

## 🔒 **Security for Production**

### **1. Environment Variables:**

```env
# Production Environment Variables
NODE_ENV=production
NEXTAUTH_SECRET=generate-32-character-random-string
NEXTAUTH_URL=https://kashipuriexports.com

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=noreply@kashipuriexports.com
SMTP_PASS=your-app-specific-password
SMTP_FROM=noreply@kashipuriexports.com

# Business Emails
ADMIN_EMAIL=sales@kashipuriexports.com
SALES_MANAGER_EMAIL=manager@kashipuriexports.com

# Payment Gateway (Add when ready)
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLIC_KEY=pk_live_...
```

### **2. Security Checklist:**

- [ ] SSL certificate enabled
- [ ] Security headers configured
- [ ] Environment variables secured
- [ ] Rate limiting enabled
- [ ] Input validation implemented
- [ ] Error logging configured
- [ ] Backup systems in place

---

## 🏗️ **Step-by-Step Deployment**

### **Quick Deployment (Vercel - 15 minutes):**

1. **Create GitHub Repository:**
```bash
cd c:\Users\abhshukla\Downloads\Imp\Busi
git init
git add .
git commit -m "KashiPuri Exports - Initial deployment"
```

2. **Push to GitHub:**
```bash
# Create repository on github.com first
git remote add origin https://github.com/yourusername/kashipuri-exports.git
git push -u origin main
```

3. **Deploy to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - "New Project" → Import Git Repository
   - Select your repository
   - Add environment variables
   - Deploy!

4. **Configure Domain:**
   - Add custom domain in Vercel settings
   - Update DNS records
   - Wait for propagation (5-30 minutes)

### **Production Build Test:**

Before deploying, test locally:

```bash
npm run build
npm start
```

---

## 💰 **Hosting Costs Comparison**

### **Vercel:**
- **Free Tier**: Perfect for small business
- **Pro**: $20/month (custom domains, analytics)
- **Enterprise**: Custom pricing

### **Netlify:**
- **Free Tier**: 100GB bandwidth
- **Pro**: $19/month
- **Business**: $99/month

### **Traditional VPS:**
- **DigitalOcean**: $5-20/month
- **AWS**: $10-50/month (variable)
- **Google Cloud**: $10-30/month

### **Recommended for You:**
**Start with Vercel Free Tier** → Upgrade to Pro when business grows

---

## 🔧 **Post-Deployment Setup**

### **1. Analytics:**
```javascript
// Add to pages/_app.js
import { Analytics } from '@vercel/analytics/react'

export default function App({ Component, pageProps }) {
  return (
    <>
      <Component {...pageProps} />
      <Analytics />
    </>
  )
}
```

### **2. SEO Optimization:**
- Add sitemap.xml
- Configure robots.txt
- Set up Google Search Console
- Add structured data

### **3. Performance Monitoring:**
- Vercel Analytics
- Google PageSpeed Insights
- GTmetrix monitoring

---

## 🆘 **Common Issues & Solutions**

### **Build Errors:**
```bash
# Clear cache and rebuild
rm -rf .next
npm run build
```

### **Environment Variables Not Working:**
- Check variable names match exactly
- Restart deployment after adding variables
- Verify no trailing spaces

### **Email Not Sending:**
- Verify SMTP credentials
- Check Gmail app password
- Test with a simple email service

### **Domain Not Working:**
- Check DNS propagation (use dnschecker.org)
- Verify CNAME/A records
- Wait 24-48 hours for full propagation

---

## 📞 **Support Resources**

### **Vercel Support:**
- Documentation: [vercel.com/docs](https://vercel.com/docs)
- Community: [github.com/vercel/vercel](https://github.com/vercel/vercel)

### **Next.js Support:**
- Documentation: [nextjs.org/docs](https://nextjs.org/docs)
- Community: [github.com/vercel/next.js](https://github.com/vercel/next.js)

---

**Ready to Deploy?** Follow the Quick Deployment section above to get your website live in 15 minutes!

**Need Help?** Contact me with any deployment questions or issues.
