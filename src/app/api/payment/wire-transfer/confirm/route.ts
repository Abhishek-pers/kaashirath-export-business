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
    const reference = `WT-${orderId}-${Date.now()}`

    // Recorded before the reference is returned, for the same reason as the bank
    // transfer route: never hand a customer a payment reference the business
    // cannot look up.
    try {
      await recordBusinessEvent({
        action: 'WIRE_TRANSFER_INITIATED',
        entityType: 'payment',
        entityId: reference,
        payload: { orderId, amount, currency, customerInfo },
        metadata: { method: 'wire_transfer', status: 'pending' },
      })
    } catch (dbError) {
      console.error('Wire transfer persistence failed:', dbError)
      return NextResponse.json(
        { error: 'We could not record your payment request. Please contact us before transferring any funds.' },
        { status: 503 }
      )
    }

    // Send confirmation email with wire transfer instructions
    await sendWireTransferInstructions({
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
      message: 'Wire transfer instructions sent to your email'
    })

  } catch (error: any) {
    console.error('Wire Transfer Confirmation Error:', error)
    
    return NextResponse.json(
      { 
        error: error.message || 'Failed to process wire transfer request'
      },
      { status: 500 }
    )
  }
}

async function sendWireTransferInstructions(data: any) {
  // This would integrate with your email service
  // For now, we'll just log the action
  console.log('Sending wire transfer instructions email:', {
    to: data.customerInfo.email,
    orderId: data.orderId,
    amount: data.amount,
    currency: data.currency,
    reference: data.reference
  })

  // Example email content structure:
  const emailData = {
    to: data.customerInfo.email,
    subject: `Wire Transfer Instructions - Order #${data.orderId}`,
    template: 'wire-transfer-instructions',
    data: {
      customerName: data.customerInfo.name,
      orderId: data.orderId,
      amount: data.amount,
      currency: data.currency,
      reference: data.reference,
      bankDetails: {
        bankName: process.env.SWIFT_BANK_NAME,
        swiftCode: process.env.SWIFT_BANK_CODE,
        accountNumber: process.env.SWIFT_ACCOUNT_NUMBER,
        branchAddress: process.env.SWIFT_BRANCH_ADDRESS
      }
    }
  }

  // In production, you would send this via your email service:
  // await emailService.send(emailData)
  
  return true
}
