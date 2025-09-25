import { NextRequest, NextResponse } from 'next/server';
import { sendOrderConfirmationEmail } from '../../../lib/email';

export async function POST(request: NextRequest) {
  try {
    // Test email data
    const testOrderData = {
      customerEmail: 'hatemrihan100@gmail.com',
      customerName: 'Hatem Rihan',
      customerFirstName: 'Hatem',
      customerLastName: 'Rihan',
      orderId: 'TEST-' + Date.now(),
      orderItems: [
        {
          name: 'Test Product',
          quantity: 1,
          price: 100,
          variant: {
            name: 'Medium',
            size: 'M',
            color: 'Black'
          }
        }
      ],
      totalAmount: 150,
      shippingCost: 30,
      codFee: 20,
      paymentMethod: 'cashOnDelivery',
      shippingAddress: {
        governorate: 'Cairo',
        city: 'New Cairo',
        address: 'Test Address 123',
        apartment: 'Apt 1'
      },
      customerPhone: '+201234567890',
      customerNotes: 'This is a test email',
      promoCode: 'TEST10',
      discountAmount: 10
    };

    console.log('🧪 Sending test email to hatemrihan100@gmail.com...');
    
    const result = await sendOrderConfirmationEmail(testOrderData);
    
    if (result.success) {
      console.log('✅ Test email sent successfully!');
      return NextResponse.json({
        success: true,
        message: 'Test email sent successfully to hatemrihan100@gmail.com',
        messageId: result.messageId
      });
    } else {
      console.error('❌ Test email failed:', result.error);
      return NextResponse.json({
        success: false,
        error: 'Failed to send test email',
        details: result.error
      }, { status: 500 });
    }

  } catch (error) {
    console.error('❌ Test email API error:', error);
    return NextResponse.json({
      success: false,
      error: 'Test email API error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

