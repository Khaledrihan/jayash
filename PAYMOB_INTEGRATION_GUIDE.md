# 🎉 Paymob Payment Gateway Integration Guide

## 📋 Table of Contents
1. [Overview](#overview)
2. [Features](#features)
3. [File Structure](#file-structure)
4. [Setup Instructions](#setup-instructions)
5. [Testing the Integration](#testing-the-integration)
6. [How It Works](#how-it-works)
7. [Environment Variables](#environment-variables)
8. [API Endpoints](#api-endpoints)
9. [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

This is a **complete Paymob payment gateway integration** for your Next.js e-commerce website. It follows Paymob's official API documentation and implements the **Unified Intention API Experience**.

**Documentation Reference**: [Paymob Egypt - Create Intention Payment API](https://developers.paymob.com/egypt/api-reference-guide/create-intention-payment-api)

---

## ✨ Features

✅ **Credit Card Payments** - Accept all major credit and debit cards  
✅ **3D Secure Authentication** - Secure payment processing  
✅ **Real-time Webhooks** - Automatic order status updates  
✅ **HMAC Verification** - Security validation for all callbacks  
✅ **Order Tracking** - Complete payment transaction history  
✅ **Beautiful UI** - Integrated seamlessly into your checkout  
✅ **Error Handling** - Comprehensive error messages and logging  

---

## 📁 File Structure

```
my-app/
├── lib/
│   └── paymob.ts                          # Paymob utility library
├── app/
│   ├── api/
│   │   └── paymob/
│   │       ├── create-intention/
│   │       │   └── route.ts               # Create payment intention API
│   │       └── callback/
│   │           └── route.ts               # Handle payment webhooks
│   ├── checkout/
│   │   └── page.tsx                       # Updated checkout page
│   └── paymob/
│       └── processing/
│           └── page.tsx                   # Payment processing page
├── models/
│   └── order.ts                           # Updated order model
├── .env.local                             # Your environment variables
└── .env.local.example                     # Environment template
```

---

## 🚀 Setup Instructions

### Step 1: Get Your Paymob Credentials

1. **Login to Paymob Dashboard**  
   Go to: [https://accept.paymob.com/portal2/en/home](https://accept.paymob.com/portal2/en/home)

2. **Get Your Secret Key**  
   - Navigate to **Settings** → **Account Info**
   - Copy your **Secret Key** (starts with `sk_test_` or `sk_live_`)

3. **Get Your Public Key**  
   - Go to **Developers** → **API Keys**
   - Copy your **Public Key**

4. **Get Your Integration ID**  
   - Go to **Payment Integrations**
   - Click on your **Card** integration
   - Copy the **Integration ID** (it's a number)

5. **Get Your HMAC Secret**  
   - Still in **Payment Integrations** → Your Card Integration
   - Scroll down and copy the **HMAC Secret**

### Step 2: Configure Environment Variables

Your `.env.local` file should already have these values (you mentioned you created it):

```env
PAYMOB_SECRET_KEY=sk_test_your_secret_key_here
PAYMOB_PUBLIC_KEY=your_public_key_here
PAYMOB_API_KEY=your_api_key_here
PAYMOB_HMAC_SECRET=your_hmac_secret_here
PAYMOB_INTEGRATION_ID=123456
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

### Step 3: Configure Webhook URL (Important!)

1. Go to your **Paymob Dashboard**
2. Navigate to **Developers** → **Webhooks**
3. Add your webhook URL:
   ```
   http://your-domain.com/api/paymob/callback
   ```
   
   For local testing, use a service like **ngrok**:
   ```bash
   ngrok http 3000
   ```
   Then use the ngrok URL: `https://your-ngrok-url.ngrok.io/api/paymob/callback`

4. Also set the webhook in your **Payment Integration**:
   - Go to **Payment Integrations** → Your Card Integration
   - Scroll to **Transaction Processed Callback**
   - Add the same webhook URL

### Step 4: Run Your Application

```bash
cd my-app
npm install
npm run dev
```

Your application should now be running on `http://localhost:3000`

---

## 🧪 Testing the Integration

### Using Postman (API Testing)

1. **Download Postman** (if you haven't already)

2. **Test Create Intention API**:
   - Method: `POST`
   - URL: `http://localhost:3000/api/paymob/create-intention`
   - Headers:
     ```
     Content-Type: application/json
     ```
   - Body (JSON):
     ```json
     {
       "orderId": "TEST12345",
       "amount": 100,
       "customer": {
         "firstName": "John",
         "lastName": "Doe",
         "email": "john@example.com",
         "phone": "+201234567890",
         "address": "123 Test Street",
         "apartment": "5A",
         "city": "Cairo",
         "governorate": "Cairo"
       },
       "items": [
         {
           "name": "Test Product",
           "price": 100,
           "quantity": 1
         }
       ]
     }
     ```

3. **Expected Response**:
   ```json
   {
     "success": true,
     "data": {
       "intentionId": "pi_test_xxxxx",
       "clientSecret": "pak_csk_test_xxxxx",
       "checkoutUrl": "https://accept.paymob.com/unifiedcheckout/?publicKey=xxx&clientSecret=xxx",
       "status": "intended",
       "amount": 100,
       "currency": "EGP"
     }
   }
   ```

### Testing via Your Website

1. **Add items to cart**
2. **Go to checkout page**
3. **Fill in customer information**
4. **Select "Pay with Credit Card (Paymob)"**
5. **Click "Place Order"**
6. **You will be redirected to Paymob's payment page**

### Test Credit Cards (Provided by Paymob)

Use these test cards for testing:

| Card Number | Expiry Date | CVV | Expected Result |
|-------------|-------------|-----|-----------------|
| `4987654321098769` | Any future date | `123` | Success |
| `5123456789012346` | Any future date | `123` | Success |
| `2223000000000007` | Any future date | `123` | Decline |

📚 **Full Test Credentials**: [Paymob Test Credentials](https://developers.paymob.com/egypt/docs/test-credentials)

---

## 🔄 How It Works

### Payment Flow Diagram

```
Customer                Website               Paymob
   |                       |                     |
   |---> Fill Checkout --->|                     |
   |                       |                     |
   |                       |---> Create Order -->|
   |                       |                     |
   |                       |<--- Order ID -------|
   |                       |                     |
   |                       |---> Create Intention|
   |                       |                     |
   |                       |<--- Client Secret --|
   |                       |                     |
   |<--- Redirect ---------|                     |
   |                       |                     |
   |---------------- Pay on Paymob ------------->|
   |                       |                     |
   |                       |<--- Webhook (HMAC)--|
   |                       |                     |
   |                       |---> Update Order    |
   |                       |                     |
   |<--- Redirect Back ----|                     |
   |                       |                     |
   |---> Thank You Page -->|                     |
```

### Step-by-Step Process

1. **Customer fills checkout form** and selects "Paymob"
2. **Order is created** in your database with status `pending_payment`
3. **Payment Intention is created** via Paymob API
4. **Customer is redirected** to Paymob's secure checkout page
5. **Customer enters card details** and completes payment
6. **Paymob sends webhook** to your server with payment result
7. **HMAC is verified** to ensure authenticity
8. **Order status is updated** based on payment result:
   - ✅ Success → `processing` / `paid`
   - ❌ Failed → `payment_failed` / `failed`
   - ⏳ Pending → `pending_payment` / `pending`
9. **Customer is redirected** back to your website
10. **Thank you page** is displayed with order confirmation

---

## 🔐 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `PAYMOB_SECRET_KEY` | Your Paymob Secret Key | `sk_test_xxxxx` |
| `PAYMOB_PUBLIC_KEY` | Your Paymob Public Key | `pub_xxxxx` |
| `PAYMOB_API_KEY` | Your Paymob API Key | `ZXlKaGJHY...` |
| `PAYMOB_HMAC_SECRET` | HMAC Secret for webhook verification | `xxxxx` |
| `PAYMOB_INTEGRATION_ID` | Your Payment Integration ID | `123456` |
| `NEXT_PUBLIC_BASE_URL` | Your website URL | `http://localhost:3000` |

**Important**: 
- Use `sk_test_` keys for testing
- Use `sk_live_` keys for production
- Keep your keys **SECRET** - never commit to Git!

---

## 🛠 API Endpoints

### 1. Create Payment Intention

**Endpoint**: `POST /api/paymob/create-intention`

**Purpose**: Creates a payment intention with Paymob and returns checkout URL

**Request Body**:
```json
{
  "orderId": "string",
  "amount": "number",
  "customer": {
    "firstName": "string",
    "lastName": "string",
    "email": "string",
    "phone": "string",
    "address": "string",
    "apartment": "string",
    "city": "string",
    "governorate": "string"
  },
  "items": [
    {
      "name": "string",
      "price": "number",
      "quantity": "number"
    }
  ]
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "intentionId": "string",
    "clientSecret": "string",
    "checkoutUrl": "string",
    "status": "string",
    "amount": "number",
    "currency": "string"
  }
}
```

### 2. Payment Callback (Webhook)

**Endpoint**: `POST /api/paymob/callback`

**Purpose**: Receives payment status updates from Paymob

**Automatic**: This endpoint is called automatically by Paymob

**Security**: HMAC verification ensures the callback is genuine

---

## 🐛 Troubleshooting

### Common Issues and Solutions

#### 1. "Invalid HMAC signature"
**Problem**: Webhook callback is rejected  
**Solution**: 
- Verify your `PAYMOB_HMAC_SECRET` is correct
- Check if you're using the right environment (test vs live)

#### 2. "Failed to create payment intention"
**Problem**: API returns error when creating intention  
**Solution**:
- Check if `PAYMOB_SECRET_KEY` is correct
- Verify `PAYMOB_INTEGRATION_ID` matches your dashboard
- Ensure amount is a positive number

#### 3. "Order not found in callback"
**Problem**: Webhook can't find the order  
**Solution**:
- Check if order was created successfully
- Verify `orderId` matches between order and intention

#### 4. Webhook not receiving callbacks
**Problem**: Payment succeeds but order status doesn't update  
**Solution**:
- Check your webhook URL in Paymob dashboard
- For local testing, use ngrok and update webhook URL
- Check server logs for errors

#### 5. "Payment method not available"
**Problem**: Can't select Paymob option in checkout  
**Solution**:
- Ensure all environment variables are set
- Restart your development server
- Clear browser cache

### Debugging Tips

1. **Check Console Logs**: The integration includes comprehensive logging with emojis:
   - 🚀 Starting operations
   - ✅ Successful operations
   - ❌ Errors
   - 📤 Sending requests
   - 📨 Receiving callbacks

2. **Check Network Tab**: In browser DevTools, monitor API calls

3. **Check Paymob Dashboard**: View transaction logs in your Paymob dashboard

4. **Use Postman**: Test API endpoints independently

---

## 📞 Support

### Paymob Support
- **Documentation**: [https://developers.paymob.com/egypt](https://developers.paymob.com/egypt)
- **Support Email**: support@paymob.com
- **Dashboard**: [https://accept.paymob.com](https://accept.paymob.com)

### Testing Resources
- **Test Cards**: [Test Credentials Guide](https://developers.paymob.com/egypt/docs/test-credentials)
- **Postman Collection**: [Download from Paymob](https://developers.paymob.com/egypt/postman-collection)

---

## ✅ Checklist for Going Live

Before deploying to production:

- [ ] Replace test keys with live keys
- [ ] Update `NEXT_PUBLIC_BASE_URL` to your production domain
- [ ] Configure production webhook URL in Paymob dashboard
- [ ] Test with real cards (small amounts)
- [ ] Set up email notifications for failed payments
- [ ] Monitor first transactions closely
- [ ] Set up error tracking (Sentry, etc.)
- [ ] Review Paymob's terms and conditions
- [ ] Ensure PCI compliance

---

## 🎊 Congratulations!

You've successfully integrated Paymob payment gateway! Your customers can now pay with credit cards securely.

**Need Help?** Check the console logs - they're very detailed and will guide you through any issues!

---

Made with ❤️ following Paymob's official documentation

