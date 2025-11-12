import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Order from '@/models/order';
import { sendOrderConfirmationEmail, sendAdminNotificationEmail } from '@/lib/email';

/**
 * FALLBACK EMAIL SENDER
 * This endpoint manually sends confirmation emails for paid Paymob orders
 * Use this if webhooks aren't working in test mode
 */
export async function POST(request: NextRequest) {
  try {
    console.log('========================================');
    console.log('📧 MANUAL EMAIL CONFIRMATION REQUEST');
    console.log('========================================');

    const { orderId } = await request.json();
    
    if (!orderId) {
      return NextResponse.json(
        { success: false, error: 'Order ID is required' },
        { status: 400 }
      );
    }

    console.log('🔍 Looking for order:', orderId);

    // Connect to database
    await connectToDatabase();

    // Find the order
    const order = await Order.findOne({ orderId });

    if (!order) {
      console.error('❌ Order not found:', orderId);
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    console.log('✅ Order found:', order.orderId);
    console.log('   Payment Status:', order.paymentStatus);
    console.log('   Order Status:', order.status);
    console.log('   Payment Method:', order.paymentMethod);

    // Only send emails for paid orders
    if (order.paymentStatus !== 'paid') {
      console.warn('⚠️ Order payment status is not "paid":', order.paymentStatus);
      return NextResponse.json(
        { success: false, error: 'Order is not paid yet' },
        { status: 400 }
      );
    }

    // Only for Paymob orders
    if (order.paymentMethod !== 'paymob') {
      console.warn('⚠️ Order is not a Paymob order:', order.paymentMethod);
      return NextResponse.json(
        { success: false, error: 'This endpoint is only for Paymob orders' },
        { status: 400 }
      );
    }

    console.log('========================================');
    console.log('📧 SENDING ORDER CONFIRMATION EMAILS');
    console.log('========================================');

    // Prepare email data
    const emailData = {
      customerEmail: order.customer.email,
      customerName: order.customer.name,
      customerFirstName: order.customer.name.split(' ')[0] || '',
      customerLastName: order.customer.name.split(' ').slice(1).join(' ') || '',
      orderId: order.orderId,
      orderItems: order.products.map((product: any) => ({
        name: product.name,
        quantity: product.quantity,
        price: product.price * product.quantity,
        variant: product.size || product.color ? {
          name: product.size || product.color || '',
          size: product.size || '',
          color: product.color || ''
        } : undefined
      })),
      totalAmount: order.totalAmount,
      shippingCost: order.shippingCost,
      codFee: order.codFee || 0,
      paymentMethod: order.paymentMethod,
      shippingAddress: {
        governorate: '',
        city: '',
        address: order.customer.address,
        apartment: ''
      },
      customerPhone: order.customer.phone,
      customerNotes: order.notes || '',
      promoCode: order.promoCode || '',
      discountAmount: order.discountAmount || 0,
      // Currency info - default to EUR unless specified in order
      currencySymbol: order.currencySymbol || '€',
      currencyCode: order.currencyCode || 'EUR'
    } as any;

    console.log('📤 Sending customer email to:', emailData.customerEmail);

    // Send customer email
    const customerRes = await sendOrderConfirmationEmail(emailData);
    console.log('📧 Customer Email Result:', customerRes);

    // Send admin email
    console.log('📤 Sending admin email...');
    const adminRes = await sendAdminNotificationEmail(emailData);
    console.log('📧 Admin Email Result:', adminRes);

    if (!customerRes.success || !adminRes.success) {
      console.warn('========================================');
      console.warn('⚠️ SOME EMAILS FAILED');
      console.warn('========================================');
      console.warn('Customer Result:', customerRes);
      console.warn('Admin Result:', adminRes);
      
      return NextResponse.json({
        success: false,
        error: 'Failed to send one or more emails',
        customerEmail: customerRes,
        adminEmail: adminRes
      }, { status: 500 });
    }

    console.log('========================================');
    console.log('✅ ALL EMAILS SENT SUCCESSFULLY');
    console.log('========================================');

    return NextResponse.json({
      success: true,
      message: 'Confirmation emails sent successfully',
      customerEmail: customerRes,
      adminEmail: adminRes
    });

  } catch (error) {
    console.error('========================================');
    console.error('❌ FATAL ERROR IN MANUAL EMAIL SENDER');
    console.error('========================================');
    console.error('Error:', error);
    console.error('Stack:', error instanceof Error ? error.stack : 'No stack');

    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

