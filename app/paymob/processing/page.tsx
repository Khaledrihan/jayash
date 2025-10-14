"use client";

/**
 * Paymob Payment Processing Page
 * This page is shown while the payment is being processed
 * and handles the redirect back from Paymob
 */

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

function PaymobProcessingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'processing' | 'success' | 'failed'>('processing');
  const [message, setMessage] = useState('Processing your payment...');
  const [orderId, setOrderId] = useState<string | null>(null);

  useEffect(() => {
    // Get order ID from URL
    const orderIdFromUrl = searchParams.get('orderId');
    setOrderId(orderIdFromUrl);

    // Get payment status from Paymob callback params
    const success = searchParams.get('success');
    const pending = searchParams.get('pending');
    const txnResponseCode = searchParams.get('txn_response_code');

    console.log('🔍 Payment Processing Page Loaded');
    console.log('Order ID:', orderIdFromUrl);
    console.log('Success:', success);
    console.log('Pending:', pending);
    console.log('Response Code:', txnResponseCode);

    // Check payment status
    if (success === 'true') {
      console.log('✅ Payment Successful!');
      setStatus('success');
      setMessage('Payment successful! Your order has been confirmed.');
      
      // Redirect to thank you page after 2 seconds
      setTimeout(() => {
        if (orderIdFromUrl) {
          router.push(`/thankyou?orderId=${orderIdFromUrl}&payment=paymob`);
        } else {
          router.push('/thankyou');
        }
      }, 2000);
    } else if (success === 'false' || txnResponseCode !== '200') {
      console.log('❌ Payment Failed!');
      setStatus('failed');
      setMessage('Payment failed. Please try again or use a different payment method.');
    } else if (pending === 'true') {
      console.log('⏳ Payment Pending...');
      setStatus('processing');
      setMessage('Your payment is being processed. Please wait...');
      
      // Keep checking status for 30 seconds
      const checkInterval = setInterval(() => {
        checkPaymentStatus(orderIdFromUrl);
      }, 3000);

      setTimeout(() => {
        clearInterval(checkInterval);
        setMessage('Payment is taking longer than expected. Please check your email for order confirmation.');
      }, 30000);

      return () => clearInterval(checkInterval);
    }
  }, [searchParams, router]);

  // Function to check payment status from backend
  const checkPaymentStatus = async (orderIdToCheck: string | null) => {
    if (!orderIdToCheck) return;

    try {
      const response = await fetch(`/api/orders/${orderIdToCheck}`);
      const data = await response.json();

      if (data.success && data.order) {
        if (data.order.paymentStatus === 'paid') {
          console.log('✅ Payment confirmed by backend');
          setStatus('success');
          setMessage('Payment successful! Your order has been confirmed.');
          
          // FALLBACK: Manually trigger email sending if webhook didn't work
          console.log('📧 Triggering manual email confirmation as fallback...');
          try {
            const emailResponse = await fetch('/api/paymob/send-confirmation', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ orderId: orderIdToCheck })
            });
            
            const emailResult = await emailResponse.json();
            if (emailResult.success) {
              console.log('✅ Confirmation emails sent successfully via fallback');
            } else {
              console.warn('⚠️ Fallback email sending failed:', emailResult);
            }
          } catch (emailError) {
            console.error('❌ Error triggering fallback emails:', emailError);
          }
          
          setTimeout(() => {
            router.push(`/thankyou?orderId=${orderIdToCheck}&payment=paymob`);
          }, 2000);
        } else if (data.order.paymentStatus === 'failed') {
          console.log('❌ Payment failed according to backend');
          setStatus('failed');
          setMessage('Payment failed. Please try again or use a different payment method.');
        }
      }
    } catch (error) {
      console.error('Error checking payment status:', error);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        {/* Processing State */}
        {status === 'processing' && (
          <>
            <div className="mb-6">
              <div className="w-20 h-20 border-4 border-black border-t-transparent rounded-full animate-spin mx-auto"></div>
            </div>
            <h1 className="text-3xl font-light mb-4 text-black">Processing Payment</h1>
            <p className="text-gray-600 mb-8">{message}</p>
            <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
              <div className="w-2 h-2 bg-black rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-black rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-black rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
          </>
        )}

        {/* Success State */}
        {status === 'success' && (
          <>
            <div className="mb-6">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
            <h1 className="text-3xl font-light mb-4 text-black">Payment Successful!</h1>
            <p className="text-gray-600 mb-8">{message}</p>
            <p className="text-sm text-gray-500">Redirecting to order confirmation...</p>
          </>
        )}

        {/* Failed State */}
        {status === 'failed' && (
          <>
            <div className="mb-6">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
            </div>
            <h1 className="text-3xl font-light mb-4 text-black">Payment Failed</h1>
            <p className="text-gray-600 mb-8">{message}</p>
            <div className="space-y-4">
              <Link
                href="/checkout"
                className="block w-full px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors duration-300"
              >
                Try Again
              </Link>
              <Link
                href="/cart"
                className="block w-full px-6 py-3 border border-black text-black rounded-lg hover:bg-gray-50 transition-colors duration-300"
              >
                Back to Cart
              </Link>
            </div>
          </>
        )}

        {/* Order ID Display */}
        {orderId && (
          <div className="mt-8 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">
              Order ID: <span className="font-medium text-black">{orderId}</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// Wrap with Suspense boundary as required by Next.js 15
export default function PaymobProcessingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="mb-6">
            <div className="w-20 h-20 border-4 border-black border-t-transparent rounded-full animate-spin mx-auto"></div>
          </div>
          <h1 className="text-3xl font-light mb-4 text-black">Loading...</h1>
        </div>
      </div>
    }>
      <PaymobProcessingContent />
    </Suspense>
  );
}

