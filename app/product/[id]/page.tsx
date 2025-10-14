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
  const imageRefs = React.useRef<(HTMLDivElement | null)[]>([]);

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

  // Get all media for display based on selected variant
  const getDisplayMedia = () => {
    if (!product) return [];
    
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
  
  const allMedia = getDisplayMedia();

  // Intersection Observer to detect which image is in view
  useEffect(() => {
    if (!product || allMedia.length === 0) return;

    const observers: IntersectionObserver[] = [];
    
    const observerOptions = {
      root: null,
      rootMargin: '-50% 0px -50% 0px',
      threshold: 0
    };

    imageRefs.current.forEach((ref, index) => {
      if (ref) {
        const observer = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setSelectedImageIndex(index);
            }
          });
        }, observerOptions);

        observer.observe(ref);
        observers.push(observer);
      }
    });

    return () => {
      observers.forEach(observer => observer.disconnect());
    };
  }, [allMedia.length, product]);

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
          <div className="max-w-[1100px] mx-auto px-6 lg:px-0 py-8">

            {/* Main Product Section - The Row Style: Thumbnails Left | Main Image Center | Details Right */}
            <div className="grid grid-cols-1 lg:grid-cols-[100px_minmax(400px,600px)_420px] gap-4 lg:gap-34 mb-8 lg:mb-16">
              
              {/* LEFT: Thumbnails - Desktop Only with Sticky Positioning */}
              <div className="hidden lg:block">
                {allMedia.length > 1 && (
                  <div className="flex flex-col gap-3 sticky top-24">
                    {allMedia.map((image, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          // Scroll to the corresponding image
                          imageRefs.current[index]?.scrollIntoView({
                            behavior: 'smooth',
                            block: 'center'
                          });
                        }}
                        className={`w-full aspect-square overflow-hidden border transition-all duration-200 bg-white flex items-center justify-center ${
                          selectedImageIndex === index 
                            ? 'border-black border-2' 
                            : 'border-gray-200 hover:border-gray-400'
                        }`}
                      >
                        <img
                          src={image}
                          alt={`View ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              {/* CENTER: All Images Vertically Stacked - Desktop */}
              <div className="hidden lg:block">
                <div className="flex flex-col gap-4 w-full">
                  {allMedia.map((image, index) => (
                    <div
                      key={index}
                      ref={(el) => {
                        imageRefs.current[index] = el;
                      }}
                      className="flex items-center justify-center w-full"
                    >
                      <img
                        src={image}
                        alt={`${product?.name} - View ${index + 1}`}
                        className="object-contain w-full h-auto"
                      />
                    </div>
                  ))}
                </div>
              </div>
              
              {/* MOBILE: Image Gallery - Full Width on Mobile */}
              <div className="lg:hidden col-span-1">
                <div className="overflow-hidden relative flex items-center justify-center">
                  <div
                    className="w-full flex transition-transform duration-300 ease-out"
                    style={{ transform: `translateX(-${selectedImageIndex * 100}%)` }}
                    onTouchStart={(e) => {
                      const startX = e.touches[0].clientX;
                      const handleTouchEnd = (endEvent: TouchEvent) => {
                        const endX = endEvent.changedTouches[0].clientX;
                        const diff = startX - endX;

                        if (Math.abs(diff) > 50) {
                          if (diff > 0 && selectedImageIndex < allMedia.length - 1) {
                            setSelectedImageIndex(selectedImageIndex + 1);
                          } else if (diff < 0 && selectedImageIndex > 0) {
                            setSelectedImageIndex(selectedImageIndex - 1);
                          }
                        }

                        document.removeEventListener('touchend', handleTouchEnd);
                      };

                      document.addEventListener('touchend', handleTouchEnd);
                    }}
                  >
                    {allMedia.map((image, index) => (
                      <div key={index} className="w-full flex-shrink-0 flex items-center justify-center">
                        <img
                          src={image}
                          alt={`${product?.name} ${index + 1}`}
                          className="w-full h-auto object-contain"
                        />
                      </div>
                    ))}
                  </div>
                    
                    {/* Mobile Navigation Dots */}
                    {allMedia.length > 1 && (
                      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-2 z-10 bg-white/80 px-3 py-2 rounded-full">
                        {allMedia.map((_, index) => (
                          <button
                            key={index}
                            onClick={() => setSelectedImageIndex(index)}
                            className={`h-1.5 rounded-full transition-all duration-200 ${
                              selectedImageIndex === index ? 'bg-black w-6' : 'bg-gray-400 w-1.5'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                </div>
                
                {/* Mobile Thumbnail Strip */}
                {allMedia.length > 1 && (
                  <div className="grid grid-cols-7 gap-2 mt-3">
                    {allMedia.map((image, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImageIndex(index)}
                        className={`aspect-square overflow-hidden border transition-all duration-200 bg-white flex items-center justify-center ${
                          selectedImageIndex === index 
                            ? 'border-black border-2' 
                            : 'border-gray-200'
                        }`}
                      >
                        <img
                          src={image}
                          alt={`View ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Product Details */}
              <div className="space-y-4 lg:space-y-4">
                {/* Breadcrumb - Desktop Only */}
                <nav className="hidden lg:block text-xs text-gray-600 mb-4">
                  <span>Collection</span> <span className="mx-2">·</span>
                  <span>Ready to Wear</span> <span className="mx-2">·</span>
                  <span>{product?.name}</span>
                </nav>

                <div>
                  <h1 className="text-xl lg:text-2xl font-light text-[#292827] mb-2 lg:mb-3">
                    {product?.name}
                  </h1>
                  <p className="text-base lg:text-lg text-black font-light mt-4">
                    {formatPrice(product?.price || 0)}
                  </p>
                </div>

                {/* Color Selection */}
                {product?.variants && product.variants.length > 0 && (
                  <div className="space-y-4 pt-6 border-t border-gray-200">
                    <p className="text-sm text-black">
                      Color : <span className="font-normal">{selectedVariant?.name || product.variants[0]?.name || 'Select Color'}</span>
                    </p>
                    <div className="flex gap-2">
                      {product.variants.map((variant, index) => (
                        <button
                          key={index}
                          onClick={() => { 
                            setSelectedVariant(variant); 
                            setSelectedImageIndex(0);
                          }}
                          className={`w-4 h-4 border transition-all duration-200 hover:border-black ${
                            selectedVariant === variant || (!selectedVariant && index === 0)
                              ? 'border-black border-2' 
                              : 'border-gray-300'
                          }`}
                          style={{ 
                            backgroundColor: variant.colorHex || '#000000'
                          }}
                          title={variant.name}
                          aria-label={variant.name}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Size Selection */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-black">
                      {selectedSize ? selectedSize : 'Please select size'}
                    </p>
                    {product?.sizeGuide && (
                      <button 
                        onClick={() => setShowSizeGuide(true)}
                        className="text-sm text-black underline hover:no-underline transition-all"
                      >
                        Size Guide
                      </button>
                    )}
                  </div>
                  
                  <Select value={selectedSize} onValueChange={setSelectedSize}>
                    <SelectTrigger className="w-full bg-white border border-black text-black h-12 text-sm font-normal">
                      <SelectValue placeholder="Select Size" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-black">
                      {product?.sizes && product.sizes.trim() !== '' ? (
                        product.sizes.split(',').map((size, index) => (
                          <SelectItem 
                            key={index} 
                            value={size.trim()}
                            className="hover:bg-gray-100 cursor-pointer text-sm"
                          >
                            {size.trim()}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem 
                          value="one-size" 
                          className="hover:bg-gray-100 cursor-pointer text-sm"
                        >
                          One Size
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>

                {/* Add to Shopping Bag */}
                <button 
                  onClick={handleAddToCart}
                  disabled={isAddingToCart || (selectedVariant ? selectedVariant.stock : product.stock) <= 0}
                  className={`w-full py-4 text-sm font-medium tracking-wide transition-colors ${
                    (selectedVariant ? selectedVariant.stock : product.stock) <= 0 
                      ? 'bg-gray-300 cursor-not-allowed text-gray-500' 
                      : 'bg-black hover:bg-gray-900 text-white'
                  }`}
                >
                  {isAddingToCart ? 'Adding...' : (selectedVariant ? selectedVariant.stock : product.stock) <= 0 ? 'Sold Out' : 'Add to Shopping Bag'}
                </button>

                {/* Product Description */}
                <div className="text-sm text-black leading-relaxed pt-6">
                  <p className="font-light">{product?.description}</p>
                </div>

                {/* More Information - Expandable */}
                <div className="border-t border-gray-200 mt-6">
                  <button
                    onClick={() => setShowMoreInfo(!showMoreInfo)}
                    className="w-full flex items-center justify-between py-5 text-sm text-black hover:opacity-70 transition-opacity"
                  >
                    <span>More information +</span>
                  </button>
                  
                  {showMoreInfo && (
                    <div className="text-sm text-gray-700 space-y-4 pb-4">
                      {product?.detailedDescription && (
                        <div>
                          <h4 className="font-medium mb-2 text-black">Details</h4>
                          <p>{product.detailedDescription}</p>
                        </div>
                      )}
                      {product?.shippingInfo && (
                        <div>
                          <h4 className="font-medium mb-2 text-black">Shipping</h4>
                          <p>{product.shippingInfo}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Share - Expandable */}
                {/* <div className="border-t border-gray-200">
                  <button
                    onClick={() => setShowShareMenu(!showShareMenu)}
                    className="w-full flex items-center justify-between py-5 text-sm text-black hover:opacity-70 transition-opacity"
                  >
                    <span>Share +</span>
                  </button>
                  
                  {showShareMenu && (
                    <div className="flex gap-4 pb-4">
                      <button 
                        onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, '_blank')}
                        className="text-black hover:opacity-70"
                      >
                        <Facebook className="h-5 w-5" />
                      </button>
                      <button 
                        onClick={() => window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(product?.name || '')}`, '_blank')}
                        className="text-black hover:opacity-70"
                      >
                        <Twitter className="h-5 w-5" />
                      </button>
                      <button 
                        onClick={() => window.open(`https://pinterest.com/pin/create/button/?url=${encodeURIComponent(window.location.href)}&description=${encodeURIComponent(product?.name || '')}`, '_blank')}
                        className="text-black hover:opacity-70"
                      >
                        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.174-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.402.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.357-.629-2.748-1.378 0 0-.599 2.282-.744 2.84-.282 1.084-1.064 2.456-1.549 3.235C9.584 23.815 10.77 24.001 12.017 24.001c6.624 0 11.99-5.367 11.99-11.987C24.007 5.367 18.641.001 12.017.001z"/>
                        </svg>
                      </button>
                    </div>
                  )}
                </div> */}
              </div>
            </div>

            {/* Complete the Look Section - The Row Style */}
            {allProducts.length > 0 && (
              <section className="py-16 border-t border-gray-200 mt-16">
                <h2 className="text-xl lg:text-2xl font-light text-black mb-12 uppercase tracking-wider">Complete the Look</h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
                  {allProducts.slice(0, 4).map((relatedProduct) => (
                    <div
                      key={relatedProduct._id}
                      className="cursor-pointer group"
                      onClick={() => router.push(`/product/${relatedProduct._id}`)}
                    >
                      {/* Product Image */}
                      <div className="mb-4 overflow-hidden flex items-center justify-center bg-white">
                        <img
                          src={relatedProduct.mainImage}
                          alt={relatedProduct.name}
                          className="w-full h-auto object-contain group-hover:scale-105 transition-transform duration-500 ease-out"
                        />
                      </div>
                      
                      {/* Product Info */}
                      <div className="space-y-2">
                        <h3 className="text-sm font-light text-black leading-tight line-clamp-2 min-h-[40px]">
                          {relatedProduct.name}
                        </h3>
                        <p className="text-sm text-black font-light">
                          {formatPrice(relatedProduct.price)}
                        </p>
                        
                        {/* Stock Status */}
                        {relatedProduct.stock <= 0 && (
                          <p className="text-xs text-gray-500 italic">Sold Out</p>
                        )}
                        
                        {/* Color Variants */}
                        {relatedProduct.variants && relatedProduct.variants.length > 0 && (
                          <div className="flex gap-1.5 pt-1">
                            {relatedProduct.variants.slice(0, 5).map((variant, index) => (
                              <div
                                key={index}
                                className="w-4 h-4 border border-gray-300"
                                style={{ 
                                  backgroundColor: variant.colorHex || '#000000'
                                }}
                                title={variant.name}
                              />
                            ))}
                            {relatedProduct.variants.length > 5 && (
                              <span className="text-xs text-gray-500 self-center">+{relatedProduct.variants.length - 5}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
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





