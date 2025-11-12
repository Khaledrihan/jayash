/**
 * API Route: Paymob Payment Callback (Webhook)
 * POST /api/paymob/callback
 * 
 * This endpoint receives payment notifications from Paymob
 * and updates the order status accordingly
 */

import { NextRequest, NextResponse } from 'next/server';
import { verifyPaymobHMAC, parsePaymobCallback } from '@/lib/paymob';
import connectToDatabase from '@/lib/mongodb';
import Order from '@/models/order';

export async function POST(request: NextRequest) {
  try {
    console.log('========================================');
    console.log('📨 PAYMOB WEBHOOK RECEIVED');
    console.log('========================================');
    console.log('⏰ Time:', new Date().toISOString());
    console.log('🌐 URL:', request.url);
    console.log('📍 Method:', request.method);

    // Parse the callback data
    const callbackData = await request.json();
    console.log('📦 Raw Callback Data:', JSON.stringify(callbackData, null, 2));
    
    console.log('📦 Callback Data:', JSON.stringify(callbackData, null, 2));

    // Extract HMAC from query params or body
    const hmac = callbackData.hmac || request.nextUrl.searchParams.get('hmac');

    if (!hmac) {
      console.error('❌ HMAC not provided in callback');
      return NextResponse.json(
        { success: false, error: 'HMAC not provided' },
        { status: 400 }
      );
    }

    // Verify HMAC to ensure the callback is from Paymob
    const isValid = verifyPaymobHMAC(callbackData.obj || callbackData, hmac);

    if (!isValid) {
      console.error('⚠️ HMAC VERIFICATION FAILED');
      console.error('This could mean:');
      console.error('1. PAYMOB_HMAC_KEY environment variable is wrong');
      console.error('2. Using test mode (Paymob may not send correct HMAC in test)');
      console.error('3. HMAC secret mismatch between Paymob dashboard and Netlify');
      
      // TEMPORARY: Allow processing in test mode for debugging
      // TODO: Remove this bypass once HMAC is configured correctly
      const allowBypass = process.env.PAYMOB_ALLOW_HMAC_BYPASS === 'true';
      
      if (allowBypass) {
        console.warn('🔓 HMAC BYPASS ENABLED - Processing webhook anyway (TEST MODE ONLY)');
        console.warn('⚠️ This should NEVER be enabled in production!');
      } else {
        console.error('❌ Invalid HMAC - Callback rejected');
        return NextResponse.json(
          { success: false, error: 'Invalid HMAC signature' },
          { status: 401 }
        );
      }
    } else {
      console.log('✅ HMAC verification passed');
    }

    // Parse callback data
    const transactionData = parsePaymobCallback(callbackData.obj || callbackData);
    
    console.log('💳 Transaction Details:');
    console.log('  - Transaction ID:', transactionData.transactionId);
    console.log('  - Merchant Order ID:', transactionData.merchantOrderId);
    console.log('  - Amount:', transactionData.amount, transactionData.currency);
    console.log('  - Success:', transactionData.success);
    console.log('  - Pending:', transactionData.pending);
    console.log('  - Error Occurred:', transactionData.errorOccurred);

    // Connect to database
    await connectToDatabase();

    // Find the order by merchant order ID (orderId)
    const merchantOrderId = transactionData.merchantOrderId;
    
    if (!merchantOrderId) {
      console.error('❌ Merchant Order ID not found in callback');
      return NextResponse.json(
        { success: false, error: 'Merchant Order ID not found' },
        { status: 400 }
      );
    }

    // Find order in database
    const order = await Order.findOne({ orderId: merchantOrderId });

    if (!order) {
      console.error('❌ Order not found:', merchantOrderId);
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    console.log('📦 Found Order:', order.orderId);

    // Update order based on transaction status
    let newStatus = order.status;
    let paymentStatus: 'pending' | 'paid' | 'failed' = 'pending';
    let shouldDeductStock = false;

    if (transactionData.success && !transactionData.pending) {
      // Payment successful
      newStatus = 'processing'; // Or 'confirmed'
      paymentStatus = 'paid';
      shouldDeductStock = true;
      console.log('✅ Payment Successful!');
    } else if (transactionData.errorOccurred) {
      // Payment failed
      newStatus = 'payment_failed';
      paymentStatus = 'failed';
      console.log('❌ Payment Failed!');
    } else if (transactionData.pending) {
      // Payment pending
      newStatus = 'pending_payment';
      paymentStatus = 'pending';
      console.log('⏳ Payment Pending...');
    }

    // Deduct stock if payment was successful and stock hasn't been deducted yet
    if (shouldDeductStock && order.paymentStatus !== 'paid') {
      console.log('📦 Payment confirmed - deducting stock now...');
      
      try {
        const Product = (await import('../../../../models/product')).default;
        
        for (const orderProduct of order.products) {
          const product = await Product.findById(orderProduct.productId);
          
          if (!product) {
            console.error(`❌ Product not found: ${orderProduct.productId}`);
            continue;
          }

          // Deduct stock based on whether product has variants
          if (orderProduct.size || orderProduct.color) {
            // Deduct from specific variant
            const variantName = orderProduct.size || orderProduct.color;
            const updateResult = await Product.findOneAndUpdate(
              {
                _id: product._id,
                'variants.name': variantName,
                'variants.stock': { $gte: orderProduct.quantity }
              },
              {
                $inc: {
                  'variants.$.stock': -orderProduct.quantity,
                  stock: -orderProduct.quantity
                }
              },
              { new: true }
            );

            if (updateResult) {
              console.log(`✅ Deducted ${orderProduct.quantity} from variant ${variantName} of ${product.name}`);
            } else {
              console.error(`❌ Failed to deduct stock for variant ${variantName} of ${product.name}`);
            }
          } else {
            // Deduct from main stock
            const updateResult = await Product.findOneAndUpdate(
              {
                _id: product._id,
                stock: { $gte: orderProduct.quantity }
              },
              {
                $inc: { stock: -orderProduct.quantity }
              },
              { new: true }
            );

            if (updateResult) {
              console.log(`✅ Deducted ${orderProduct.quantity} from ${product.name}`);
            } else {
              console.error(`❌ Failed to deduct stock for ${product.name}`);
            }
          }
        }
        
        console.log('✅ Stock deduction completed after payment confirmation');
      } catch (stockError) {
        console.error('❌ Error deducting stock:', stockError);
        // Don't fail the callback if stock deduction fails
      }
    }

    // Update order in database
    order.status = newStatus;
    order.paymentStatus = paymentStatus;
    order.paymobTransactionId = transactionData.transactionId;
    order.paymobTransactionData = {
      transactionId: transactionData.transactionId,
      amount: transactionData.amount,
      currency: transactionData.currency,
      success: transactionData.success,
      pending: transactionData.pending,
      errorOccurred: transactionData.errorOccurred,
      paymentMethod: transactionData.paymentMethod,
      cardType: transactionData.cardType,
      maskedPan: transactionData.maskedPan,
      createdAt: transactionData.createdAt,
      callbackReceivedAt: new Date().toISOString(),
    };

    await order.save();

    console.log('💾 Order updated successfully');
    console.log('  - New Status:', newStatus);
    console.log('  - Payment Status:', paymentStatus);

    // Send confirmation emails if payment was successful
    console.log('🔍 Checking if should send emails...');
    console.log('   Payment Status:', paymentStatus);
    console.log('   Should Send:', paymentStatus === 'paid' ? 'YES ✓' : 'NO ✗');
    
    if (paymentStatus === 'paid') {
      try {
        console.log('========================================');
        console.log('📧 SENDING ORDER CONFIRMATION EMAILS');
        console.log('========================================');
        console.log('📬 Customer Email:', order.customer.email);
        console.log('🆔 Order ID:', order.orderId);
        
        const { sendOrderConfirmationEmail, sendAdminNotificationEmail } = await import('../../../../lib/email');
        
        const emailData = {
          customerEmail: order.customer.email,
          customerName: order.customer.name,
          customerFirstName: order.customer.name.split(' ')[0] || '',
          customerLastName: order.customer.name.split(' ').slice(1).join(' ') || '',
          orderId: order.orderId,
          orderItems: order.products.map(product => ({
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
          promoCode: '',
          discountAmount: 0,
          // Currency info - default to EUR unless specified in order
          currencySymbol: order.currencySymbol || '€',
          currencyCode: order.currencyCode || 'EUR'
        } as any;

        // Send emails
        console.log('📤 Sending customer email...');
        const customerRes = await sendOrderConfirmationEmail(emailData);
        console.log('📧 Customer Email Result:', customerRes);
        
        console.log('📤 Sending admin email...');
        const adminRes = await sendAdminNotificationEmail(emailData);
        console.log('📧 Admin Email Result:', adminRes);

        if (!customerRes.success || !adminRes.success) {
          console.warn('========================================');
          console.warn('⚠️ EMAIL SEND FAILED');
          console.warn('========================================');
          console.warn('Customer Result:', customerRes);
          console.warn('Admin Result:', adminRes);
        } else {
          console.log('========================================');
          console.log('✅ ALL EMAILS SENT SUCCESSFULLY');
          console.log('========================================');
        }
      } catch (emailError) {
        console.error('========================================');
        console.error('❌ EMAIL ERROR');
        console.error('========================================');
        console.error('Error:', emailError);
        console.error('Error Message:', emailError instanceof Error ? emailError.message : 'Unknown');
        console.error('Stack:', emailError instanceof Error ? emailError.stack : 'No stack');
        // Don't fail the callback if emails fail
      }
    } else {
      console.log('⏭️ Skipping email send - payment status is:', paymentStatus);
    }

    console.log('========================================');
    console.log('✅ CALLBACK PROCESSING COMPLETE');
    console.log('========================================');

    // Return success response
    return NextResponse.json({
      success: true,
      message: 'Callback processed successfully',
      orderId: order.orderId,
      status: newStatus,
    });

  } catch (error: any) {
    console.error('❌ Error processing Paymob callback:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to process callback',
      }, 
      { status: 500 }
    );
  }
}

// Also handle GET requests (some callbacks might be GET)
export async function GET(request: NextRequest) {
  console.log('📨 Received Paymob Callback via GET');
  console.log('🌐 Full URL:', request.url);
  
  // Extract query parameters
  const searchParams = request.nextUrl.searchParams;
  const callbackData: any = {};
  
  // Convert URL params to object
  searchParams.forEach((value, key) => {
    callbackData[key] = value;
  });
  
  console.log('📦 Callback Data (GET):', callbackData);
  
  // Return a simple test response for GET requests
  return NextResponse.json({
    success: true,
    message: 'Paymob webhook endpoint is accessible',
    timestamp: new Date().toISOString(),
    method: 'GET',
    receivedParams: Object.fromEntries(searchParams)
  });
}


