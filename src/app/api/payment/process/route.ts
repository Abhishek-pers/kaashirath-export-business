import { NextRequest, NextResponse } from 'next/server';

// Input validation and sanitization
const sanitizeInput = (input: string): string => {
  return input.replace(/<script[^>]*>.*?<\/script>/gi, '')
              .replace(/<[\/\!]*?[^<>]*?>/gi, '')
              .replace(/javascript:/gi, '')
              .trim();
};

const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validateCardNumber = (cardNumber: string): boolean => {
  const cleaned = cardNumber.replace(/\s/g, '');
  return /^\d{13,19}$/.test(cleaned);
};

const validateCVV = (cvv: string): boolean => {
  return /^\d{3,4}$/.test(cvv);
};

const validateExpiryDate = (expiry: string): boolean => {
  const expiryRegex = /^(0[1-9]|1[0-2])\/\d{2}$/;
  if (!expiryRegex.test(expiry)) return false;
  
  const [month, year] = expiry.split('/');
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear() % 100;
  const currentMonth = currentDate.getMonth() + 1;
  
  const expYear = parseInt(year);
  const expMonth = parseInt(month);
  
  if (expYear < currentYear || (expYear === currentYear && expMonth < currentMonth)) {
    return false;
  }
  
  return true;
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

// Simple rate limiting using in-memory store (use Redis in production)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

const isRateLimited = (clientId: string): boolean => {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxRequests = 5;
  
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

export async function POST(request: NextRequest) {
  try {
    // Get client IP for rate limiting
    const clientIp = request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') || 
                     'unknown';
    
    // Rate limiting check
    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        { error: 'Too many payment attempts, please try again later' },
        { status: 429, headers: securityHeaders }
      );
    }

    // Get request headers for security validation
    const userAgent = request.headers.get('user-agent') || '';
    const origin = request.headers.get('origin') || '';
    const xRequestedWith = request.headers.get('x-requested-with');
    
    // Security checks
    if (xRequestedWith !== 'XMLHttpRequest') {
      return NextResponse.json(
        { error: 'Invalid request format' },
        { status: 400, headers: securityHeaders }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    
    // Sanitize all input fields
    const sanitizedData = {
      fullName: sanitizeInput(body.fullName || ''),
      email: sanitizeInput(body.email || ''),
      phone: sanitizeInput(body.phone || ''),
      company: sanitizeInput(body.company || ''),
      billingAddress: sanitizeInput(body.billingAddress || ''),
      city: sanitizeInput(body.city || ''),
      state: sanitizeInput(body.state || ''),
      country: sanitizeInput(body.country || ''),
      postalCode: sanitizeInput(body.postalCode || ''),
      cardNumber: sanitizeInput(body.cardNumber || ''),
      expiryDate: sanitizeInput(body.expiryDate || ''),
      cvv: sanitizeInput(body.cvv || ''),
      cardholderName: sanitizeInput(body.cardholderName || ''),
      orderDetails: sanitizeInput(body.orderDetails || ''),
      amount: sanitizeInput(body.amount || ''),
      currency: sanitizeInput(body.currency || 'USD')
    };

    // Comprehensive validation
    const errors: string[] = [];

    if (!sanitizedData.fullName || sanitizedData.fullName.length < 2) {
      errors.push('Invalid full name');
    }

    if (!validateEmail(sanitizedData.email)) {
      errors.push('Invalid email address');
    }

    if (!sanitizedData.phone || sanitizedData.phone.length < 10) {
      errors.push('Invalid phone number');
    }

    if (!sanitizedData.billingAddress || sanitizedData.billingAddress.length < 5) {
      errors.push('Invalid billing address');
    }

    if (!sanitizedData.city || sanitizedData.city.length < 2) {
      errors.push('Invalid city');
    }

    if (!sanitizedData.country || sanitizedData.country.length < 2) {
      errors.push('Invalid country');
    }

    // Payment validation (for card payments)
    if (sanitizedData.cardNumber) {
      if (!validateCardNumber(sanitizedData.cardNumber)) {
        errors.push('Invalid card number');
      }

      if (!validateExpiryDate(sanitizedData.expiryDate)) {
        errors.push('Invalid or expired card');
      }

      if (!validateCVV(sanitizedData.cvv)) {
        errors.push('Invalid CVV');
      }

      if (!sanitizedData.cardholderName || sanitizedData.cardholderName.length < 2) {
        errors.push('Invalid cardholder name');
      }
    }

    if (errors.length > 0) {
      return NextResponse.json(
        { error: 'Validation failed', details: errors },
        { status: 400, headers: securityHeaders }
      );
    }

    // Generate secure transaction ID
    const transactionId = `TXN_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Log transaction attempt (in production, use secure logging)
    console.log(`Payment attempt: ${transactionId}`, {
      email: sanitizedData.email,
      amount: sanitizedData.amount,
      currency: sanitizedData.currency,
      timestamp: new Date().toISOString(),
      userAgent: userAgent.substring(0, 100), // Truncate for security
      clientIp: clientIp
    });

    // In production, integrate with payment processor (Stripe, PayPal, etc.)
    // For security, never log full card details
    const paymentResult = {
      success: true,
      transactionId,
      amount: sanitizedData.amount,
      currency: sanitizedData.currency,
      timestamp: new Date().toISOString(),
      status: 'pending_verification'
    };

    // Send notification emails (implement actual email service)
    try {
      // Email to customer
      await sendCustomerConfirmation({
        email: sanitizedData.email,
        name: sanitizedData.fullName,
        transactionId,
        amount: sanitizedData.amount,
        currency: sanitizedData.currency
      });

      // Email to business
      await sendBusinessNotification({
        customerData: sanitizedData,
        transactionId,
        amount: sanitizedData.amount,
        currency: sanitizedData.currency
      });
    } catch (emailError) {
      console.error('Email notification failed:', emailError);
      // Don't fail the payment for email issues
    }

    return NextResponse.json(
      {
        success: true,
        transactionId,
        message: 'Payment submitted successfully',
        status: 'pending_verification'
      },
      { status: 200, headers: securityHeaders }
    );

  } catch (error) {
    console.error('Payment processing error:', error);
    
    return NextResponse.json(
      { error: 'Payment processing failed' },
      { status: 500, headers: securityHeaders }
    );
  }
}

// Customer confirmation email
async function sendCustomerConfirmation(data: {
  email: string;
  name: string;
  transactionId: string;
  amount: string;
  currency: string;
}) {
  // Implement with your email service (SendGrid, AWS SES, etc.)
  const emailContent = {
    to: data.email,
    subject: 'Payment Confirmation - KashiPuri Exports',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1e40af;">Payment Confirmation</h2>
        <p>Dear ${data.name},</p>
        <p>Thank you for your payment. Here are the details:</p>
        <ul>
          <li><strong>Transaction ID:</strong> ${data.transactionId}</li>
          <li><strong>Amount:</strong> ${data.amount} ${data.currency}</li>
          <li><strong>Status:</strong> Pending Verification</li>
        </ul>
        <p>We will process your order and contact you within 24 hours.</p>
        <p>Best regards,<br>KashiPuri Exports Team</p>
      </div>
    `
  };
  
  // Implementation depends on your email service
  console.log('Customer email to be sent:', emailContent);
}

// Business notification email
async function sendBusinessNotification(data: {
  customerData: any;
  transactionId: string;
  amount: string;
  currency: string;
}) {
  // Send to business email
  const emailContent = {
    to: process.env.BUSINESS_EMAIL || 'sales@kashipuriexports.com',
    subject: `New Payment Received - ${data.transactionId}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1e40af;">New Payment Received</h2>
        <p><strong>Transaction ID:</strong> ${data.transactionId}</p>
        <p><strong>Amount:</strong> ${data.amount} ${data.currency}</p>
        
        <h3>Customer Details:</h3>
        <ul>
          <li><strong>Name:</strong> ${data.customerData.fullName}</li>
          <li><strong>Email:</strong> ${data.customerData.email}</li>
          <li><strong>Phone:</strong> ${data.customerData.phone}</li>
          <li><strong>Company:</strong> ${data.customerData.company || 'Not provided'}</li>
          <li><strong>Country:</strong> ${data.customerData.country}</li>
        </ul>
        
        <h3>Billing Address:</h3>
        <p>
          ${data.customerData.billingAddress}<br>
          ${data.customerData.city}, ${data.customerData.state}<br>
          ${data.customerData.country} ${data.customerData.postalCode}
        </p>
        
        <p><strong>Please follow up with the customer within 24 hours.</strong></p>
      </div>
    `
  };
  
  console.log('Business email to be sent:', emailContent);
}

// Handle other HTTP methods
export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405, headers: securityHeaders }
  );
}

export async function PUT() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405, headers: securityHeaders }
  );
}

export async function DELETE() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405, headers: securityHeaders }
  );
}
