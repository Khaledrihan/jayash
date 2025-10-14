/**
 * API Route: Create Paymob Payment Intention
 * POST /api/paymob/create-intention
 * 
 * This endpoint creates a payment intention with Paymob
 * and returns the checkout URL for the customer
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  createPaymobIntention,
  generatePaymobCheckoutUrl,
  formatCustomerForPaymob,
  formatItemsForPaymob,
} from '@/lib/paymob';

export async function POST(request: NextRequest) {
  try {
    console.log('📥 Received Paymob intention creation request');

    // Parse request body
    const body = await request.json();
    const {
      orderId,
      amount,
      customer,
      items,
    } = body;

    // Validate required fields
    if (!orderId || !amount || !customer || !items) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields: orderId, amount, customer, or items',
        },
        { status: 400 }
      );
    }

    // Validate customer data
    if (!customer.firstName || !customer.lastName || !customer.email || !customer.phone) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required customer fields',
        },
        { status: 400 }
      );
    }

    console.log('💰 Order Details:');
    console.log('  - Order ID:', orderId);
    console.log('  - Amount:', amount, 'EGP');
    console.log('  - Customer:', `${customer.firstName} ${customer.lastName}`);
    console.log('  - Items:', items.length);

    // Format data for Paymob
    const paymobCustomer = formatCustomerForPaymob(customer);
    const paymobItems = formatItemsForPaymob(items);

    // Get base URL for callbacks
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const notificationUrl = `${baseUrl}/api/paymob/callback`;
    const redirectionUrl = `${baseUrl}/paymob/processing?orderId=${orderId}`;

    console.log('🔔 Notification URL:', notificationUrl);
    console.log('🔄 Redirection URL:', redirectionUrl);

    // Create payment intention with Paymob
    const intention = await createPaymobIntention({
      orderId,
      amount,
      customer: paymobCustomer,
      items: paymobItems,
      notificationUrl,
      redirectionUrl,
    });

    // Generate checkout URL
    const checkoutUrl = generatePaymobCheckoutUrl(intention.client_secret);

    console.log('✅ Payment intention created successfully!');
    console.log('🔗 Checkout URL:', checkoutUrl);

    // Return response
    return NextResponse.json({
      success: true,
      data: {
        intentionId: intention.id,
        clientSecret: intention.client_secret,
        checkoutUrl,
        status: intention.status,
        amount: intention.intention_detail.amount,
        currency: intention.intention_detail.currency,
      },
    });

  } catch (error: any) {
    console.error('❌ Error creating Paymob intention:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to create payment intention',
      },
      { status: 500 }
    );
  }
}

