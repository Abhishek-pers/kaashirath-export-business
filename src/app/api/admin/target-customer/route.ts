import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import nodemailer from 'nodemailer'
import { requireJwtSecret } from '@/lib/authSecret'
import { isAdminRole } from '@/lib/authEdge'

// Mock database for tracking targeting campaigns
const targetingCampaigns = new Map()

export async function POST(request: NextRequest) {
  try {
    // Verify admin authentication
    const token = request.cookies.get('auth-token')?.value ?? request.cookies.get('auth_token')?.value
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const decoded = jwt.verify(token, requireJwtSecret()) as any
    
    if (!isAdminRole(decoded.role)) {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    const { customerId, method, customerData } = await request.json()

    if (!customerId || !method) {
      return NextResponse.json({ error: 'Customer ID and method required' }, { status: 400 })
    }

    // Create campaign record
    const campaignId = `campaign_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const campaign: {
      id: string
      customerId: unknown
      method: unknown
      customerData: unknown
      createdAt: string
      status: string
      adminId: unknown
      completedAt?: string
    } = {
      id: campaignId,
      customerId,
      method,
      customerData,
      createdAt: new Date().toISOString(),
      status: 'pending',
      adminId: decoded.userId
    }

    targetingCampaigns.set(campaignId, campaign)

    // Handle different targeting methods
    if (method === 'email') {
      await sendTargetedEmail(customerData, campaignId)
    } else if (method === 'call') {
      await scheduleCall(customerData, campaignId)
    }

    // Update campaign status
    campaign.status = 'completed'
    campaign.completedAt = new Date().toISOString()

    return NextResponse.json({
      success: true,
      campaignId,
      message: `Customer targeted successfully via ${method}`
    })

  } catch (error) {
    console.error('Customer targeting error:', error)
    return NextResponse.json({ error: 'Failed to target customer' }, { status: 500 })
  }
}

async function sendTargetedEmail(customerData: any, campaignId: string) {
  try {
    // Configure email transporter
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER || 'kaashirathenterprises@gmail.com',
        pass: process.env.EMAIL_PASS || 'your-app-password'
      }
    })

    // Generate personalized email content based on customer interests
    const emailContent = generatePersonalizedEmail(customerData)

    const mailOptions = {
      from: '"Kaashirath Enterprises" <kaashirathenterprises@gmail.com>',
      to: 'potential-customer@example.com', // In production, you'd have the actual email
      subject: emailContent.subject,
      html: emailContent.html,
      headers: {
        'X-Campaign-ID': campaignId,
        'X-Customer-Score': customerData.score?.toString() || '0'
      }
    }

    await transporter.sendMail(mailOptions)

    // Log the email campaign for tracking
    console.log(`Email campaign ${campaignId} sent for customer ${customerData.sessionId}`)

  } catch (error) {
    console.error('Email sending error:', error)
    throw error
  }
}

async function scheduleCall(customerData: any, campaignId: string) {
  try {
    // In a real implementation, this would integrate with a CRM system
    // For now, we'll create a call task and notify the sales team

    const callTask = {
      campaignId,
      customerId: customerData.sessionId,
      location: customerData.location,
      score: customerData.score,
      interests: customerData.interests,
      preferredTime: getOptimalCallTime(customerData.location),
      notes: generateCallNotes(customerData),
      status: 'scheduled',
      createdAt: new Date().toISOString()
    }

    // Send notification to sales team
    await notifySalesTeam(callTask)

    console.log(`Call scheduled for campaign ${campaignId}, customer ${customerData.sessionId}`)

  } catch (error) {
    console.error('Call scheduling error:', error)
    throw error
  }
}

function generatePersonalizedEmail(customerData: any) {
  const interests = customerData.interests || []
  const location = customerData.location || {}
  
  let subject = 'Exclusive Export Opportunities from Kaashirath Enterprises'
  let productFocus = 'premium textiles and handloom products'
  
  // Customize based on interests
  if (interests.includes('spices')) {
    subject = 'Premium Indian Spices - Special Export Pricing'
    productFocus = 'authentic Indian spices and seasonings'
  } else if (interests.includes('textiles')) {
    subject = 'Exclusive Textile Collections from Varanasi'
    productFocus = 'handwoven textiles and heritage fabrics'
  } else if (interests.includes('garments')) {
    subject = 'Traditional Indian Garments - Export Quality'
    productFocus = 'traditional Indian garments and clothing'
  }

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .header { background: linear-gradient(135deg, #8B4513, #DAA520); color: white; padding: 20px; text-align: center; }
            .content { padding: 20px; background: #f9f9f9; }
            .highlight { background: #fff3cd; padding: 15px; border-left: 4px solid #ffc107; margin: 20px 0; }
            .cta { background: #8B4513; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
            .footer { background: #333; color: white; padding: 20px; text-align: center; font-size: 12px; }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>🕸️ काशीरथ KAASHIRATH</h1>
            <p>Premium Export-Import Solutions from Varanasi-Kashi</p>
        </div>
        
        <div class="content">
            <h2>Exclusive Opportunity for ${location.city || 'Your'} Market</h2>
            
            <p>Dear Valued Partner,</p>
            
            <p>We noticed your interest in our ${productFocus} and wanted to reach out with a special offer tailored specifically for the ${location.country || 'international'} market.</p>
            
            <div class="highlight">
                <h3>🎯 Why Choose Kaashirath Enterprises?</h3>
                <ul>
                    <li><strong>Government Subsidized:</strong> UP Government backed export business</li>
                    <li><strong>Premium Quality:</strong> Direct from Varanasi-Kashi artisans</li>
                    <li><strong>Competitive Pricing:</strong> Wholesale rates for international buyers</li>
                    <li><strong>Certified Export:</strong> All international quality standards met</li>
                </ul>
            </div>
            
            ${generateInterestSpecificContent(interests)}
            
            <div class="highlight">
                <h3>🎁 Limited Time Offer</h3>
                <p><strong>Special discount of 15% on your first order</strong> when you place a minimum order worth $5,000 USD.</p>
                <p><em>This offer is valid for 7 days only!</em></p>
            </div>
            
            <p>Our export specialists are ready to discuss your specific requirements and provide detailed quotations.</p>
            
            <a href="mailto:kaashirathenterprises@gmail.com?subject=Export Inquiry - ${location.country || 'International'}" class="cta">
                Get Your Custom Quote Now
            </a>
            
            <p>Best regards,<br>
            <strong>Export Sales Team</strong><br>
            Kaashirath Enterprises<br>
            📧 kaashirathenterprises@gmail.com<br>
            📞 +91-9811130661</p>
        </div>
        
        <div class="footer">
            <p>© 2025 Kaashirath Enterprises | Varanasi-Kashi, Uttar Pradesh, India</p>
            <p>This email was sent because you showed interest in our export products.</p>
        </div>
    </body>
    </html>
  `

  return { subject, html }
}

function generateInterestSpecificContent(interests: string[]) {
  if (interests.includes('spices')) {
    return `
      <h3>🌶️ Premium Indian Spices Collection</h3>
      <ul>
        <li>Organic Turmeric - Direct from farms</li>
        <li>Authentic Garam Masala blends</li>
        <li>Premium Saffron from Kashmir</li>
        <li>Export-grade packaging available</li>
      </ul>
    `
  } else if (interests.includes('textiles')) {
    return `
      <h3>🧵 Heritage Textile Collection</h3>
      <ul>
        <li>Handwoven Banarasi Silk</li>
        <li>Traditional Khadi fabrics</li>
        <li>Premium Cotton textiles</li>
        <li>Custom designs and patterns</li>
      </ul>
    `
  } else if (interests.includes('garments')) {
    return `
      <h3>👗 Traditional Garment Collection</h3>
      <ul>
        <li>Handcrafted Sarees and Lehengas</li>
        <li>Men's Traditional Wear</li>
        <li>Ethnic Accessories</li>
        <li>Custom tailoring services</li>
      </ul>
    `
  }
  
  return `
    <h3>🏭 Complete Export Solutions</h3>
    <ul>
      <li>Textiles and Handloom Products</li>
      <li>Premium Indian Spices</li>
      <li>Traditional Garments</li>
      <li>Fresh Produce and Grains</li>
    </ul>
  `
}

function getOptimalCallTime(location: any) {
  // Calculate optimal call time based on customer's timezone
  if (!location?.country) return '10:00 AM IST'
  
  const timezones: { [key: string]: string } = {
    'United States': '9:00 AM EST (7:30 PM IST)',
    'United Kingdom': '2:00 PM GMT (7:30 PM IST)',
    'Germany': '3:00 PM CET (7:30 PM IST)',
    'Canada': '9:00 AM EST (7:30 PM IST)',
    'Australia': '10:00 AM AEST (5:30 AM IST)',
    'India': '10:00 AM IST'
  }
  
  return timezones[location.country] || '10:00 AM IST'
}

function generateCallNotes(customerData: any) {
  const notes = []
  
  notes.push(`Customer Score: ${customerData.score}%`)
  notes.push(`Page Views: ${customerData.pageViews}`)
  notes.push(`Cart Actions: ${customerData.cartActions}`)
  notes.push(`Time on Site: ${Math.round(customerData.timeOnSite / 60)} minutes`)
  
  if (customerData.interests?.length > 0) {
    notes.push(`Primary Interests: ${customerData.interests.join(', ')}`)
  }
  
  if (customerData.location) {
    notes.push(`Location: ${customerData.location.city}, ${customerData.location.country}`)
  }
  
  // Add suggested talking points
  notes.push('\nSuggested Talking Points:')
  notes.push('- Government subsidized pricing advantages')
  notes.push('- Quality certifications and export compliance')
  notes.push('- Custom packaging and branding options')
  notes.push('- Flexible payment terms for international buyers')
  
  return notes.join('\n')
}

async function notifySalesTeam(callTask: any) {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER || 'kaashirathenterprises@gmail.com',
        pass: process.env.EMAIL_PASS || 'your-app-password'
      }
    })

    const mailOptions = {
      from: '"Kaashirath Analytics" <kaashirathenterprises@gmail.com>',
      to: 'sales@kaashirathenterprises.com, kaashirathenterprises@gmail.com',
      subject: `New High-Value Prospect - Call Scheduled`,
      html: `
        <h2>🎯 New Sales Opportunity</h2>
        <p><strong>Campaign ID:</strong> ${callTask.campaignId}</p>
        <p><strong>Customer Score:</strong> ${callTask.score}%</p>
        <p><strong>Location:</strong> ${callTask.location?.city}, ${callTask.location?.country}</p>
        <p><strong>Interests:</strong> ${callTask.interests?.join(', ')}</p>
        <p><strong>Optimal Call Time:</strong> ${callTask.preferredTime}</p>
        
        <h3>Call Notes:</h3>
        <pre>${callTask.notes}</pre>
        
        <p><em>This lead was automatically generated from website analytics.</em></p>
      `
    }

    await transporter.sendMail(mailOptions)
  } catch (error) {
    console.error('Sales team notification error:', error)
  }
}

// GET endpoint to retrieve targeting campaigns
export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value ?? request.cookies.get('auth_token')?.value
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const decoded = jwt.verify(token, requireJwtSecret()) as any
    
    if (!isAdminRole(decoded.role)) {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    const campaigns = Array.from(targetingCampaigns.values())
      .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    return NextResponse.json({
      success: true,
      campaigns
    })

  } catch (error) {
    console.error('Get campaigns error:', error)
    return NextResponse.json({ error: 'Failed to fetch campaigns' }, { status: 500 })
  }
}
