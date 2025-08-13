import { NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'

// Input sanitization
const sanitizeInput = (input: string): string => {
  return input.replace(/<script[^>]*>.*?<\/script>/gi, '')
              .replace(/<[\/\!]*?[^<>]*?>/gi, '')
              .replace(/javascript:/gi, '')
              .trim();
};

// Email validation
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Security headers
const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';",
  'Referrer-Policy': 'strict-origin-when-cross-origin'
};

// Rate limiting store
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

const isRateLimited = (clientId: string): boolean => {
  const now = Date.now();
  const windowMs = 60 * 60 * 1000; // 1 hour
  const maxRequests = 10; // 10 requests per hour
  
  const clientData = rateLimitStore.get(clientId);
  
  if (!clientData || now > clientData.resetTime) {
    rateLimitStore.set(clientId, { count: 1, resetTime: now + windowMs });
    return false;
  }
  
  if (clientData.count >= maxRequests) {
    return true;
  }
  
  clientData.count++;
  return false;
};

// Configure nodemailer (you'll need to add your SMTP settings)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

export async function POST(request: NextRequest) {
  try {
    // Get client IP for rate limiting
    const clientIp = request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') || 
                     'unknown';
    
    // Rate limiting check
    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        { error: 'Too many requests, please try again later' },
        { status: 429, headers: securityHeaders }
      );
    }

    const body = await request.json()
    
    // Sanitize inputs
    const sanitizedData = {
      name: sanitizeInput(body.name || ''),
      email: sanitizeInput(body.email || ''),
      phone: sanitizeInput(body.phone || ''),
      company: sanitizeInput(body.company || ''),
      country: sanitizeInput(body.country || ''),
      productInterest: sanitizeInput(body.productInterest || ''),
      subject: sanitizeInput(body.subject || ''),
      message: sanitizeInput(body.message || ''),
      inquiryType: sanitizeInput(body.inquiryType || 'general'),
      // Quote-specific fields
      productType: sanitizeInput(body.productType || ''),
      quantity: sanitizeInput(body.quantity || ''),
      budget: sanitizeInput(body.budget || ''),
      timeline: sanitizeInput(body.timeline || ''),
      specifications: sanitizeInput(body.specifications || '')
    };

    // Validation
    const errors: string[] = [];

    if (!sanitizedData.name || sanitizedData.name.length < 2) {
      errors.push('Name must be at least 2 characters');
    }

    if (!validateEmail(sanitizedData.email)) {
      errors.push('Please provide a valid email address');
    }

    if (!sanitizedData.country) {
      errors.push('Country is required');
    }

    if (!sanitizedData.message || sanitizedData.message.length < 10) {
      errors.push('Message must be at least 10 characters');
    }

    // Additional validation for quote requests
    if (sanitizedData.inquiryType === 'quote') {
      if (!sanitizedData.productType && !sanitizedData.productInterest) {
        errors.push('Product type is required for quote requests');
      }
      if (!sanitizedData.quantity) {
        errors.push('Quantity is required for quote requests');
      }
    }

    if (errors.length > 0) {
      return NextResponse.json(
        { error: 'Validation failed', details: errors },
        { status: 400, headers: securityHeaders }
      );
    }

    // Generate inquiry ID
    const inquiryId = `INQ_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Log inquiry
    console.log(`New inquiry: ${inquiryId}`, {
      type: sanitizedData.inquiryType,
      email: sanitizedData.email,
      company: sanitizedData.company,
      country: sanitizedData.country,
      timestamp: new Date().toISOString()
    });

    // Send acknowledgment email to customer
    const isQuote = sanitizedData.inquiryType === 'quote';
    const customerEmailSubject = isQuote 
      ? 'Quote Request Received - काशीरथ KAASHIRATH'
      : 'Contact Form Submission Received - काशीरथ KAASHIRATH';

    const customerEmailContent = generateCustomerEmailTemplate(sanitizedData, inquiryId);

    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'noreply@kaashirathenterprises.com',
      to: sanitizedData.email,
      subject: customerEmailSubject,
      html: customerEmailContent,
    });

    // Send notification email to business
    const businessEmailSubject = isQuote
      ? `🔥 NEW QUOTE REQUEST - ${sanitizedData.productType || sanitizedData.productInterest} from ${sanitizedData.company || sanitizedData.name}`
      : `New Contact Form Submission from ${sanitizedData.name}`;

    const businessEmailContent = generateBusinessEmailTemplate(sanitizedData, inquiryId);

    // Send to business email (sales team)
    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'noreply@kaashirathenterprises.com',
      to: process.env.ADMIN_EMAIL || 'kaashirathenterprises@gmail.com',
      subject: businessEmailSubject,
      html: businessEmailContent,
    });

    // If it's a quote request, also send to specific sales manager
    if (isQuote && process.env.SALES_MANAGER_EMAIL) {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || 'noreply@kaashirathenterprises.com',
        to: process.env.SALES_MANAGER_EMAIL,
        subject: `🚨 URGENT QUOTE REQUEST - ${sanitizedData.productType || sanitizedData.productInterest}`,
        html: generateUrgentQuoteTemplate(sanitizedData, inquiryId),
      });
    }

    return NextResponse.json(
      {
        success: true,
        message: isQuote 
          ? 'Quote request submitted successfully! Our sales team will contact you within 24 hours.'
          : 'Message sent successfully! We will get back to you soon.',
        inquiryId,
        timestamp: new Date().toISOString()
      },
      { status: 200, headers: securityHeaders }
    );

  } catch (error) {
    console.error('Contact form error:', error);
    return NextResponse.json(
      { error: 'Failed to send message. Please try again later.' },
      { status: 500, headers: securityHeaders }
    );
  }
}

// Generate customer acknowledgment email template
function generateCustomerEmailTemplate(data: any, inquiryId: string): string {
  const isQuote = data.inquiryType === 'quote';
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 30px; text-align: center; }
        .content { background: #f8fafc; padding: 30px; }
        .footer { background: #374151; color: white; padding: 20px; text-align: center; }
        .quote-details { background: white; padding: 20px; margin: 20px 0; border-left: 4px solid #1e40af; }
        .contact-info { background: #e5f3ff; padding: 15px; margin: 20px 0; border-radius: 5px; }
        .important { background: #fef3c7; padding: 15px; margin: 20px 0; border-radius: 5px; border-left: 4px solid #f59e0b; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>काशीरथ KAASHIRATH</h1>
          <p>${isQuote ? 'Quote Request Confirmation' : 'Contact Form Confirmation'}</p>
        </div>
        
        <div class="content">
          <h2>Dear ${data.name},</h2>
          
          <p>Thank you for your ${isQuote ? 'quote request' : 'inquiry'}! We have received your message and our team is reviewing your requirements.</p>
          
          <div class="important">
            <strong>📧 Inquiry ID:</strong> ${inquiryId}<br>
            <strong>📅 Submitted:</strong> ${new Date().toLocaleString()}<br>
            <strong>⏰ Response Time:</strong> ${isQuote ? 'Within 24 hours' : 'Within 48 hours'}
          </div>

          ${isQuote ? `
          <div class="quote-details">
            <h3>Quote Request Details:</h3>
            <ul>
              <li><strong>Product Type:</strong> ${data.productType || data.productInterest}</li>
              <li><strong>Quantity:</strong> ${data.quantity || 'To be discussed'}</li>
              <li><strong>Budget Range:</strong> ${data.budget || 'Not specified'}</li>
              <li><strong>Timeline:</strong> ${data.timeline || 'Not specified'}</li>
              <li><strong>Company:</strong> ${data.company || 'Individual buyer'}</li>
              <li><strong>Country:</strong> ${data.country}</li>
            </ul>
            ${data.specifications ? `<p><strong>Specifications:</strong> ${data.specifications}</p>` : ''}
          </div>
          ` : ''}

          <div class="contact-info">
            <h3>Our Sales Team Will Contact You:</h3>
            <p>📞 <strong>Phone:</strong> +91-9811130661</p>
            <p>📧 <strong>Email:</strong> kaashirathenterprises@gmail.com</p>
            <p>🌐 <strong>Website:</strong> www.kaashirath.com</p>
          </div>

          <p>In the meantime, feel free to browse our product catalog on our website or reach out directly if you have any urgent questions.</p>
          
          <p>Best regards,<br>
          <strong>काशीरथ KAASHIRATH Sales Team</strong><br>
          One-Stop Export Gateway to Quality and Tradition</p>
        </div>
        
        <div class="footer">
          <p>&copy; 2024 काशीरथ KAASHIRATH | Uttar Pradesh, India</p>
          <p>"From Fabric to Flavour to Freshness — We Ship Excellence."</p>
          <p>Quality Textiles • Government Subsidized • Worldwide Shipping</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

// Generate business notification email template
function generateBusinessEmailTemplate(data: any, inquiryId: string): string {
  const isQuote = data.inquiryType === 'quote';
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 800px; margin: 0 auto; padding: 20px; }
        .header { background: ${isQuote ? '#dc2626' : '#1e40af'}; color: white; padding: 20px; text-align: center; }
        .urgent { background: #fef2f2; border: 2px solid #dc2626; padding: 20px; margin: 20px 0; }
        .customer-details { background: #f8fafc; padding: 20px; margin: 20px 0; border-left: 4px solid #1e40af; }
        .quote-details { background: #fef3c7; padding: 20px; margin: 20px 0; border-left: 4px solid #f59e0b; }
        .action-required { background: #dcfce7; padding: 20px; margin: 20px 0; border-left: 4px solid #16a34a; }
        .priority-high { color: #dc2626; font-weight: bold; }
        .priority-normal { color: #1e40af; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${isQuote ? '🔥 NEW QUOTE REQUEST' : '📨 NEW CONTACT INQUIRY'}</h1>
          <p class="${isQuote ? 'priority-high' : 'priority-normal'}">
            ${isQuote ? 'HIGH PRIORITY - RESPOND WITHIN 24 HOURS' : 'RESPOND WITHIN 48 HOURS'}
          </p>
        </div>

        ${isQuote ? `
        <div class="urgent">
          <h2>⚡ QUOTE REQUEST ALERT</h2>
          <p><strong>Product:</strong> ${data.productType || data.productInterest}</p>
          <p><strong>Quantity:</strong> ${data.quantity || 'To be discussed'}</p>
          <p><strong>Customer:</strong> ${data.name} (${data.company || 'Individual'})</p>
          <p><strong>Country:</strong> ${data.country}</p>
          <p><strong>Budget:</strong> ${data.budget || 'Not specified'}</p>
        </div>
        ` : ''}

        <div class="customer-details">
          <h3>Customer Information:</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr><td style="padding: 8px; border-bottom: 1px solid #e5e7eb;"><strong>Name:</strong></td><td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${data.name}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #e5e7eb;"><strong>Email:</strong></td><td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${data.email}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #e5e7eb;"><strong>Phone:</strong></td><td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${data.phone || 'Not provided'}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #e5e7eb;"><strong>Company:</strong></td><td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${data.company || 'Individual buyer'}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #e5e7eb;"><strong>Country:</strong></td><td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${data.country}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #e5e7eb;"><strong>Product Interest:</strong></td><td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${data.productInterest || 'Not specified'}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #e5e7eb;"><strong>Inquiry Type:</strong></td><td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${data.inquiryType.toUpperCase()}</td></tr>
          </table>
        </div>

        ${isQuote ? `
        <div class="quote-details">
          <h3>📋 Quote Requirements:</h3>
          <ul>
            <li><strong>Product Type:</strong> ${data.productType || data.productInterest}</li>
            <li><strong>Quantity:</strong> ${data.quantity || 'To be discussed'}</li>
            <li><strong>Budget Range:</strong> ${data.budget || 'Not specified'}</li>
            <li><strong>Timeline:</strong> ${data.timeline || 'Not specified'}</li>
            <li><strong>Specifications:</strong> ${data.specifications || 'None provided'}</li>
          </ul>
        </div>
        ` : ''}

        <div class="customer-details">
          <h3>💬 Customer Message:</h3>
          <p style="background: white; padding: 15px; border-radius: 5px; font-style: italic;">
            "${data.message}"
          </p>
        </div>

        <div class="action-required">
          <h3>🎯 Required Actions:</h3>
          <ol>
            ${isQuote ? `
            <li><strong>Prepare detailed quote</strong> - Include pricing, MOQ, specifications, shipping costs</li>
            <li><strong>Contact customer within 24 hours</strong> - Call/email to discuss requirements</li>
            <li><strong>Send product samples</strong> if requested</li>
            <li><strong>Follow up</strong> within 3 days if no response</li>
            ` : `
            <li><strong>Review inquiry</strong> and categorize the request</li>
            <li><strong>Respond within 48 hours</strong> with relevant information</li>
            <li><strong>Follow up</strong> as needed</li>
            `}
          </ol>
        </div>

        <div style="text-align: center; margin-top: 30px; padding: 20px; background: #f1f5f9;">
          <p><strong>Inquiry ID:</strong> ${inquiryId}</p>
          <p><strong>Received:</strong> ${new Date().toLocaleString()}</p>
          <p><strong>Priority:</strong> ${isQuote ? 'HIGH - Quote Request' : 'NORMAL - General Inquiry'}</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

// Generate urgent quote template for sales manager
function generateUrgentQuoteTemplate(data: any, inquiryId: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .urgent-header { background: #dc2626; color: white; padding: 20px; text-align: center; }
        .alert { background: #fef2f2; border: 2px solid #dc2626; padding: 20px; margin: 20px 0; }
        .quote-summary { background: #fef3c7; padding: 20px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="urgent-header">
          <h1>🚨 URGENT QUOTE REQUEST</h1>
          <p>IMMEDIATE ATTENTION REQUIRED</p>
        </div>

        <div class="alert">
          <h2>⚡ High-Value Quote Request</h2>
          <p><strong>Customer:</strong> ${data.name} from ${data.company || 'Individual buyer'}</p>
          <p><strong>Product:</strong> ${data.productType || data.productInterest}</p>
          <p><strong>Quantity:</strong> ${data.quantity || 'To be discussed'}</p>
          <p><strong>Budget:</strong> ${data.budget || 'To be discussed'}</p>
          <p><strong>Country:</strong> ${data.country}</p>
        </div>

        <div class="quote-summary">
          <h3>📋 Quick Summary:</h3>
          <p><strong>Contact:</strong> ${data.email} | ${data.phone || 'Phone not provided'}</p>
          <p><strong>Timeline:</strong> ${data.timeline || 'Not specified'}</p>
          <p><strong>Message:</strong> ${data.message.substring(0, 200)}${data.message.length > 200 ? '...' : ''}</p>
        </div>

        <div style="background: #dcfce7; padding: 20px; text-align: center;">
          <h3>🎯 ACTION REQUIRED</h3>
          <p><strong>Response Deadline:</strong> Within 4 hours</p>
          <p><strong>Inquiry ID:</strong> ${inquiryId}</p>
          <p><strong>Priority:</strong> URGENT</p>
        </div>
      </div>
    </body>
    </html>
  `;
}
