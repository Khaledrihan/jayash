/**
 * Paymob Payment Gateway Integration
 * Documentation: https://developers.paymob.com/egypt/api-reference-guide/create-intention-payment-api
 */

import crypto from 'crypto';

// Paymob Configuration from environment variables
const PAYMOB_CONFIG = {
  secretKey: process.env.PAYMOB_SECRET_KEY!,
  publicKey: process.env.PAYMOB_PUBLIC_KEY!,
  apiKey: process.env.PAYMOB_API_KEY!,
  hmacSecret: process.env.PAYMOB_HMAC_KEY || process.env.PAYMOB_HMAC_SECRET!,
  integrationId: process.env.PAYMOB_INTEGRATION_ID!,
  baseUrl: 'https://accept.paymob.com',
};

// Interfaces for Paymob API
export interface PaymobCustomer {
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  apartment?: string;
  floor?: string;
  street: string;
  building?: string;
  city: string;
  country: string;
  state?: string;
}

export interface PaymobItem {
  name: string;
  amount: number; // Amount per item in piasters (multiply EGP by 100)
  description: string;
  quantity: number;
}

export interface PaymobIntentionRequest {
  amount: number; // Amount in piasters (cents) - multiply EGP by 100 (e.g., 100 EGP = 10000 piasters)
  currency: string; // EGP
  payment_methods: (number | string)[]; // Integration ID or payment method name
  items: PaymobItem[];
  billing_data: PaymobCustomer;
  customer: {
    first_name: string;
    last_name: string;
    email: string;
    extras?: Record<string, any>;
  };
  extras?: Record<string, any>;
  notification_url?: string; // Webhook URL for callbacks
  redirection_url?: string; // URL to redirect after payment
}

export interface PaymobIntentionResponse {
  payment_keys: Array<{
    integration: number;
    key: string;
    gateway_type: string;
    iframe_id: string;
  }>;
  id: string;
  intention_detail: {
    amount: number;
    items: PaymobItem[];
    currency: string;
  };
  client_secret: string;
  payment_methods: Array<{
    integration_id: number;
    alias: string;
    name: string;
    method_type: string;
    currency: string;
    live: boolean;
  }>;
  special_reference: string;
  extras: any;
  confirmed: boolean;
  status: string;
  created: string;
  card_detail: string;
  object: string;
}

/**
 * Step 1: Create Payment Intention
 * This creates a payment request with Paymob
 */
export async function createPaymobIntention(
  orderData: {
    orderId: string;
    amount: number; // in EGP
    customer: PaymobCustomer;
    items: PaymobItem[];
    notificationUrl?: string;
    redirectionUrl?: string;
  }
): Promise<PaymobIntentionResponse> {
  try {
    console.log('🚀 Creating Paymob Payment Intention...');
    console.log('Order ID:', orderData.orderId);
    console.log('Amount:', orderData.amount, 'EGP');

    // Prepare the intention request
    const intentionRequest: PaymobIntentionRequest = {
      amount: Math.round(orderData.amount * 100), // Paymob expects amount in piasters (cents) - multiply by 100
      currency: 'EGP',
      payment_methods: [
        parseInt(PAYMOB_CONFIG.integrationId), // Your integration ID
        'card', // Card payment method
      ],
      items: orderData.items,
      billing_data: {
        ...orderData.customer,
        country: orderData.customer.country || 'EGY', // Egypt country code
      },
      customer: {
        first_name: orderData.customer.first_name,
        last_name: orderData.customer.last_name,
        email: orderData.customer.email,
        extras: {
          order_id: orderData.orderId,
        },
      },
      extras: {
        order_id: orderData.orderId,
      },
    };

    // Add optional URLs if provided
    if (orderData.notificationUrl) {
      intentionRequest.notification_url = orderData.notificationUrl;
    }
    if (orderData.redirectionUrl) {
      intentionRequest.redirection_url = orderData.redirectionUrl;
    }

    console.log('📤 Sending request to Paymob...');

    // Make API request to Paymob
    const response = await fetch(`${PAYMOB_CONFIG.baseUrl}/v1/intention/`, {
      method: 'POST',
      headers: {
        'Authorization': `Token ${PAYMOB_CONFIG.secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(intentionRequest),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Paymob API Error:', errorText);
      throw new Error(`Paymob API Error: ${response.status} - ${errorText}`);
    }

    const data: PaymobIntentionResponse = await response.json();
    console.log('✅ Payment Intention Created Successfully!');
    console.log('Intention ID:', data.id);
    console.log('Client Secret:', data.client_secret);
    console.log('Status:', data.status);

    return data;
  } catch (error) {
    console.error('❌ Error creating Paymob intention:', error);
    throw error;
  }
}

/**
 * Step 2: Generate Checkout URL
 * This creates the URL where customers will be redirected to complete payment
 */
export function generatePaymobCheckoutUrl(clientSecret: string): string {
  const checkoutUrl = `${PAYMOB_CONFIG.baseUrl}/unifiedcheckout/?publicKey=${PAYMOB_CONFIG.publicKey}&clientSecret=${clientSecret}`;
  console.log('🔗 Checkout URL Generated:', checkoutUrl);
  return checkoutUrl;
}

/**
 * HMAC Verification for Paymob Callbacks
 * This ensures the callback is genuinely from Paymob
 */
export function verifyPaymobHMAC(
  callbackData: any,
  receivedHmac: string
): boolean {
  try {
    // Extract required fields for HMAC calculation
    const {
      amount_cents,
      created_at,
      currency,
      error_occured,
      has_parent_transaction,
      id,
      integration_id,
      is_3d_secure,
      is_auth,
      is_capture,
      is_refunded,
      is_standalone_payment,
      is_voided,
      order,
      owner,
      pending,
      source_data_pan,
      source_data_sub_type,
      source_data_type,
      success,
    } = callbackData;

    // Concatenate values in the exact order specified by Paymob
    const concatenatedString = [
      amount_cents,
      created_at,
      currency,
      error_occured,
      has_parent_transaction,
      id,
      integration_id,
      is_3d_secure,
      is_auth,
      is_capture,
      is_refunded,
      is_standalone_payment,
      is_voided,
      order?.id || order,
      owner,
      pending,
      source_data_pan,
      source_data_sub_type,
      source_data_type,
      success,
    ].join('');

    // Calculate HMAC
    const calculatedHmac = crypto
      .createHmac('sha512', PAYMOB_CONFIG.hmacSecret)
      .update(concatenatedString)
      .digest('hex');

    console.log('🔐 HMAC Verification Debug:');
    console.log('   HMAC Secret (first 8 chars):', PAYMOB_CONFIG.hmacSecret?.substring(0, 8) + '...');
    console.log('   Concatenated String Length:', concatenatedString.length);
    console.log('   Calculated HMAC:', calculatedHmac);
    console.log('   Received HMAC:', receivedHmac);
    console.log('   Match:', calculatedHmac === receivedHmac ? 'VALID ✅' : 'INVALID ❌');
    
    return calculatedHmac === receivedHmac;
  } catch (error) {
    console.error('❌ HMAC Verification Error:', error);
    return false;
  }
}

/**
 * Get transaction details from Paymob callback
 */
export function parsePaymobCallback(callbackData: any) {
  return {
    transactionId: callbackData.id,
    orderId: callbackData.order?.id || callbackData.order,
    merchantOrderId: callbackData.order?.merchant_order_id || callbackData.merchant_order_id,
    amount: callbackData.amount_cents / 100, // Convert cents to EGP
    currency: callbackData.currency,
    success: callbackData.success === 'true' || callbackData.success === true,
    pending: callbackData.pending === 'true' || callbackData.pending === true,
    errorOccurred: callbackData.error_occured === 'true' || callbackData.error_occured === true,
    is3DSecure: callbackData.is_3d_secure,
    paymentMethod: callbackData.source_data_type,
    cardType: callbackData.source_data_sub_type,
    maskedPan: callbackData.source_data_pan,
    createdAt: callbackData.created_at,
    integrationId: callbackData.integration_id,
    refunded: callbackData.is_refunded,
    owner: callbackData.owner,
  };
}

/**
 * Helper function to format customer data for Paymob
 */
export function formatCustomerForPaymob(customer: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  apartment?: string;
  city: string;
  governorate: string;
}): PaymobCustomer {
  return {
    first_name: customer.firstName,
    last_name: customer.lastName,
    email: customer.email,
    phone_number: customer.phone,
    apartment: customer.apartment || 'NA',
    floor: '1',
    street: customer.address,
    building: customer.apartment || 'NA',
    city: customer.city,
    country: 'EGY', // Egypt
    state: customer.governorate,
  };
}

/**
 * Helper function to format items for Paymob
 */
export function formatItemsForPaymob(items: Array<{
  name: string;
  price: number;
  quantity: number;
}>): PaymobItem[] {
  return items.map(item => ({
    name: item.name,
    amount: Math.round(item.price * 100), // Amount per item in piasters (multiply by 100)
    description: item.name,
    quantity: item.quantity,
  }));
}

// Export utilities as named exports
const PaymobUtils = {
  createPaymobIntention,
  generatePaymobCheckoutUrl,
  verifyPaymobHMAC,
  parsePaymobCallback,
  formatCustomerForPaymob,
  formatItemsForPaymob,
};

export default PaymobUtils;

