"use client";

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import FileUpload from '../../../../components/FileUpload';
import { SideBarNav } from '../../sections/SideBarNav';
import { MobileNav } from '../../sections/MobileNav';

interface Product {
  _id?: string;
  name: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  mainImage: string;
  images: string[];
  videos?: string[];
  description: string;
  promoCode?: string;
  variants: Array<{
    name: string;
    stock: number;
    price?: number;
    images?: string[];
    colorHex?: string;
  }>;
  stock: number;
  isActive: boolean;
  isFeatured: boolean;
  order: number;
  detailedDescription?: string;
  specifications?: string;
  shippingInfo?: string;
  sizes?: string; // Available sizes as comma-separated string
  sizeGuide?: string; // Size guide information for customers
  faqs: Array<{
    question: string;
    answer: string;
  }>;
  categories?: string[]; // Product categories
  showOutOfStockBadge?: boolean;
  showPreorderBadge?: boolean;
}

const EditProductPage = () => {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;
  
  const [loading, setLoading] = useState<boolean>(true);
  const [savingProduct, setSavingProduct] = useState<boolean>(false);
  const [currentPath, setCurrentPath] = useState('/admin/edit-product');
  const [product, setProduct] = useState<Partial<Product>>({
    name: '',
    price: 0,
    originalPrice: 0,
    discount: 0,
    mainImage: '',
    images: [],
    videos: [],
    description: '',
    promoCode: '',
    variants: [{ name: '', stock: 0, price: 0, images: [], colorHex: '#000000' }],
    stock: 0,
    isActive: true,
    isFeatured: false,
    order: 0,
    detailedDescription: '',
    specifications: '',
    shippingInfo: '',
    sizes: '',
    sizeGuide: '',
    faqs: [{ question: '', answer: '' }],
    categories: [], // Initialize empty categories array
    showOutOfStockBadge: false,
    showPreorderBadge: false
  });

  // Update current path
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCurrentPath(window.location.pathname);
    }
  }, []);

  // Fetch product data
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/admin/products/${productId}`);
        
        if (response.ok) {
          const data = await response.json();
          setProduct(data.product);
        } else {
          alert('Failed to load product data');
          router.back();
        }
      } catch (error) {
        console.error('Error fetching product:', error);
        alert('Error loading product data');
        router.back();
      } finally {
        setLoading(false);
      }
    };

    if (productId) {
      fetchProduct();
    }
  }, [productId, router]);

  // Function to update product
  const handleUpdateProduct = async () => {
    setSavingProduct(true);
    
    try {
      console.log('🛍️ Updating product:', product);
      
      // Validate required fields
      if (!product.name || !product.mainImage || !product.description) {
        alert('Please fill in all required fields (Name, Main Image, Description)');
        return;
      }
      
      // Validate variants
      if (!product.variants || product.variants.length === 0) {
        alert('Please add at least one equipment variant');
        return;
      }
      
      // Calculate discounted price if discount is set
      if (product.discount && product.discount > 0) {
        const originalPrice = product.price || 0;
        const discountedPrice = originalPrice * (1 - product.discount / 100);
        product.originalPrice = originalPrice;
        product.price = Math.round(discountedPrice);
      } else {
        // If no discount, original price is the same as current price
        product.originalPrice = product.price;
      }
      
      const response = await fetch(`/api/admin/products/${productId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(product),
      });
      
      if (response.ok) {
        const result = await response.json();
        console.log('✅ Product updated successfully:', result);
        
        alert('Product updated successfully!');
        
        // Force refresh the products page by redirecting with a refresh parameter
        router.push('/admin/products?refresh=true');
      } else {
        const errorData = await response.json();
        alert('Failed to update product: ' + (errorData.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('❌ Error updating product:', error);
      alert('Error updating product: ' + (error as Error).message);
    } finally {
      setSavingProduct(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <>
        {/* Desktop Navigation */}
        <div className="hidden lg:block">
          <SideBarNav />
        </div>
        
        {/* Mobile Navigation */}
        <MobileNav currentPath={currentPath} />
        
        <div className="lg:ml-64 pt-16 lg:pt-0 min-h-screen bg-white text-black p-2 md:p-4">
          <div className="w-full">
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black mx-auto mb-4"></div>
                <p className="text-gray-600">Loading product data...</p>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Desktop Navigation */}
      <div className="hidden lg:block">
        <SideBarNav />
      </div>
      
      {/* Mobile Navigation */}
      <MobileNav currentPath={currentPath} />
      
      <div className="lg:ml-64 pt-16 lg:pt-0 min-h-screen bg-white text-black p-2 md:p-4">
        <div className="w-full">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-4 mb-3">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-gray-600 hover:text-black transition-colors"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              Back to Products
            </button>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl tracking-tight font-bold text-black mb-2 text-center">
            Edit Product
          </h1>
          <div className="h-1 w-20 sm:w-24 mx-auto md:w-32 bg-black flex"></div>
        </div>

        {/* Product Form */}
        <div className="bg-white border border-gray-200 rounded-lg p-3 md:p-4 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            
            {/* Left Side - General Information */}
            <div className="space-y-4 lg:space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-black mb-4">General Information</h3>
                
                {/* Product Name */}
                <div className="mb-3">
                  <label className="block text-sm font-medium text-black mb-2">Product Name *</label>
                  <input
                    type="text"
                    value={product.name || ''}
                    onChange={(e) => setProduct({...product, name: e.target.value})}
                    className="w-full p-3 bg-white border border-gray-300 rounded-lg text-black focus:border-black focus:outline-none"
                    placeholder="Enter product name"
                  />
                </div>
                
                {/* Product Description */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-black mb-2">Product Description *</label>
                  <textarea
                    value={product.description || ''}
                    onChange={(e) => setProduct({...product, description: e.target.value})}
                    className="w-full p-3 bg-white border border-gray-300 rounded-lg text-black focus:border-black focus:outline-none"
                    placeholder="Enter product description"
                    rows={3}
                  />
                </div>

                {/* Product Categories */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-black mb-3">Product Categories</label>
                  <p className="text-xs text-gray-500 mb-4">Select which categories this product belongs to</p>
                  <div className="grid grid-cols-2 gap-3">
                    {['New Arrivals', 'Outerwear', 'Sweatshirts', 'Tops', 'Dresses', 'Skirts', 'Pants & Shorts'].map((category) => (
                      <label
                        key={category}
                        className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={product.categories?.includes(category) || false}
                          onChange={(e) => {
                            const currentCategories = product.categories || [];
                            if (e.target.checked) {
                              // Add category if checked
                              if (!currentCategories.includes(category)) {
                                setProduct({
                                  ...product,
                                  categories: [...currentCategories, category]
                                });
                              }
                            } else {
                              // Remove category if unchecked
                              setProduct({
                                ...product,
                                categories: currentCategories.filter(c => c !== category)
                              });
                            }
                          }}
                          className="w-4 h-4 text-black bg-white border-gray-300 rounded focus:ring-black focus:ring-2"
                        />
                        <span className="text-sm font-medium text-black">{category}</span>
                      </label>
                    ))}
                  </div>
                  {product.categories && product.categories.length > 0 && (
                    <div className="mt-2 text-xs text-gray-600">
                      Selected: {product.categories.join(', ')}
                    </div>
                  )}
                </div>
              </div>

              {/* Equipment Variants */}
              <div>
                <label className="block text-sm font-medium text-black mb-2">Equipment Variants *</label>
                <p className="text-xs text-gray-500 mb-3">Add different sizes/colors for your equipment</p>
                
                {product.variants?.map((variant, index) => (
                  <div key={index} className="bg-gray-50 p-3 rounded-lg mb-3 border border-gray-200">
                    <div className="space-y-3">
                      {/* First Row: Color Name, Color Picker, and Stock */}
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-black mb-1">Color Name *</label>
                          <div className="flex items-center gap-2">
                            {/* Color Name Input */}
                            <input
                              type="text"
                              value={variant.name || ''}
                              onChange={(e) => {
                                const newVariants = [...(product.variants || [])];
                                newVariants[index] = { ...variant, name: e.target.value };
                                setProduct({...product, variants: newVariants});
                              }}
                              className="flex-1 p-2 bg-white border border-gray-300 rounded text-black text-sm focus:border-black focus:outline-none"
                              placeholder="e.g., Black, White, Navy Blue"
                            />
                            {/* Color Picker */}
                            <input
                              type="color"
                              value={variant.colorHex || '#000000'}
                              onChange={(e) => {
                                const newVariants = [...(product.variants || [])];
                                newVariants[index] = { ...variant, colorHex: e.target.value };
                                setProduct({...product, variants: newVariants});
                              }}
                              className="w-8 h-8 rounded border border-gray-300 bg-white cursor-pointer hover:border-black transition-colors"
                              title="Choose color"
                            />
                          </div>
                          <p className="text-xs text-gray-500 mt-1">Enter the color name and select the hex color</p>
                          
                          {/* Popular Color Presets */}
                          <div className="mt-3">
                            <p className="text-xs text-gray-500 mb-2">Popular Colors:</p>
                            <div className="grid grid-cols-8 gap-2">
                              {[
                                { name: 'Black', hex: '#000000' },
                                { name: 'White', hex: '#FFFFFF' },
                                { name: 'Gray', hex: '#808080' },
                                { name: 'Light Gray', hex: '#D3D3D3' },
                                { name: 'Brown', hex: '#8B4513' },
                                { name: 'Tan', hex: '#D2B48C' },
                                { name: 'Navy', hex: '#000080' },
                                { name: 'Blue', hex: '#4169E1' },
                                { name: 'Beige', hex: '#F5F5DC' },
                                { name: 'Cream', hex: '#FFFDD0' },
                                { name: 'Olive', hex: '#808000' },
                                { name: 'Forest Green', hex: '#228B22' },
                                { name: 'Burgundy', hex: '#800020' },
                                { name: 'Maroon', hex: '#800000' },
                                { name: 'Camel', hex: '#C19A6B' },
                                { name: 'Charcoal', hex: '#36454F' }
                              ].map((color) => (
                                <button
                                  key={color.name}
                                  type="button"
                                  onClick={() => {
                                    const newVariants = [...(product.variants || [])];
                                    newVariants[index] = { 
                                      ...variant, 
                                      name: color.name,
                                      colorHex: color.hex 
                                    };
                                    setProduct({...product, variants: newVariants});
                                  }}
                                  className="w-8 h-8 rounded border-2 border-gray-300 hover:border-black transition-colors shadow-sm"
                                  style={{ backgroundColor: color.hex }}
                                  title={`${color.name} (${color.hex})`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                        
                        <div>
                          <label className="block text-xs font-medium text-black mb-1">Stock</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              value={variant.stock}
                              onChange={(e) => {
                                const newVariants = [...(product.variants || [])];
                                newVariants[index] = { ...variant, stock: parseInt(e.target.value) || 0 };
                                setProduct({...product, variants: newVariants});
                              }}
                              className="flex-1 p-2 bg-white border border-gray-300 rounded text-black text-sm focus:border-black focus:outline-none"
                              placeholder="10"
                              min="0"
                            />
                            
                            {/* Delete Variant */}
                            {(product.variants?.length || 0) > 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const newVariants = product.variants?.filter((_, i) => i !== index) || [];
                                  setProduct({...product, variants: newVariants});
                                }}
                                className="text-red-400 hover:text-red-300 p-1 flex-shrink-0"
                              >
                                ✕
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      {/* Variant Images */}
                      <div className="mt-4">
                        <label className="block text-xs font-medium text-gray-300 mb-2">
                          Variant Images (Optional)
                        </label>
                        <p className="text-xs text-gray-500 mb-2">
                          Upload specific images for this variant. If no images, default product images will be used.
                        </p>
                        
                        {/* Display current variant images */}
                        {variant.images && variant.images.length > 0 && (
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-2">
                            {variant.images.map((img, imgIndex) => (
                              <div key={imgIndex} className="relative">
                                <img 
                                  src={img} 
                                  alt={`Variant ${variant.name} ${imgIndex + 1}`}
                                  className="w-full h-20 object-cover rounded border border-white/20"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const newVariants = [...(product.variants || [])];
                                    const newImages = variant.images?.filter((_, i) => i !== imgIndex) || [];
                                    newVariants[index] = { ...variant, images: newImages };
                                    setProduct({...product, variants: newVariants});
                                  }}
                                  className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 text-xs flex items-center justify-center hover:bg-red-600"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                        
                        {/* Add variant image button */}
                        <FileUpload
                          label={`Add Media for ${variant.name || 'Variant'}`}
                          accept="image/*,video/*"
                          onUpload={(url, isVideo = false) => {
                            const newVariants = [...(product.variants || [])];
                            const currentImages = variant.images || [];
                            newVariants[index] = { ...variant, images: [...currentImages, url] };
                            setProduct({...product, variants: newVariants});
                          }}
                          className="w-full"
                        />
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Add Variant Button */}
                <button
                  type="button"
                  onClick={() => {
                    const currentVariants = product.variants || [];
                    setProduct({
                      ...product, 
                      variants: [...currentVariants, { name: '', stock: 0, price: 0, images: [], colorHex: '#000000' }]
                    });
                  }}
                  className="w-full p-3 border-2 border-dashed border-white/20 rounded-lg text-gray-400 hover:border-white hover:text-white transition-colors duration-300"
                >
                  + Add Another Variant
                </button>
              </div>

              {/* Pricing and Stock */}
              <div>
                <h3 className="text-lg font-semibold text-black mb-4">Pricing And Stock</h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-black mb-2">Original Price (L.E) *</label>
                    <input
                      type="number"
                      value={product.price || ''}
                      onChange={(e) => setProduct({...product, price: parseFloat(e.target.value) || 0})}
                      className="w-full p-3 bg-white border border-gray-300 rounded-lg text-black focus:border-black focus:outline-none"
                      placeholder="1000"
                    />
                    <p className="text-xs text-gray-500 mt-1">Enter the original price before discount</p>
                  </div>
                  

                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Discount % (Optional)</label>
                    <input
                      type="number"
                      value={product.discount || ''}
                      onChange={(e) => setProduct({...product, discount: parseFloat(e.target.value) || 0})}
                      className="w-full p-3 bg-transparent border border-white/20 rounded-lg text-white focus:border-white focus:outline-none"
                      placeholder="0"
                      min="0"
                      max="100"
                    />
                    <p className="text-xs text-gray-400 mt-1">Leave empty or 0 for no discount</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-white mb-2">Promo Code (Optional)</label>
                    <input
                      type="text"
                      value={product.promoCode || ''}
                      onChange={(e) => setProduct({...product, promoCode: e.target.value})}
                      className="w-full p-3 bg-transparent border border-white/20 rounded-lg text-white focus:border-white focus:outline-none"
                      placeholder="SAVE10"
                    />
                  </div>
                </div>

                {/* Price Preview */}
                {(product.price || 0) > 0 && (
                  <div className="mt-4 p-3 bg-gray-900/50 border border-gray-700 rounded-lg">
                    <h4 className="text-sm font-medium text-white mb-2">Price Preview:</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-white font-bold text-lg">
                        {product.discount && product.discount > 0 
                          ? Math.round((product.price || 0) * (1 - product.discount / 100)).toLocaleString()
                          : (product.price || 0).toLocaleString()
                        } L.E
                      </span>
                      {product.discount && product.discount > 0 && (
                        <span className="text-gray-400 line-through text-sm">
                          {(product.price || 0).toLocaleString()} L.E
                        </span>
                      )}
                    </div>
                    {product.discount && product.discount > 0 && (
                      <p className="text-xs text-green-400 mt-1">
                        {product.discount}% discount applied
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Product Sizes */}
              <div>
                <label className="block text-sm font-medium text-black mb-2">Product Sizes *</label>
                <p className="text-xs text-gray-500 mb-3">Select from standard sizes or add custom sizes</p>
                
                {/* Standard Sizes Checkboxes */}
                <div className="grid grid-cols-4 gap-3 mb-4">
                  {['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'One Size'].map((size) => (
                    <label
                      key={size}
                      className="flex items-center space-x-2 p-2 bg-gray-50 rounded border border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={product.sizes?.includes(size) || false}
                        onChange={(e) => {
                          const currentSizes = product.sizes ? product.sizes.split(',').map(s => s.trim()) : [];
                          if (e.target.checked) {
                            // Add size if checked
                            if (!currentSizes.includes(size)) {
                              setProduct({
                                ...product,
                                sizes: [...currentSizes, size].join(', ')
                              });
                            }
                          } else {
                            // Remove size if unchecked
                            setProduct({
                              ...product,
                              sizes: currentSizes.filter(s => s !== size).join(', ')
                            });
                          }
                        }}
                        className="w-4 h-4 text-black bg-white border-gray-300 rounded focus:ring-black focus:ring-2"
                      />
                      <span className="text-sm font-medium text-black">{size}</span>
                    </label>
                  ))}
                </div>
                
                {/* Custom Sizes Input */}
                <div>
                  <label className="block text-sm font-medium text-black mb-2">Custom Sizes (Optional)</label>
                  <input
                    type="text"
                    value={product.sizes?.split(',').filter(s => !['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'One Size'].includes(s.trim())).join(', ') || ''}
                    onChange={(e) => {
                      const standardSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'One Size'];
                      const currentStandardSizes = product.sizes?.split(',').map(s => s.trim()).filter(s => standardSizes.includes(s)) || [];
                      const customSizes = e.target.value.split(',').map(s => s.trim()).filter(s => s);
                      setProduct({
                        ...product,
                        sizes: [...currentStandardSizes, ...customSizes].join(', ')
                      });
                    }}
                    className="w-full p-3 bg-white border border-gray-300 rounded-lg text-black focus:border-black focus:outline-none"
                    placeholder="e.g., 36, 38, 40 or Small, Medium, Large"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Add custom sizes separated by commas (numbers, words, etc.)
                  </p>
                </div>
                
                {/* Size Guide (Optional) */}
                <div className="mt-4">
                  <label className="block text-sm font-medium text-black mb-2">Size Guide (Optional)</label>
                  <textarea
                    value={product.sizeGuide || ''}
                    onChange={(e) => setProduct({...product, sizeGuide: e.target.value})}
                    className="w-full p-3 bg-white border border-gray-300 rounded-lg text-black focus:border-black focus:outline-none"
                    rows={3}
                    placeholder="Add sizing guidelines, measurements, or fit notes for customers..."
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    This will be shown as a "Size Guide" link on the product page
                  </p>
                </div>
                
                {product.sizes && (
                  <div className="mt-2 text-xs text-gray-600">
                    Selected sizes: {product.sizes}
                  </div>
                )}
              </div>
            </div>

            {/* Right Side - Upload Images */}
            <div className="space-y-4 lg:space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Upload Media</h3>
                
                {/* Unified Product Media Upload */}
                <div className="mb-6">
                  <FileUpload
                    label="Product Media (Images & Videos)"
                    currentUrl=""
                    onUpload={(url, isVideo = false) => {
                      console.log('🎥 Product media uploaded:', { url, isVideo });
                      
                      // If no main image is set and this is an image, set as main
                      if (!product.mainImage && !isVideo) {
                        setProduct({...product, mainImage: url});
                      } else {
                        if (isVideo) {
                          const newVideos = [...(product.videos || []), url];
                          console.log('🎬 Adding to videos array:', newVideos);
                          setProduct({...product, videos: newVideos});
                        } else {
                          const newImages = [...(product.images || []), url];
                          console.log('📷 Adding to images array:', newImages);
                          setProduct({...product, images: newImages});
                        }
                      }
                    }}
                    accept="image/*,video/*"
                  />
                  
                  {/* Show all uploaded media */}
                  <div className="mt-4">
                    <h4 className="text-sm font-medium mb-2 text-gray-300">Uploaded Media</h4>
                    <div className="grid grid-cols-4 gap-2">
                      {/* Show main image */}
                      {product.mainImage && (
                        <div className="relative group">
                          <img src={product.mainImage} alt="Main product image" className="w-full h-16 object-cover rounded" />
                          <button
                            onClick={() => setProduct({...product, mainImage: ''})}
                            className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100"
                          >
                            ×
                          </button>
                          <div className="absolute bottom-1 left-1 bg-black/70 text-white text-xs px-1 rounded">🏆 Main</div>
                        </div>
                      )}
                      
                      {/* Show additional images */}
                      {product.images?.map((img, index) => (
                        <div key={`img-${index}`} className="relative group">
                          <img src={img} alt="Product image" className="w-full h-16 object-cover rounded" />
                          <button
                            onClick={() => {
                              const newImages = product.images?.filter((_, i) => i !== index) || [];
                              setProduct({...product, images: newImages});
                            }}
                            className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100"
                          >
                            ×
                          </button>
                          <div className="absolute bottom-1 left-1 bg-black/70 text-white text-xs px-1 rounded">📷</div>
                        </div>
                      ))}
                      
                      {/* Show videos */}
                      {product.videos?.map((video, index) => (
                        <div key={`vid-${index}`} className="relative group">
                          <video src={video} className="w-full h-16 object-cover rounded" muted />
                          <button
                            onClick={() => {
                              const newVideos = product.videos?.filter((_, i) => i !== index) || [];
                              setProduct({...product, videos: newVideos});
                            }}
                            className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100"
                          >
                            ×
                          </button>
                          <div className="absolute bottom-1 left-1 bg-black/70 text-white text-xs px-1 rounded">🎥</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                
              </div>

              {/* Product Visibility Options */}
              <div className="space-y-3 lg:space-y-4">
                <div className="bg-gray-50 border border-gray-200 text-black px-4 py-3 rounded-lg">
                  <h4 className="text-sm font-semibold text-black mb-3">Product Visibility</h4>
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="isFeatured"
                        checked={product.isFeatured || false}
                        onChange={(e) => setProduct({...product, isFeatured: e.target.checked})}
                        className="mr-3 h-4 w-4 text-black focus:ring-black border-gray-300 rounded"
                      />
                      <label htmlFor="isFeatured" className="text-sm text-black">
                        Show in Featured Products (homepage spotlight)
                      </label>
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="isActive"
                        checked={product.isActive || false}
                        onChange={(e) => setProduct({...product, isActive: e.target.checked})}
                        className="mr-3 h-4 w-4 text-black focus:ring-black border-gray-300 rounded"
                      />
                      <label htmlFor="isActive" className="text-sm text-black">
                        Show in Products Section (main catalog)
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Admin Badges (only effective when stock is 0) */}
              <div className="space-y-3 lg:space-y-4">
                <div className="bg-gray-50 border border-gray-200 text-black px-4 py-3 rounded-lg">
                  <h4 className="text-sm font-semibold text-black mb-3">Badges (shown only when stock is 0)</h4>
                  <div className="flex items-center gap-6">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={product.showOutOfStockBadge || false}
                        onChange={(e)=> setProduct({...product, showOutOfStockBadge: e.target.checked})}
                        className="h-4 w-4 text-black focus:ring-black border-gray-300 rounded"
                      />
                      <span className="text-sm">OUT OF STOCK</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={product.showPreorderBadge || false}
                        onChange={(e)=> setProduct({...product, showPreorderBadge: e.target.checked})}
                        className="h-4 w-4 text-black focus:ring-black border-gray-300 rounded"
                      />
                      <span className="text-sm">PREORDER</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Detailed Product Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-black">Detailed Product Information</h3>
                
                {/* Detailed Description */}
                <div>
                  <label className="block text-sm font-medium text-black mb-2">Detailed Description</label>
                  <textarea
                    value={product.detailedDescription || ''}
                    onChange={(e) => setProduct({...product, detailedDescription: e.target.value})}
                    className="w-full p-3 bg-white border border-gray-300 rounded-lg text-black focus:border-black focus:outline-none"
                    rows={4}
                    placeholder="Enter detailed product description..."
                  />
                </div>

                {/* Specifications */}
                <div>
                  <label className="block text-sm font-medium text-black mb-2">Specifications</label>
                  <textarea
                    value={product.specifications || ''}
                    onChange={(e) => setProduct({...product, specifications: e.target.value})}
                    className="w-full p-3 bg-white border border-gray-300 rounded-lg text-black focus:border-black focus:outline-none"
                    rows={4}
                    placeholder="Enter product specifications and technical details..."
                  />
                </div>

                {/* Shipping Information */}
                <div>
                  <label className="block text-sm font-medium text-black mb-2">Shipping Information</label>
                  <textarea
                    value={product.shippingInfo || ''}
                    onChange={(e) => setProduct({...product, shippingInfo: e.target.value})}
                    className="w-full p-3 bg-white border border-gray-300 rounded-lg text-black focus:border-black focus:outline-none"
                    rows={3}
                    placeholder="Enter shipping information and delivery details..."
                  />
                </div>

                {/* FAQs */}
                <div>
                  <label className="block text-sm font-medium text-black mb-2">Frequently Asked Questions</label>
                  <div className="space-y-3">
                    {product.faqs?.map((faq, index) => (
                      <div key={index} className="border border-gray-300 rounded-lg p-3 bg-gray-50">
                        <div className="grid grid-cols-1 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-black mb-1">Question</label>
                            <input
                              type="text"
                              value={faq.question}
                              onChange={(e) => {
                                const newFaqs = [...(product.faqs || [])];
                                newFaqs[index] = { ...faq, question: e.target.value };
                                setProduct({...product, faqs: newFaqs});
                              }}
                              className="w-full p-2 bg-white border border-gray-300 rounded text-black text-sm focus:border-black focus:outline-none"
                              placeholder="Enter question..."
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-black mb-1">Answer</label>
                            <textarea
                              value={faq.answer}
                              onChange={(e) => {
                                const newFaqs = [...(product.faqs || [])];
                                newFaqs[index] = { ...faq, answer: e.target.value };
                                setProduct({...product, faqs: newFaqs});
                              }}
                              className="w-full p-2 bg-white border border-gray-300 rounded text-black text-sm focus:border-black focus:outline-none"
                              rows={2}
                              placeholder="Enter answer..."
                            />
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const newFaqs = product.faqs?.filter((_, i) => i !== index) || [];
                            setProduct({...product, faqs: newFaqs});
                          }}
                          className="mt-2 text-red-600 hover:text-red-500 text-sm"
                        >
                          Remove FAQ
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        const newFaqs = [...(product.faqs || []), { question: '', answer: '' }];
                        setProduct({...product, faqs: newFaqs});
                      }}
                      className="text-blue-600 hover:text-blue-500 text-sm"
                    >
                      + Add FAQ
                    </button>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4 lg:pt-6">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="flex-1 bg-gray-200 text-black px-6 py-3 rounded-lg font-medium hover:bg-gray-300 transition-all duration-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleUpdateProduct}
                  disabled={savingProduct}
                  className="flex-1 bg-black text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-800 disabled:bg-gray-400 disabled:text-gray-600 transition-all duration-300"
                >
                  {savingProduct ? 'Updating...' : 'Update Product'}
                </button>
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>
    </>
  );
};

export default EditProductPage;
