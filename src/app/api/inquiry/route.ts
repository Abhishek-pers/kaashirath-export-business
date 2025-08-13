import { NextRequest, NextResponse } from 'next/server'
import nodemailer from 'nodemailer'

// Create a transporter for sending emails
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'kaashirathenterprises@gmail.com',
    pass: process.env.EMAIL_PASS || 'your-app-password', // Use App Password for Gmail
  },
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, phone, company, message, productCategory, urgency } = body

    // Validate required fields
    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Name, email, and message are required' },
        { status: 400 }
      )
    }

    // Generate inquiry ID
    const inquiryId = `INQ-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`

    // Email to business
    const businessEmailContent = `
    New Inquiry Received - ${inquiryId}
    
    Customer Details:
    ==================
    Name: ${name}
    Email: ${email}
    Phone: ${phone || 'Not provided'}
    Company: ${company || 'Not provided'}
    Product Category: ${productCategory || 'General Inquiry'}
    Urgency: ${urgency || 'Normal'}
    
    Message:
    ==================
    ${message}
    
    Please follow up within 24 hours.
    
    Best regards,
    Kaashirath Enterprises Website
    `

    // Email to customer
    const customerEmailContent = `
    Dear ${name},
    
    Thank you for your inquiry with Kaashirath Enterprises.
    
    Your inquiry reference ID is: ${inquiryId}
    
    We have received your message and our sales team will contact you within 24 hours.
    
    For immediate assistance, please contact:
    Phone: +91-9811130661
    Email: kaashirathenterprises@gmail.com
    
    Best regards,
    Kaashirath Enterprises
    "From Fabric to Flavour to Freshness — We Ship Excellence."
    `

    // Send email to business
    await transporter.sendMail({
      from: process.env.EMAIL_USER || 'kaashirathenterprises@gmail.com',
      to: 'kaashirathenterprises@gmail.com',
      subject: `New Inquiry - ${inquiryId} - ${productCategory || 'General'}`,
      text: businessEmailContent,
    })

    // Send confirmation email to customer
    await transporter.sendMail({
      from: process.env.EMAIL_USER || 'kaashirathenterprises@gmail.com',
      to: email,
      subject: 'Inquiry Received - Kaashirath Enterprises',
      text: customerEmailContent,
    })

    return NextResponse.json({
      success: true,
      inquiryId,
      message: 'Inquiry submitted successfully',
    })

  } catch (error) {
    console.error('Error processing inquiry:', error)
    return NextResponse.json(
      { error: 'Failed to process inquiry. Please try again later.' },
      { status: 500 }
    )
  }
}
