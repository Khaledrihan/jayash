"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Product } from '../../../models/product';
import Nav from '../../sections/Nav';
import { useCart } from '../../../Contexts/CartContext';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Plus, Share2, Facebook, Twitter, Instagram } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Footer from '@/app/sections/Footer';

const ProductDetail = () => {
  const params = useParams();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedVariant, setSelectedVariant] = useState<{
    name: string;
    stock: number;
    price?: number;
    images?: string[];
    videos?: string[];
    colorHex?: string;
  } | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [showMoreInfo, setShowMoreInfo] = useState<boolean>(false);
  const [showShareMenu, setShowShareMenu] = useState<boolean>(false);
  const [currentImageIndex, setCurrentImageIndex] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  const [refreshedProduct, setRefreshedProduct] = useState<Product | null>(null);
  const [showCartNotification, setShowCartNotification] = useState<boolean>(false);
  const [cartNotificationKey, setCartNotificationKey] = useState<number>(0);
  const [isAddingToCart, setIsAddingToCart] = useState<boolean>(false);
  const [showSizeGuide, setShowSizeGuide] = useState<boolean>(false);

  // Cart functionality
  const { addItem, state } = useCart();

  // Fetch product details and all products
  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log('🔍 Fetching product details for ID:', params.id);
        
        // Fetch current product with cache-busting to get latest prices
        const productResponse = await fetch(`/api/products/${params.id}?t=${Date.now()}`);
        
        if (productResponse.ok) {
          const productData = await productResponse.json();
          console.log('✅ Product data received:', productData);
          console.log('✅ Product object:', productData.product);
          console.log('🔍 Product detailed fields:', {
            specifications: productData.product.specifications,
            detailedDescription: productData.product.detailedDescription,
            shippingInfo: productData.product.shippingInfo,
            faqs: productData.product.faqs
          });
          setProduct(productData.product);
          setRefreshedProduct(productData.product); // Store refreshed data
          console.log('🔄 Product prices refreshed:', { 
            price: productData.product.price, 
            originalPrice: productData.product.originalPrice,
            discount: productData.product.discount 
          });
          
          // Set first variant as default
          if (productData.product.variants && productData.product.variants.length > 0) {
            setSelectedVariant(productData.product.variants[0]);
            setSelectedImageIndex(0); // Reset image index for default variant
            setCurrentImageIndex(0);
          }
        } else {
          console.error('❌ Failed to fetch product, status:', productResponse.status);
          router.push('/');
        }

        // Fetch all products (regular + featured) for the equipment section
        console.log('🛍️ Fetching all products for equipment section...');
        const allProductsResponse = await fetch('/api/products');
        const featuredProductsResponse = await fetch('/api/products?featured=true');

        if (allProductsResponse.ok) {
          const allProductsData = await allProductsResponse.json();
          const featuredProductsData = featuredProductsResponse.ok ? await featuredProductsResponse.json() : { products: [] };

          console.log('📦 Regular products fetched:', allProductsData.products?.length || 0);
          console.log('⭐ Featured products fetched:', featuredProductsData.products?.length || 0);

          // Combine regular and featured products, removing duplicates
          const regularProducts = allProductsData.products || [];
          const featuredProducts = featuredProductsData.products || [];

          // Create a map to avoid duplicates
          const productMap = new Map();

          // Add regular products
          regularProducts.forEach((product: Product) => {
            productMap.set(product._id, product);
          });

          // Add featured products (will override if duplicate)
          featuredProducts.forEach((product: Product) => {
            productMap.set(product._id, product);
          });

          // Convert back to array
          const combinedProducts = Array.from(productMap.values());
          console.log('🔄 Combined products total:', combinedProducts.length);
          setAllProducts(combinedProducts);
        }
      } catch (error) {
        console.error('❌ Error fetching data:', error);
        router.push('/');
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchData();
    }
  }, [params.id, router]);

  // Handle keyboard events for Size Guide modal
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && showSizeGuide) {
        setShowSizeGuide(false);
      }
    };

    if (showSizeGuide) {
      document.addEventListener('keydown', handleKeyDown);
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [showSizeGuide]);



  // Debug logging
  console.log('🔍 Component state - loading:', loading, 'product:', product);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#111111] text-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-medium mb-4">Product not found</h2>
          <button
            onClick={() => router.push('/')}
            className="bg-white text-black px-6 py-3 font-medium hover:bg-gray-100 transition-colors duration-300"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  // Helper function to detect if a URL is a video
  const isVideoUrl = (url: string) => {
    return url.includes('.mp4') || 
           url.includes('.mov') || 
           url.includes('.avi') || 
           url.includes('.webm') || 
           url.includes('video/upload');
  };


  // Format price to match The Row style
  const formatPrice = (price: number) => {
    return `${price.toLocaleString("en-US")} L.E`;
  };

  // Get all media for display based on selected variant
  const getDisplayMedia = () => {
    let media: string[] = [];
    
    // If a variant is selected and has its own images, use variant images
    if (selectedVariant && selectedVariant.images && selectedVariant.images.length > 0) {
      media = [...selectedVariant.images];
      // Add variant videos if available
      if (selectedVariant.videos && selectedVariant.videos.length > 0) {
        media = [...media, ...selectedVariant.videos];
      }
    } else {
      // Otherwise use main product media
      media = [product.mainImage, ...(product.images || [])].filter(Boolean);
      // Add main product videos
    if (product.videos && product.videos.length > 0) {
      media = [...media, ...product.videos];
      }
    }
    
    return media;
  };
  
  const allMedia = product ? getDisplayMedia() : [];

  // Handle add to cart
  const handleAddToCart = async () => {
    if (!product || isAddingToCart) return;

    // 🔍 CHECK STOCK BEFORE ADDING TO CART
    const availableStock = selectedVariant ? selectedVariant.stock : product.stock;
    
    if (availableStock <= 0) {
      alert(`Sorry, "${product.name}" is currently out of stock.`);
      return;
    }

    // Check if user already has this item in cart
    const existingCartItem = state.items.find((item: any) => 
      item.id === product._id && 
      (selectedVariant ? item.variant?.name === selectedVariant.name : !item.variant)
    );
    
    const currentCartQuantity = existingCartItem ? existingCartItem.quantity : 0;
    
    if (currentCartQuantity >= availableStock) {
      alert(`Sorry, you already have the maximum available quantity (${availableStock}) of "${product.name}" in your cart.`);
      return;
    }

    try {
      setIsAddingToCart(true);

      // Add a small delay for better UX animation
      await new Promise(resolve => setTimeout(resolve, 600));

      addItem({
        id: product._id!,
        name: product.name,
        image: product.mainImage,
        price: selectedVariant?.price || product.price,
        variant: selectedVariant ? {
          name: selectedVariant.name,
          color: selectedVariant.name
        } : undefined
      }, 1);

      // Show cart notification
      setCartNotificationKey((prev: number) => prev + 1);
      setShowCartNotification(true);

      // Hide notification after 3 seconds
      setTimeout(() => {
        setShowCartNotification(false);
      }, 3000);

      console.log('✅ Added to cart:', product.name);
    } catch (error) {
      console.error('❌ Error adding to cart:', error);
    } finally {
      setIsAddingToCart(false);
    }
  };

  return (
    <>
      <div className="min-h-screen">
      <Nav />
      
        <div className="pt-20">
          <div className="container mx-auto px-4 py-8 max-w-7xl">
            
            {/* Breadcrumb */}
            <nav className="text-sm text-[#292827] mb-4 lg:mb-8">
              <span>Shop</span> <span className="mx-2">•</span>
              <span>Products</span> <span className="mx-2">•</span>
              <span>{product?.name}</span>
            </nav>

            {/* Main Product Section - The Row Style */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-16 mb-8 lg:mb-16">
              
              {/* Product Images - The Row Layout */}
              <div className="flex gap-4">
                {/* Left Thumbnails - Desktop Only */}
                {allMedia.length > 1 && (
                  <div className="hidden lg:flex flex-col gap-2 w-16">
                    {allMedia.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => {
                          setSelectedImageIndex(index);
                        }}
                        className={`aspect-square overflow-hidden border transition-colors ${
                          selectedImageIndex === index ? 'border-[#292827] border-2' : 'border-gray-200 hover:border-gray-400'
                        }`}
                      >
                        <img
                          src={image}
                          alt={`View ${index + 1}`}
                          className="w-full h-full object-contain"
                        />
                    </button>
                  ))}
                </div>
              )}
              
                {/* Main Image Container */}
                <div className="flex-1">
                  {/* Desktop - Single main image aligned with product info */}
                  <div className="hidden lg:block">
                    <div className="overflow-hidden">
                      <img
                        src={allMedia[selectedImageIndex] || product?.mainImage}
                        alt={product?.name}
                        className="w-full h-auto object-contain"
                      />
                    </div>
                  </div>
                
                  {/* Mobile - Single image with swipe */}
                <div className="lg:hidden">
                  <div className="overflow-hidden relative">
                    <div
                      className="w-full flex transition-transform duration-300 ease-out"
                      style={{ transform: `translateX(-${selectedImageIndex * 100}%)` }}
                      onTouchStart={(e) => {
                        const startX = e.touches[0].clientX;
                        const handleTouchEnd = (endEvent: TouchEvent) => {
                          const endX = endEvent.changedTouches[0].clientX;
                          const diff = startX - endX;

                          if (Math.abs(diff) > 50) { // Minimum swipe distance
                            if (diff > 0 && selectedImageIndex < allMedia.length - 1) {
                              // Swipe left - next image
                              setSelectedImageIndex(selectedImageIndex + 1);
                            } else if (diff < 0 && selectedImageIndex > 0) {
                              // Swipe right - previous image
                              setSelectedImageIndex(selectedImageIndex - 1);
                            }
                          }

                          document.removeEventListener('touchend', handleTouchEnd);
                        };

                        document.addEventListener('touchend', handleTouchEnd);
                      }}
                    >
                      {allMedia.map((image, index) => (
                        <img
                          key={index}
                          src={image}
                          alt={`${product?.name} ${index + 1}`}
                          className="w-full h-auto object-contain flex-shrink-0"
                        />
                      ))}
                    </div>
                      
                      {/* Mobile Navigation Dots */}
                      {allMedia.length > 1 && (
                        <div className="absolute bottom-3 left-1/2 transform -translate-x-1/2 flex space-x-2">
                          {allMedia.map((_, index) => (
                            <button
                              key={index}
                              onClick={() => setSelectedImageIndex(index)}
                              className={`w-2 h-2 rounded-full transition-colors ${
                                selectedImageIndex === index ? 'bg-[#292827]' : 'bg-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                      
                      {/* Mobile Swipe Arrows */}
                      {allMedia.length > 1 && (
                        <>
                          <button
                            onClick={() => setSelectedImageIndex(selectedImageIndex > 0 ? selectedImageIndex - 1 : allMedia.length - 1)}
                            className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white/90 p-2 rounded-full shadow-md"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                          </button>
                          <button
                            onClick={() => setSelectedImageIndex(selectedImageIndex < allMedia.length - 1 ? selectedImageIndex + 1 : 0)}
                            className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white/90 p-2 rounded-full shadow-md"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Product Details */}
              <div className="space-y-4 lg:space-y-8 mt-4 lg:mt-0">
                <div>
                  <h1 className="text-xl lg:text-2xl font-light text-[#292827] mb-2 lg:mb-3">
                    {product?.name}
                  </h1>
                  <p className="text-base lg:text-lg text-[#292827] mb-4 lg:mb-6">
                    {formatPrice(product?.price || 0)}
                  </p>
                </div>

                      {/* Color Selection - The Row Style */}
                      {product?.variants && product.variants.length > 0 && (
                <div>
                          <p className="text-sm text-[#292827] mb-2">
                            Color: {selectedVariant?.name || product.variants[0]?.name || 'Color 1'}
                          </p>
                          <div className="flex gap-3">
                    {product.variants.map((variant, index) => (
                      <button
                        key={index}
                        onClick={() => { 
                          setSelectedVariant(variant); 
                                  setSelectedImageIndex(0); // Reset to first image when color changes
                                }}
                                className={`w-6 h-6 border transition-colors ${
                                  selectedVariant === variant || (!selectedVariant && index === 0)
                                    ? 'border-[#292827] border-2' 
                                    : 'border-gray-300 hover:border-[#292827]'
                                }`}
                                style={{ 
                                  backgroundColor: variant.colorHex || '#000000' // Use admin's chosen color or default to black
                                }}
                                title={`Color ${index + 1}`}
                              />
                    ))}
                  </div>
                </div>
              )}

                {/* Size Selection */}
                <div className="space-y-3 mb-6 lg:mb-8">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-[#292827]">
                      Size: {selectedSize || 'Select Size'}
                    </p>
                    {/* Size Guide Link - Optional */}
                    {product?.sizeGuide && (
                      <button 
                        onClick={() => setShowSizeGuide(true)}
                        className="text-sm text-[#292827] underline hover:no-underline transition-colors duration-200 cursor-pointer"
                      >
                        Size Guide
                      </button>
                    )}
                  </div>
                  
                  {/* Size Selection Button */}
                  <div className="relative">
                    <Select value={selectedSize} onValueChange={setSelectedSize}>
                      <SelectTrigger className="w-full bg-white border border-[#292827] text-[#292827] h-12 justify-between">
                        <SelectValue placeholder="Select Size" />
                      </SelectTrigger>
                      <SelectContent className="z-50 bg-white border border-[#292827] shadow-lg">
                        {product?.sizes && product.sizes.trim() !== '' ? (
                          product.sizes.split(',').map((size, index) => (
                            <SelectItem 
                              key={index} 
                              value={size.trim()}
                              className="hover:bg-gray-100 cursor-pointer"
                            >
                              {size.trim()}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem 
                            value="one-size" 
                            className="hover:bg-gray-100 cursor-pointer"
                          >
                            One Size
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Add to Shopping Bag */}
                <motion.button 
                  onClick={handleAddToCart}
                  disabled={isAddingToCart || (selectedVariant ? selectedVariant.stock : product.stock) <= 0}
                  className={`w-full py-3 text-base font-normal rounded-md relative overflow-hidden disabled:opacity-70 ${
                    (selectedVariant ? selectedVariant.stock : product.stock) <= 0 
                      ? 'bg-gray-400 cursor-not-allowed text-white' 
                      : 'bg-[#292827] hover:bg-[#292827]/90 text-white'
                  }`}
                  whileHover={(selectedVariant ? selectedVariant.stock : product.stock) > 0 ? { 
                    scale: 1.02,
                    transition: { duration: 0.2 } 
                  } : {}}
                  whileTap={(selectedVariant ? selectedVariant.stock : product.stock) > 0 ? { 
                    scale: 0.98,
                    transition: { duration: 0.1 } 
                  } : {}}
                  animate={isAddingToCart ? { 
                    backgroundColor: ["#292827", "#10B981", "#292827"],
                    transition: { duration: 0.6, ease: "easeInOut" }
                  } : {}}
                >
                  <motion.div
                    className="flex items-center justify-center space-x-2"
                    animate={isAddingToCart ? { 
                      y: [0, -20, 0],
                      transition: { duration: 0.6, ease: "easeInOut" } 
                    } : {}}
                  >
                    {isAddingToCart ? (
                      <>
                        <motion.div 
                          className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        />
                        <span>Adding...</span>
                      </>
                    ) : (
                      <span>
                        {(selectedVariant ? selectedVariant.stock : product.stock) <= 0 
                          ? 'Out of Stock' 
                          : 'Add to Shopping Bag'
                        }
                      </span>
                    )}
                  </motion.div>
                </motion.button>
                
                {/* Stock Information */}
                <div className="text-sm text-gray-600 text-center">
                  {(selectedVariant ? selectedVariant.stock : product.stock) > 0 ? (
                    <span>
                      {(selectedVariant ? selectedVariant.stock : product.stock) <= 5 
                        ? `Only ${selectedVariant ? selectedVariant.stock : product.stock} left in stock` 
                        : `${selectedVariant ? selectedVariant.stock : product.stock} in stock`
                      }
                    </span>
                  ) : (
                    <span className="text-red-600">Currently out of stock</span>
                  )}
                </div>

                {/* Product Description */}
                <div className="space-y-6">
                  {/* Main Description */}
                  <p className="text-sm text-[#292827] leading-relaxed">
                    {product?.description}
                  </p>

                  {/* More Information - Expandable */}
                  <div className="space-y-4">
                  <button
                      onClick={() => setShowMoreInfo(!showMoreInfo)}
                      className="flex items-center text-sm text-[#292827] hover:underline"
                  >
                      <span>More information</span>
                      <Plus className={`ml-2 h-4 w-4 transition-transform ${showMoreInfo ? 'rotate-45' : ''}`} />
                  </button>
                    
                    {showMoreInfo && (
                      <div className="text-sm text-[#292827] space-y-6 pl-6">
                        {product?.detailedDescription && (
                          <div>
                            <h4 className="font-medium mb-2 text-[#292827]">Product Details</h4>
                            <p className="leading-relaxed text-gray-600">{product.detailedDescription}</p>
                          </div>
                        )}
                        {product?.shippingInfo && (
                          <div>
                            <h4 className="font-medium mb-2 text-[#292827]">Shipping Information</h4>
                            <p className="leading-relaxed text-gray-600">{product.shippingInfo}</p>
                          </div>
                        )}
                        {product?.faqs && product.faqs.length > 0 && (
                          <div>
                            <h4 className="font-medium mb-2 text-[#292827]">Frequently Asked Questions</h4>
                            <div className="space-y-3">
                              {product.faqs.map((faq, index) => (
                                <div key={index}>
                                  <p className="font-medium text-[#292827]">{faq.question}</p>
                                  <p className="leading-relaxed text-gray-600 mt-1">{faq.answer}</p>
                                </div>
                              ))}
                </div>
              </div>
                        )}
                      </div>
                    )}
                  </div>


                  {/* Share - Expandable */}
              <div className="space-y-4">
                <button
                      onClick={() => setShowShareMenu(!showShareMenu)}
                      className="flex items-center text-sm text-[#292827] hover:underline"
                >
                      <span>Share</span>
                      <Plus className={`ml-2 h-4 w-4 transition-transform ${showShareMenu ? 'rotate-45' : ''}`} />
                </button>
                
                    {showShareMenu && (
                      <div className="flex space-x-4 pl-6">
                        <button 
                          onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, '_blank')}
                          className="text-[#292827] hover:text-[#292827]/70 transition-colors"
                        >
                          <Facebook className="h-5 w-5" />
                        </button>
                        <button 
                          onClick={() => window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(product?.name || '')}`, '_blank')}
                          className="text-[#292827] hover:text-[#292827]/70 transition-colors"
                        >
                          <Twitter className="h-5 w-5" />
                        </button>
                        <button 
                          onClick={() => window.open(`https://www.instagram.com/`, '_blank')}
                          className="text-[#292827] hover:text-[#292827]/70 transition-colors"
                        >
                          <Instagram className="h-5 w-5" />
                        </button>
                        <button 
                          onClick={() => window.open(`https://pinterest.com/pin/create/button/?url=${encodeURIComponent(window.location.href)}&description=${encodeURIComponent(product?.name || '')}`, '_blank')}
                          className="text-[#292827] hover:text-[#292827]/70 transition-colors"
                        >
                          <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.174-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.402.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.357-.629-2.748-1.378 0 0-.599 2.282-.744 2.84-.282 1.084-1.064 2.456-1.549 3.235C9.584 23.815 10.77 24.001 12.017 24.001c6.624 0 11.99-5.367 11.99-11.987C24.007 5.367 18.641.001 12.017.001z"/>
                          </svg>
                        </button>
                <button
                          onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(product?.name + ' ' + window.location.href)}`, '_blank')}
                          className="text-[#292827] hover:text-[#292827]/70 transition-colors"
                >
                          <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
                          </svg>
                </button>
              </div>
                    )}
                  </div>
                </div>
              </div>
          </div>

            {/* Complete the Look Section - The Row Style */}
            {allProducts.length > 0 && (
              <section className="mb-16 py-12">
                <div className="max-w-7xl mx-auto px-4">
                  <h2 className="text-2xl font-light text-[#292827] mb-8 text-center">Complete the Look</h2>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
                    {allProducts.slice(0, 4).map((relatedProduct) => (
                      <div
                        key={relatedProduct._id}
                        className="cursor-pointer group"
                        onClick={() => router.push(`/product/${relatedProduct._id}`)}
                      >
                        <div className="overflow-hidden mb-3 lg:mb-4">
                          <img
                            src={relatedProduct.mainImage}
                            alt={relatedProduct.name}
                            className="w-full h-auto object-contain group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div className="space-y-1 lg:space-y-2">
                          <h3 className="text-xs lg:text-sm font-light text-[#292827] leading-tight line-clamp-2">
                            {relatedProduct.name}
                          </h3>
                          <p className="text-xs lg:text-sm text-[#292827] font-medium">
                            {formatPrice(relatedProduct.price)}
                          </p>
                          
                          {/* Color variants for related products */}
                          {relatedProduct.variants && relatedProduct.variants.length > 0 && (
                            <div className="flex gap-1 mt-2">
                              {relatedProduct.variants.slice(0, 3).map((variant, index) => (
                                <div
                                  key={index}
                                  className="w-3 h-3 border border-gray-300 rounded-full"
                                  style={{ 
                                    backgroundColor: variant.colorHex || '#000000'
                                  }}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}


          </div>
        </div>
      </div>

      {/* Added to Cart Animation */}
        {showCartNotification && (
        <div className="fixed top-4 right-4 bg-[#292827] text-white px-6 py-3 rounded-lg z-50 shadow-lg">
            Added to cart!
        </div>
        )}

      {/* Size Guide Sidebar - Cart Style */}
      <AnimatePresence>
        {showSizeGuide && (
          <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/50 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowSizeGuide(false)}
          />

          {/* Desktop Sidebar */}
          <motion.div
            className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-xl z-50 hidden lg:block"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-lg font-medium text-black">Size Guide</h2>
              <button
                onClick={() => setShowSizeGuide(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <svg className="w-5 h-5 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="whitespace-pre-line text-gray-700 leading-relaxed text-sm">
                {product?.sizeGuide}
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 p-6">
              <button
                onClick={() => setShowSizeGuide(false)}
                className="w-full bg-black text-white py-3 text-sm font-medium hover:bg-gray-800 transition-colors"
              >
                Close
              </button>
            </div>
          </motion.div>

          {/* Mobile Fullscreen */}
          <motion.div
            className="fixed inset-0 bg-white z-50 lg:hidden"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-black">Size Guide</h2>
              <button
                onClick={() => setShowSizeGuide(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <svg className="w-6 h-6 text-black" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="whitespace-pre-line text-gray-700 leading-relaxed text-base">
                {product?.sizeGuide}
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 p-4 pb-8">
              <button
                onClick={() => setShowSizeGuide(false)}
                className="w-full bg-black text-white py-4 text-base font-medium hover:bg-gray-800 transition-colors"
              >
                Close
              </button>
            </div>
          </motion.div>
          </>
        )}
      </AnimatePresence>
      
    <Footer />
    </>
  );
};

export default ProductDetail;





