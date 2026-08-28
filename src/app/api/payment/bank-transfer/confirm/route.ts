import { NextRequest, NextResponse } from 'next/server'
import { recordBusinessEvent } from '@/lib/businessEvents'

export async function POST(request: NextRequest) {
  try {
    const { orderId, amount, currency, customerInfo } = await request.json()

    // Validate required fields
    if (!orderId || !amount || !currency || !customerInfo) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Generate unique reference number
    const reference = `BT-${orderId}-${Date.now()}`

    // The reference must be recorded before it is handed to the customer. This route
    // previously only console.log'd it, so a customer could wire real money quoting a
    // reference the business had no record of anywhere.
    try {
      await recordBusinessEvent({
        action: 'BANK_TRANSFER_INITIATED',
        entityType: 'payment',
        entityId: reference,
        payload: { orderId, amount, currency, customerInfo },
        metadata: { method: 'bank_transfer', status: 'pending' },
      })
    } catch (dbError) {
      console.error('Bank transfer persistence failed:', dbError)
      return NextResponse.json(
        { error: 'We could not record your payment request. Please contact us before transferring any funds.' },
        { status: 503 }
      )
    }

    // Send confirmation email with bank transfer instructions
    await sendBankTransferInstructions({
      orderId,
      amount,
      currency,
      customerInfo,
      reference
    })

    return NextResponse.json({
      success: true,
      status: 'pending',
      reference,
      message: 'Bank transfer instructions sent to your email'
    })

  } catch (error: any) {
    console.error('Bank Transfer Confirmation Error:', error)
    
    return NextResponse.json(
      { 
        error: error.message || 'Failed to process bank transfer request'
      },
      { status: 500 }
    )
  }
}

async function sendBankTransferInstructions(data: any) {
  // This would integrate with your email service
  console.log('Sending bank transfer instructions email:', {
    to: data.customerInfo.email,
    orderId: data.orderId,
    amount: data.amount,
    currency: data.currency,
    reference: data.reference
  })

  // Example email content structure:
  const emailData = {
    to: data.customerInfo.email,
    subject: `Bank Transfer Instructions - Order #${data.orderId}`,
    template: 'bank-transfer-instructions',
    data: {
      customerName: data.customerInfo.name,
      orderId: data.orderId,
      amount: data.amount,
      currency: data.currency,
      reference: data.reference,
      bankDetails: {
        bankName: 'State Bank of India',
        accountName: 'Kaashirath Export Business',
        accountNumber: '62345678901',
        ifscCode: 'SBIN0010411',
        branch: 'Varanasi Main Branch',
        upiId: 'kaashirath@sbi'
      }
    }
  }

  // In production, you would send this via your email service:
  // await emailService.send(emailData)
  
  return true
}
