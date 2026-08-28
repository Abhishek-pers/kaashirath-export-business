import { NextRequest, NextResponse } from 'next/server'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ quoteId: string }> }
) {
  try {
    const quoteId = (await params).quoteId

    // In a real implementation, fetch quote and proforma details from database
    // Mock quote data for email
    const mockQuoteData = {
      quoteId,
      clientDetails: {
        name: 'John Smith',
        email: 'john.smith@globaltextiles.com',
        company: 'Global Textiles LLC'
      },
      proformaId: `PI-${Date.now()}-ABC123`,
      totalAmount: 310500,
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
    }

    // Create client notification
    const clientNotification = {
      id: `pn-${Date.now()}`,
      type: 'proforma_received',
      title: 'Proforma Invoice Received',
      message: `Your proforma invoice for quote ${quoteId} is ready`,
      timestamp: new Date().toISOString(),
      isRead: false,
      actionUrl: `/client/quotes/${quoteId}`,
      quoteId: quoteId,
      data: {
        proformaId: mockQuoteData.proformaId,
        totalAmount: mockQuoteData.totalAmount,
        validUntil: mockQuoteData.validUntil
      }
    }

    // Email content for client
    const clientEmailContent = `
      Dear ${mockQuoteData.clientDetails.name},

      Thank you for your quote request (${quoteId}). 

      We are pleased to send you the proforma invoice (${mockQuoteData.proformaId}) for your consideration.

      Proforma Details:
      - Total Amount: ₹${mockQuoteData.totalAmount.toLocaleString()}
      - Valid Until: ${new Date(mockQuoteData.validUntil).toLocaleDateString()}
      - Payment Terms: 30% advance, 70% before shipment

      Please review the attached proforma invoice and let us know if you have any questions or would like to proceed with the order.

      To accept this proforma and place your order, please login to your account or reply to this email.

      Best regards,
      Kaashirath Export Team
      
      Phone: +91-9876543210
      Email: orders@kaashirath.com
      Website: www.kaashirath.com
    `

    // In a real implementation:
    // 1. Save client notification to database
    // 2. Send actual email with PDF attachment
    // 3. Update quote status in database
    // 4. Log the action for audit trail

    console.log('Client Notification Created:', clientNotification)
    console.log('Email sent to client:', {
      to: mockQuoteData.clientDetails.email,
      subject: `Proforma Invoice - ${mockQuoteData.proformaId}`,
      content: clientEmailContent,
      attachments: [`proforma-${mockQuoteData.proformaId}.pdf`]
    })

    // Simulate real-time notification push (in real app, use WebSocket or Server-Sent Events)
    // This would notify the client's browser about the new proforma

    return NextResponse.json({
      success: true,
      message: 'Proforma invoice sent to client successfully',
      data: {
        sentAt: new Date().toISOString(),
        clientEmail: mockQuoteData.clientDetails.email,
        proformaId: mockQuoteData.proformaId,
        notificationId: clientNotification.id
      }
    })

  } catch (error) {
    console.error('Failed to send proforma:', error)
    return NextResponse.json({
      error: 'Failed to send proforma invoice'
    }, { status: 500 })
  }
}
