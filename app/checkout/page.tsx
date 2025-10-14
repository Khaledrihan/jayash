"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import Nav from '../sections/Nav';
import { useCart } from '../../Contexts/CartContext';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  size?: string;
  color?: string;
  image: string;
  discount?: number;
}

interface FormData {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  address: string;
  apartment: string;
  city: string;
  notes: string;
  promoCode: string;
  paymentMethod: 'cashOnDelivery' | 'instaPay' | 'paymob';
  transactionScreenshot: any;
}

interface City {
  _id: string;
  cityName: string;
  governorate: string;
  shippingCost: number;
  codFee: number;
  isActive: boolean;
}

// Hardcoded Egyptian Governorates with shipping costs
const EGYPTIAN_GOVERNORATES: City[] = [
  // Greater Cairo (Lowest shipping costs)
  { _id: '1', cityName: 'Cairo', governorate: 'Cairo', shippingCost: 25, codFee: 5, isActive: true },
  { _id: '2', cityName: 'Giza', governorate: 'Giza', shippingCost: 25, codFee: 5, isActive: true },
  { _id: '3', cityName: 'Qalyubia', governorate: 'Qalyubia', shippingCost: 30, codFee: 7, isActive: true },
  
  // Alexandria & North Coast
  { _id: '4', cityName: 'Alexandria', governorate: 'Alexandria', shippingCost: 30, codFee: 8, isActive: true },
  { _id: '5', cityName: 'Beheira', governorate: 'Beheira', shippingCost: 35, codFee: 8, isActive: true },
  { _id: '6', cityName: 'Matrouh', governorate: 'Matrouh', shippingCost: 60, codFee: 15, isActive: true },
  
  // Delta Region
  { _id: '7', cityName: 'Dakahlia', governorate: 'Dakahlia', shippingCost: 35, codFee: 8, isActive: true },
  { _id: '8', cityName: 'Sharqia', governorate: 'Sharqia', shippingCost: 35, codFee: 8, isActive: true },
  { _id: '9', cityName: 'Gharbia', governorate: 'Gharbia', shippingCost: 35, codFee: 8, isActive: true },
  { _id: '10', cityName: 'Menoufia', governorate: 'Menoufia', shippingCost: 35, codFee: 8, isActive: true },
  { _id: '11', cityName: 'Kafr El Sheikh', governorate: 'Kafr El Sheikh', shippingCost: 35, codFee: 8, isActive: true },
  { _id: '12', cityName: 'Damietta', governorate: 'Damietta', shippingCost: 35, codFee: 8, isActive: true },
  
  // Canal & Sinai
  { _id: '13', cityName: 'Port Said', governorate: 'Port Said', shippingCost: 40, codFee: 10, isActive: true },
  { _id: '14', cityName: 'Ismailia', governorate: 'Ismailia', shippingCost: 40, codFee: 10, isActive: true },
  { _id: '15', cityName: 'Suez', governorate: 'Suez', shippingCost: 40, codFee: 10, isActive: true },
  { _id: '16', cityName: 'North Sinai', governorate: 'North Sinai', shippingCost: 60, codFee: 15, isActive: true },
  { _id: '17', cityName: 'South Sinai', governorate: 'South Sinai', shippingCost: 70, codFee: 18, isActive: true },
  
  // Red Sea
  { _id: '18', cityName: 'Red Sea', governorate: 'Red Sea', shippingCost: 60, codFee: 15, isActive: true },
  
  // Middle Egypt
  { _id: '19', cityName: 'Fayoum', governorate: 'Fayoum', shippingCost: 35, codFee: 10, isActive: true },
  { _id: '20', cityName: 'Beni Suef', governorate: 'Beni Suef', shippingCost: 40, codFee: 10, isActive: true },
  { _id: '21', cityName: 'Minya', governorate: 'Minya', shippingCost: 45, codFee: 12, isActive: true },
  
  // Upper Egypt
  { _id: '22', cityName: 'Assiut', governorate: 'Assiut', shippingCost: 50, codFee: 12, isActive: true },
  { _id: '23', cityName: 'Sohag', governorate: 'Sohag', shippingCost: 50, codFee: 12, isActive: true },
  { _id: '24', cityName: 'Qena', governorate: 'Qena', shippingCost: 55, codFee: 15, isActive: true },
  { _id: '25', cityName: 'Luxor', governorate: 'Luxor', shippingCost: 55, codFee: 15, isActive: true },
  { _id: '26', cityName: 'Aswan', governorate: 'Aswan', shippingCost: 60, codFee: 15, isActive: true },
  
  // Western Desert
  { _id: '27', cityName: 'New Valley', governorate: 'New Valley', shippingCost: 80, codFee: 20, isActive: true }
];

export default function CheckoutPage() {
  const router = useRouter();
  
  // All hooks must be called at the top level - BEFORE any conditional logic
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    address: '',
    apartment: '',
    city: '',
    notes: '',
    promoCode: '',
    paymentMethod: 'cashOnDelivery',
    transactionScreenshot: null
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [screenShotPreview, setScreenShotPreview] = useState<string | null>(null);
  const [appliedPromo, setAppliedPromo] = useState<any>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [applyingPromo, setApplyingPromo] = useState(false);
  const [cities, setCities] = useState<City[]>(EGYPTIAN_GOVERNORATES);
  const [loadingCities, setLoadingCities] = useState(false);
  const [refreshedPrices, setRefreshedPrices] = useState<Record<string, number>>({});
  const [paymentSettings, setPaymentSettings] = useState({ codEnabled: true, instaPayEnabled: true });
  
  // Safe cart access with error handling
  const cartContext = useCart();

  // Fetch payment settings
  useEffect(() => {
    const fetchPaymentSettings = async () => {
      try {
        const response = await fetch('/api/admin/payment-settings');
        const data = await response.json();
        
        if (data.success) {
          setPaymentSettings(data.settings);
          
          // If COD is disabled and current payment method is COD, switch to InstaPay
          if (!data.settings.codEnabled && formData.paymentMethod === 'cashOnDelivery') {
            setFormData(prev => ({ ...prev, paymentMethod: 'instaPay' }));
          }
        }
      } catch (error) {
        console.error('Error fetching payment settings:', error);
        // Keep default settings on error
      }
    };

    fetchPaymentSettings();
  }, []);

  // Refresh product prices on component mount (cities are now hardcoded)
  useEffect(() => {
    if (!cartContext?.state?.items?.length) {
      return; // Early return if no cart context or items
    }
    
    const refreshProductPrices = async () => {
      try {
        // Get product IDs from cart
        const productIds = cartContext.state.items.map(item => item.id);
        
        // Fetch product prices
        const priceResponses = await Promise.all(
          productIds.map(id => fetch(`/api/products/${id}`))
        );
        
        // Handle price responses
        const priceMap: Record<string, number> = {};
        const priceResults = await Promise.all(
          priceResponses.map(async (response, index) => {
            if (response.ok) {
              const data = await response.json();
              return { id: productIds[index], price: data.product?.price || 0 };
            }
            return { id: productIds[index], price: 0 };
          })
        );
        
        priceResults.forEach(({ id, price }) => {
          priceMap[id] = price;
        });
        
        setRefreshedPrices(priceMap);
        console.log('🔄 Checkout prices refreshed from server:', priceMap);
        
      } catch (error) {
        console.error('Error fetching product prices:', error);
      }
    };

    refreshProductPrices();
  }, [cartContext?.state?.items]); // Re-fetch when cart items change

  // Handle loading state and missing cart context
  if (!cartContext) {
    return (
      <div className="min-h-screen bg-white text-black flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-medium mb-4">Loading...</h2>
          <p>Please wait while we load your cart.</p>
        </div>
      </div>
    );
  }

  const { state, clearCart } = cartContext;

  // Handle empty cart
  if (state.items.length === 0) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center" suppressHydrationWarning>
        <div className="text-center">
          <h2 className="text-2xl font-medium mb-4 text-black">Your cart is empty</h2>
          <p className="text-black/70 mb-6">Add some products to your cart before checking out</p>
          <Link
            href="/shop"
            className="inline-block bg-black text-white px-6 py-2 rounded hover:bg-white transition-colors duration-300"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  // Calculate shipping cost based on selected governorate
  const selectedGovernorate = cities.find(city => city.cityName === formData.city);
  
  // Use hardcoded shipping costs from selected governorate
  let shippingCost = 0;
  let codFee = 0;
  
  if (selectedGovernorate) {
    // Use the hardcoded shipping cost and COD fee for the selected governorate
    shippingCost = selectedGovernorate.shippingCost;
    codFee = selectedGovernorate.codFee;
    console.log(`📦 Using governorate rates - ${selectedGovernorate.governorate}: Shipping ${shippingCost} LE, COD: ${codFee} LE`);
  }
  
  // Calculate subtotal using refreshed prices when available
  const refreshedSubtotal = state.items.reduce((sum, item) => {
    const currentPrice = refreshedPrices[item.id] || item.price;
    return sum + (currentPrice * item.quantity);
  }, 0);
  
  // Apply COD fee only for cash on delivery payment method
  const finalCodFee = formData.paymentMethod === 'cashOnDelivery' ? codFee : 0;
  const discountAmount = appliedPromo ? appliedPromo.discount : 0;
  const subtotalAfterDiscount = Math.max(0, refreshedSubtotal - discountAmount);
  const totalWithShipping = subtotalAfterDiscount + shippingCost + finalCodFee;

  // Apply promo code
  const applyPromoCode = async () => {
    if (!formData.promoCode.trim()) {
      setPromoError('Please enter a promo code');
      return;
    }

    // Start loading
    setApplyingPromo(true);
    setPromoError(null);

    try {
      const response = await fetch('/api/promo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: formData.promoCode,
          orderTotal: state.total
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setAppliedPromo(data.promo);
        setPromoError(null);
        console.log('✅ Promo code applied:', data.promo);
      } else {
        setPromoError(data.error || 'Invalid promo code');
        setAppliedPromo(null);
      }
    } catch (error) {
      console.error('❌ Promo code validation error:', error);
      setPromoError('Failed to validate promo code');
      setAppliedPromo(null);
    } finally {
      // Stop loading
      setApplyingPromo(false);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Validate customer information
    if (!formData.firstName?.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName?.trim()) newErrors.lastName = 'Last name is required';
    if (!formData.email?.trim()) newErrors.email = 'Email is required';
    if (!formData.phone?.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.address?.trim()) newErrors.address = 'Address is required';
    if (!formData.city) newErrors.city = 'Please select a governorate';

    // Validate payment method
    if (!formData.paymentMethod) {
      newErrors.paymentMethod = 'Please select a payment method';
    } else if (formData.paymentMethod === 'instaPay' && !formData.transactionScreenshot) {
      newErrors.transactionScreenshot = 'Transaction screenshot is required for InstaPay';
    }

    // Validate cart has items
    if (!state.items || state.items.length === 0) {
      setOrderError('Your cart is empty');
      return false;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      // Handle Paymob Credit Card Payment
      if (formData.paymentMethod === 'paymob') {
        console.log('💳 Processing Paymob payment...');
        
        // Create a temporary order first to get orderId
        // IMPORTANT: For Paymob, don't deduct stock yet - wait for payment confirmation
        const tempOrderData = {
          customer: {
            name: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
            firstName: formData.firstName.trim(),
            lastName: formData.lastName.trim(),
            email: formData.email.trim(),
            phone: formData.phone.trim(),
            address: formData.address.trim(),
            apartment: formData.apartment.trim(),
            city: formData.city,
            governorate: selectedGovernorate?.governorate || ''
          },
          products: state.items.map((item: any) => ({
            productId: item.id,
            name: item.name,
            price: refreshedPrices[item.id] || item.price,
            quantity: item.quantity,
            size: item.variant?.name || undefined,
            color: item.variant?.color || undefined,
            image: item.image
          })),
          paymentMethod: 'paymob',
          totalAmount: totalWithShipping,
          subtotal: refreshedSubtotal,
          shippingCost: shippingCost,
          codFee: 0, // No COD fee for online payment
          promoCode: appliedPromo ? appliedPromo.code : '',
          discountAmount: discountAmount,
          notes: formData.notes.trim() + '\n[Paymob Payment - Stock will be deducted upon payment confirmation]',
          status: 'pending_payment',
          paymentStatus: 'pending',
          skipStockDeduction: true, // Don't deduct stock until payment confirmed
          orderDate: new Date().toISOString()
        };

        // Create order in database
        const orderResponse = await fetch('/api/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(tempOrderData),
        });

        const orderData = await orderResponse.json();

        if (!orderResponse.ok || !orderData.success) {
          setOrderError(orderData.error || 'Failed to create order');
          setIsSubmitting(false);
          return;
        }

        console.log('✅ Order created:', orderData.order.orderId);

        // Prepare items array for Paymob (must include shipping and fees!)
        const paymobItems = [
          // Product items
          ...state.items.map((item: any) => ({
            name: item.name,
            price: refreshedPrices[item.id] || item.price,
            quantity: item.quantity,
          })),
          // Add shipping as a separate item (required by Paymob)
          {
            name: 'Shipping Fee',
            price: shippingCost,
            quantity: 1,
          }
        ];

        // Add COD fee as item if applicable (Paymob doesn't charge COD for online payment)
        // Note: COD fee should be 0 for online payments
        
        // Create Paymob payment intention
        const paymobResponse = await fetch('/api/paymob/create-intention', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            orderId: orderData.order.orderId,
            amount: totalWithShipping,
            customer: {
              firstName: formData.firstName.trim(),
              lastName: formData.lastName.trim(),
              email: formData.email.trim(),
              phone: formData.phone.trim(),
              address: formData.address.trim(),
              apartment: formData.apartment.trim(),
              city: formData.city,
              governorate: selectedGovernorate?.governorate || ''
            },
            items: paymobItems,
          }),
        });

        const paymobData = await paymobResponse.json();

        if (!paymobResponse.ok || !paymobData.success) {
          setOrderError(paymobData.error || 'Failed to initialize payment');
          setIsSubmitting(false);
          return;
        }

        console.log('✅ Paymob intention created:', paymobData.data.intentionId);
        console.log('🔗 Redirecting to checkout:', paymobData.data.checkoutUrl);

        // Clear cart before redirecting
        clearCart();

        // Redirect to Paymob checkout page
        window.location.href = paymobData.data.checkoutUrl;
        return;
      }

      // Handle screenshot upload if InstaPay is selected
      let screenshotUrl = null;
      if (formData.paymentMethod === 'instaPay' && formData.transactionScreenshot) {
        try {
          const formDataForImage = new FormData();
          formDataForImage.append('file', formData.transactionScreenshot);
          formDataForImage.append('upload_preset', 'kleankuts_upload');
          formDataForImage.append('folder', 'transaction_screenshots');

          const response = await fetch('https://api.cloudinary.com/v1_1/dvcs7czio/image/upload', {
            method: 'POST',
            body: formDataForImage
          });

          if (response.ok) {
            const data = await response.json();
            screenshotUrl = data.secure_url;
          }
        } catch (uploadError) {
          console.error('Error uploading screenshot:', uploadError);
          setOrderError('Failed to upload transaction screenshot');
          setIsSubmitting(false);
          return;
        }
      }

      // Prepare order data for other payment methods
      const orderData = {
        customer: {
          name: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          address: formData.address.trim(),
          apartment: formData.apartment.trim(),
          city: formData.city,
          governorate: selectedGovernorate?.governorate || ''
        },
        products: state.items.map((item: any) => ({
          productId: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          size: item.variant?.name || undefined, // Variant name as size for compatibility
          color: item.variant?.color || undefined, // Extract color from variant
          image: item.image
        })),
        paymentMethod: formData.paymentMethod,
        transactionScreenshot: screenshotUrl,
        totalAmount: totalWithShipping,
        subtotal: state.total,
        shippingCost: shippingCost,
        codFee: finalCodFee,
        promoCode: appliedPromo ? appliedPromo.code : '',
        discountAmount: discountAmount,
        notes: formData.notes.trim(),
        status: 'pending',
        orderDate: new Date().toISOString()
      };

      // Submit order to your API
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Store order details for thank you page
        sessionStorage.setItem('lastOrder', JSON.stringify({
          orderId: data.order.orderId,
          paymentMethod: formData.paymentMethod,
          totalAmount: totalWithShipping,
          customer: data.order.customer
        }));

        clearCart();
        // Use window.location for reliable redirect
        window.location.href = `/thankyou?orderId=${data.order.orderId}`;
      } else {
        setOrderError(data.error || 'Something went wrong with your order');
      }
    } catch (error: any) {
      console.error('Order submission error:', error);
      setOrderError('An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (errors[name as keyof FormData]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name as keyof FormData];
        return newErrors;
      });
    }

    if (orderError) {
      setOrderError(null);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];

      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        setErrors(prev => ({
          ...prev,
          transactionScreenshot: 'File size must be less than 5MB'
        }));
        return;
      }

      if (!file.type.startsWith('image/')) {
        setErrors(prev => ({
          ...prev,
          transactionScreenshot: 'Only image files are allowed'
        }));
        return;
      }

      setFormData(prev => ({ ...prev, transactionScreenshot: file }));

      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenShotPreview(reader.result as string);
      };
      reader.readAsDataURL(file);

      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.transactionScreenshot;
        return newErrors;
      });
    }
  };

  return (
    <>
      <Nav />
      <div className="min-h-screen bg-white pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 text-black">
          <Link href="/cart" className="inline-flex items-center gap-2 text-black hover:text-gray-300 mb-8 transition-colors duration-300">
            <span>←</span>
            <span>Back to cart</span>
          </Link>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-light mb-8 sm:mb-12">CHECKOUT</h1>

          {orderError && (
            <div className="mb-8 p-4 bg-red-900 border border-red-600 text-red-300 rounded">
              <h3 className="font-medium mb-2 text-black">Order Submission Failed</h3>
              <p className="text-red-300">{orderError}</p>
            </div>
          )}

          <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
            {/* Checkout Form */}
            <div className="flex-1">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8">
                  <div>
                    <label className="block text-sm font-medium mb-1 ">
                      First Name *
                    </label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className={`w-full p-3 sm:p-4 bg-transparent border border-black text-black focus:outline-none focus:border-gray-400 transition-colors duration-300 text-base ${errors.firstName ? 'border-red-500' : ''}`}
                    />
                    {errors.firstName && (
                      <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className={`w-full p-3 sm:p-4 bg-transparent border border-black text-black focus:outline-none focus:border-gray-400 transition-colors duration-300 text-base ${errors.lastName ? 'border-red-500' : ''}`}
                    />
                    {errors.lastName && (
                      <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className={`w-full p-3 sm:p-4 bg-transparent border border-black text-black focus:outline-none focus:border-gray-400 transition-colors duration-300 text-base ${errors.phone ? 'border-red-500' : ''}`}
                  />
                  {errors.phone && (
                    <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={`w-full p-3 sm:p-4 bg-transparent border border-black text-black focus:outline-none focus:border-gray-400 transition-colors duration-300 text-base ${errors.email ? 'border-red-500' : ''}`}
                  />
                  {errors.email && (
                    <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                  )}
                </div>

                {/* Payment Method Selection */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Payment Method *
                  </label>
                  <div className="space-y-3">
                    {/* Cash on Delivery - Admin Controlled */}
                    {paymentSettings.codEnabled && (
                      <div className="flex items-center p-3 sm:p-4 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors duration-300" onClick={() => setFormData(prev => ({ ...prev, paymentMethod: 'cashOnDelivery' }))}>
                        <div className="relative mr-3">
                          <input
                            type="radio"
                            id="cashOnDelivery"
                            name="paymentMethod"
                            value="cashOnDelivery"
                            checked={formData.paymentMethod === 'cashOnDelivery'}
                            onChange={handleInputChange}
                            className="sr-only"
                          />
                          <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 border-black flex items-center justify-center ${
                            formData.paymentMethod === 'cashOnDelivery' ? 'bg-black' : 'bg-transparent'
                          }`}>
                            {formData.paymentMethod === 'cashOnDelivery' && (
                              <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-white"></div>
                            )}
                          </div>
                        </div>
                        <label htmlFor="cashOnDelivery" className="text-base cursor-pointer flex-1"> Cash on Delivery</label>
                      </div>
                    )}

                    <div className="flex items-center p-3 sm:p-4 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors duration-300" onClick={() => setFormData(prev => ({ ...prev, paymentMethod: 'instaPay' }))}>
                      <div className="relative mr-3">
                        <input
                          type="radio"
                          id="instaPay"
                          name="paymentMethod"
                          value="instaPay"
                          checked={formData.paymentMethod === 'instaPay'}
                          onChange={handleInputChange}
                          className="sr-only"
                        />
                        <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 border-black flex items-center justify-center ${
                          formData.paymentMethod === 'instaPay' ? 'bg-black' : 'bg-transparent'
                        }`}>
                          {formData.paymentMethod === 'instaPay' && (
                            <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-white"></div>
                          )}
                        </div>
                      </div>
                      <label htmlFor="instaPay" className="text-base cursor-pointer flex-1"> Pay with InstaPay</label>
                    </div>

                    {/* Paymob Credit Card Payment */}
                    <div className="flex items-center p-3 sm:p-4 border border-green-400 rounded-lg cursor-pointer hover:bg-green-50 transition-colors duration-300 bg-green-50/50" onClick={() => setFormData(prev => ({ ...prev, paymentMethod: 'paymob' }))}>
                      <div className="relative mr-3">
                        <input
                          type="radio"
                          id="paymob"
                          name="paymentMethod"
                          value="paymob"
                          checked={formData.paymentMethod === 'paymob'}
                          onChange={handleInputChange}
                          className="sr-only"
                        />
                        <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 border-black flex items-center justify-center ${
                          formData.paymentMethod === 'paymob' ? 'bg-black' : 'bg-transparent'
                        }`}>
                          {formData.paymentMethod === 'paymob' && (
                            <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-white"></div>
                          )}
                        </div>
                      </div>
                      <label htmlFor="paymob" className="text-base cursor-pointer flex-1 flex items-center gap-2">
                        💳 Pay with Credit Card (Paymob)
                        <span className="text-xs bg-green-600 text-white px-2 py-0.5 rounded-full">NEW</span>
                      </label>
                    </div>

                  </div>
                </div>


                {/* Paymob Credit Card Information */}
                {formData.paymentMethod === 'paymob' && (
                  <div className="p-4 sm:p-6 border border-green-400 rounded-lg bg-green-50">
                    <div className="mb-4">
                      <h3 className="font-medium mb-3 text-base flex items-center gap-2">
                         Credit Card Payment via Paymob
                        <span className="text-xs bg-green-600 text-white px-2 py-0.5 rounded-full">Secure</span>
                      </h3>
                      <div className="space-y-2 text-sm text-gray-700">
                        <p className="flex items-start gap-2">
                          <span className="text-green-600">✓</span>
                          <span>You will be redirected to Paymob&apos;s secure payment page</span>
                        </p>
                        <p className="flex items-start gap-2">
                          <span className="text-green-600">✓</span>
                          <span>All major credit and debit cards accepted</span>
                        </p>
                        <p className="flex items-start gap-2">
                          <span className="text-green-600">✓</span>
                          <span>Payment is processed securely with 3D Secure authentication</span>
                        </p>
                        <p className="flex items-start gap-2">
                          <span className="text-green-600">✓</span>
                          <span>You will receive order confirmation via email</span>
                        </p>
                      </div>
                    </div>
                    <div className="bg-white border border-green-200 p-3 rounded-lg">
                      <p className="text-xs text-gray-600">
                        <strong>Note:</strong> After clicking &quot;Place Order&quot;, you will be redirected to Paymob to complete your payment. 
                        Your order will only be confirmed after successful payment.
                      </p>
                    </div>
                  </div>
                )}

                {/* InstaPay Instructions and Screenshot Upload */}
                {formData.paymentMethod === 'instaPay' && (
                  <div className="p-4 sm:p-6 border border-gray-300 rounded-lg bg-gray-50">
                    <div className="mb-4">
                      <h3 className="font-medium mb-3 text-base"> InstaPay Payment Instructions</h3>
                      <p className="text-sm mb-2">Click the link to send money to:</p>
                      <p className="font-medium mb-3">jana</p>
                      <p className="text-sm mb-2">Powered by InstaPay:</p>
                      <a
                        href="https://ipn.eg/S/jana.jayash/instapay/8kB0I3"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors duration-300 text-center w-full sm:w-auto text-sm font-medium"
                      >
                         Pay with InstaPay
                      </a>
                    </div>

                    <div className="mb-2">
                      <label className="block text-sm font-medium mb-2">
                         Upload Transaction Screenshot *
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="block w-full text-base text-black file:mr-4 file:py-3 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-white file:text-black hover:file:bg-gray-200 cursor-pointer"
                      />
                      <p className="text-xs text-gray-600 mt-1">Maximum file size: 5MB. Accepted formats: JPG, PNG</p>
                      {errors.transactionScreenshot && (
                        <p className="text-red-500 text-sm mt-1">{errors.transactionScreenshot}</p>
                      )}
                    </div>

                    {/* Preview of the screenshot */}
                    {screenShotPreview && (
                      <div className="mt-4">
                        <p className="text-sm font-medium mb-2"> Preview:</p>
                        <div className="relative w-32 h-32 sm:w-40 sm:h-40 border border-gray-300 rounded-lg overflow-hidden mx-auto sm:mx-0">
                          <Image
                            src={screenShotPreview}
                            alt="Transaction screenshot"
                            fill
                            className="object-contain"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}


                <div>
                  <label className="block text-sm font-medium mb-1">
                    Address *
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className={`w-full p-3 sm:p-4 bg-transparent border border-black text-black focus:outline-none focus:border-gray-400 transition-colors duration-300 text-base ${errors.address ? 'border-red-500' : ''}`}
                  />
                  {errors.address && (
                    <p className="text-red-500 text-sm mt-1">{errors.address}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Apartment
                  </label>
                  <input
                    type="text"
                    name="apartment"
                    value={formData.apartment}
                    onChange={handleInputChange}
                    className={`w-full p-3 sm:p-4 bg-transparent border border-black text-black focus:outline-none focus:border-gray-400 transition-colors duration-300 text-base ${errors.apartment ? 'border-red-500' : ''}`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Governorate *
                  </label>
                  <select
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className={`w-full p-3 sm:p-4 bg-transparent border border-black text-black focus:outline-none focus:border-gray-400 transition-colors duration-300 text-base ${errors.city ? 'border-red-500' : ''}`}
                  >
                    <option value="" className="bg-white text-black">
                      {loadingCities ? 'Loading governorates...' : 'Select a governorate'}
                    </option>
                    {cities
                      .filter(city => city.isActive)
                      .map((city) => (
                        <option key={city._id} value={city.cityName} className="bg-white text-black">
                          {city.governorate} (L.E {city.shippingCost})
                        </option>
                      ))}
                  </select>
                  {errors.city && (
                    <p className="text-red-500 text-sm mt-1">{errors.city}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Promo Code (Optional)
                  </label>
                  <input
                    type="text"
                    name="promoCode"
                    value={formData.promoCode}
                    onChange={handleInputChange}
                    placeholder="Enter promo code"
                    className={`w-full p-3 sm:p-4 bg-transparent border border-black text-black focus:outline-none focus:border-gray-400 transition-colors duration-300 text-base ${errors.promoCode ? 'border-red-500' : ''}`}
                  />
                  {errors.promoCode && (
                    <p className="text-red-500 text-sm mt-1">{errors.promoCode}</p>
                  )}
                  <button
                    type="button"
                    onClick={applyPromoCode}
                    disabled={!formData.promoCode.trim() || applyingPromo}
                    className="mt-3 w-full sm:w-auto px-6 py-3 bg-black hover:bg-white text-white hover:text-black border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-300 text-base font-medium rounded-lg flex items-center justify-center gap-2"
                  >
                    {applyingPromo && (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    )}
                    {applyingPromo ? 'Applying...' : ' Apply Code'}
                  </button>
                  {promoError && (
                    <p className="text-red-400 text-sm mt-1">{promoError}</p>
                  )}
                  {appliedPromo && (
                    <p className="text-green-400 text-sm mt-1">
                      ✅ Applied: {appliedPromo.discountType === 'percentage'
                        ? `${appliedPromo.discountValue}% off`
                        : `L.E ${appliedPromo.discountValue} off`}
                      {appliedPromo.description && ` - ${appliedPromo.description}`}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Notes
                  </label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows={3}
                    className={`w-full p-3 sm:p-4 bg-transparent border border-black text-black focus:outline-none focus:border-gray-400 transition-colors duration-300 text-base resize-none ${errors.notes ? 'border-red-500' : ''}`}
                  />
                </div>

                {/* Pay With Section - Future Payment Gateway Integration */}
                <div className="border-t border-gray-300 pt-6">
                  <h3 className="text-sm font-medium text-black mb-4">Pay with:</h3>
                  <div className="grid grid-cols-1 gap-3">
                    
                    {/* Current Payment Methods */}
                    {formData.paymentMethod === 'cashOnDelivery' && (
                      <div className="flex items-center justify-center p-4 border border-gray-300 rounded-lg bg-gray-50">
                        <span className="text-sm font-medium text-black"> Cash on Delivery / InstaPay</span>
                      </div>
                    )}
                    
                    {formData.paymentMethod === 'instaPay' && (
                      <div className="flex items-center justify-center p-4 border border-gray-300 rounded-lg bg-gray-50">
                        <span className="text-sm font-medium text-black"> InstaPay</span>
                      </div>
                    )}
                    
                    {formData.paymentMethod === 'paymob' && (
                      <div className="flex items-center justify-center p-4 border border-green-400 rounded-lg bg-green-50">
                        <span className="text-sm font-medium text-black"> 💳 Credit Card (Paymob) - Secure Payment</span>
                      </div>
                    )}

                    {/* Future Payment Methods - Placeholder */}
                    <div className="grid grid-cols-2 gap-3 mt-2">
                      {/* Stripe Integration - Coming Soon */}
                      <div className="flex items-center justify-center p-3 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 opacity-50">
                        <div className="text-center">
                          <div className="text-lg mb-1"></div>
                          <span className="text-xs text-gray-500">Stripe</span>
                          <div className="text-xs text-gray-400">Coming Soon</div>
                        </div>
                      </div>
                      
                      {/* PayPal Integration - Coming Soon */}
                      <div className="flex items-center justify-center p-3 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 opacity-50">
                        <div className="text-center">
                          <div className="text-lg mb-1"></div>
                          <span className="text-xs text-gray-500">PayPal</span>
                          <div className="text-xs text-gray-400">Coming Soon</div>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-gray-500 mt-2 text-center">
                      More payment options will be available soon
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full p-4 sm:p-5 bg-black text-white hover:bg-white hover:text-black border border-gray-300 focus:outline-none transition-colors duration-300 font-medium text-lg rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? ' Processing...' : ' Place Order'}
                </button>
              </form>
            </div>

            {/* Order Summary */}
            <div className="w-full lg:w-1/3 bg-white border border-gray-300 p-4 sm:p-6 rounded-lg h-fit">
              <h2 className="text-lg sm:text-xl font-medium mb-4 text-black"> Order Summary</h2>

              <div className="space-y-3 sm:space-y-4 mb-6">
                {state.items.map((item: any) => (
                  <div key={`${item.id}-${item.variant?.size}-${item.variant?.color}`} className="flex items-center gap-3 sm:gap-4 p-3 bg-gray-50 rounded-lg">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 relative bg-gray-300 overflow-hidden rounded-md flex-shrink-0">
                      {item.image && (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          sizes="64px"
                          style={{ objectFit: 'cover' }}
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-black text-sm sm:text-base truncate">{item.name}</h3>
                      <p className="text-xs sm:text-sm text-gray-500">
                        {item.variant?.size}{item.variant?.color ? `, ${item.variant?.color}` : ''} × {item.quantity}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-black font-medium text-sm sm:text-base">L.E {((refreshedPrices[item.id] || item.price) * item.quantity).toFixed(0)}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-300 pt-4 space-y-3 bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between text-sm sm:text-base">
                  <span className="text-black">Subtotal</span>
                  <span className="text-black font-medium">L.E {refreshedSubtotal.toFixed(0)}</span>
                </div>
                {appliedPromo && (
                  <div className="flex justify-between text-green-600 text-sm sm:text-base">
                    <span> Discount ({appliedPromo.code})</span>
                    <span className="font-medium">- L.E {discountAmount.toFixed(0)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm sm:text-base">
                  <span className="text-black"> Shipping</span>
                  <span className="text-black font-medium">
                    {selectedGovernorate ? `L.E ${shippingCost}` : 'Select a governorate'}
                  </span>
                </div>
                {formData.paymentMethod === 'cashOnDelivery' && finalCodFee > 0 && (
                  <div className="flex justify-between text-sm sm:text-base">
                    <span className="text-black"> Cash on Delivery Fee</span>
                    <span className="text-black font-medium">L.E {finalCodFee}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-lg sm:text-xl pt-3 border-t border-gray-300">
                  <span className="text-black"> Total</span>
                  <span className="text-black">L.E {totalWithShipping.toFixed(0)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
