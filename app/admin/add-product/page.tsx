"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import FileUpload from '../../../components/FileUpload';

interface Product {
  detailedDescription: string;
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
    videos?: string[];
    colorHex?: string;
  }>;
  stock: number;
  isActive: boolean;
  order: number;
  sizes?: string; // Available sizes as comma-separated string
  sizeGuide?: string; // Size guide information for customers
  shippingInfo?: string;
  faqs: Array<{
    question: string;
    answer: string;
  }>;
  categories?: string[]; // Product categories
  showOutOfStockBadge?: boolean;
  showPreorderBadge?: boolean;
}

const AddProductPage = () => {
  const router = useRouter();
  const [savingProduct, setSavingProduct] = useState<boolean>(false);
  const [product, setProduct] = useState<Product>({
    detailedDescription: '',
    name: '',
    price: 0,
    originalPrice: 0,
    discount: 0,
    mainImage: '',
    images: [],
    videos: [],
    description: '',
    promoCode: '',
    variants: [{ name: '', stock: 0, price: 0, images: [], videos: [], colorHex: '' }],
    stock: 0,
    isActive: true, // Make sure products are active by default
    order: 0,
    sizes: '',
    sizeGuide: '',
    shippingInfo: '',
    faqs: [{ question: '', answer: '' }],
    categories: [], // Initialize empty categories array
    showOutOfStockBadge: false,
    showPreorderBadge: false
  });

   


  // Function to add product
  const handleAddProduct = async () => {
    // Validate required fields
    if (!product.name.trim()) {
      alert('Please enter a product name');
      return;
    }
    
    if (!product.mainImage) {
      alert('Please upload a main product image');
      return;
    }
    
    // Generate variant names and validate color hex codes
    const processedVariants = product.variants.map((variant, index) => {
      // Generate a name if empty
      let variantName = variant.name || `Color ${index + 1}`;
      
      // If colorHex exists, use it for the name
      if (variant.colorHex) {
        const colorNames: { [key: string]: string } = {
          '#000000': 'Black',
          '#FFFFFF': 'White', 
          '#808080': 'Gray',
          '#D3D3D3': 'Light Gray',
          '#8B4513': 'Brown',
          '#D2B48C': 'Tan',
          '#000080': 'Navy',
          '#4169E1': 'Blue',
          '#F5F5DC': 'Beige',
          '#FFFDD0': 'Cream',
          '#808000': 'Olive',
          '#228B22': 'Forest Green',
          '#800020': 'Burgundy',
          '#800000': 'Maroon',
          '#C19A6B': 'Camel',
          '#36454F': 'Charcoal'
        };
        variantName = colorNames[variant.colorHex.toUpperCase()] || `Color ${index + 1}`;
      }

      // Validate color hex code
      if (variant.colorHex && !/^#[0-9A-Fa-f]{6}$/.test(variant.colorHex)) {
        alert(`Invalid color format for variant. Please use format #RRGGBB (e.g., #FF0000)`);
        return null;
      }

      return {
        ...variant,
        name: variantName
      };
    });

    // Check if validation failed
    if (processedVariants.includes(null)) {
      return;
    }
    
    setSavingProduct(true);
    
    try {
      const response = await fetch('/api/admin/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...product,
          variants: processedVariants,
          // Calculate final price if discount is provided
          price: product.discount && product.originalPrice 
            ? product.originalPrice * (1 - product.discount / 100)
            : product.price || product.originalPrice || 0
        }),
      });
      
      if (response.ok) {
        alert('Product added successfully!');
        // Force refresh the admin page to update navigation stats
        router.push('/admin');
        router.refresh();
      } else {
        const error = await response.json();
        alert(`Failed to add product: ${error.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error adding product:', error);
      alert('Failed to add product. Please try again.');
    } finally {
      setSavingProduct(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-black p-2 sm:p-4 md:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header with Back Button */}
        <div className="mb-6 md:mb-8">
          <div className="flex justify-center mb-4">
            <button
              onClick={() => router.back()}
              className="text-gray-600 hover:text-black transition-colors duration-200 flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              Back to Products
            </button>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl tracking-tight font-bold text-black mb-2 text-center cursor-pointer">
            Add New Product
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
                    value={product.name}
                    onChange={(e) => setProduct({...product, name: e.target.value})}
                    className="w-full p-3 bg-white border border-gray-300 rounded-lg text-black focus:border-black focus:outline-none"
                    placeholder="Enter product name"
                  />
                </div>
                
                {/* Product Description */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-black mb-2">Product Description *</label>
                  <textarea
                    value={product.description}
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
                <p className="text-xs text-gray-400 mb-3">Add different sizes/colors for your equipment</p>
                
                {product.variants.map((variant, index) => (
                  <div key={index} className="bg-white p-3 rounded-lg mb-3 border border-gray-200">
                    <div className="space-y-3">
                      {/* First Row: Variant Name, Color, and Stock */}
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Color Name *</label>
                          <div className="flex items-center gap-2">
                            {/* Color Name Input */}
                            <input
                              type="text"
                              value={variant.name || ''}
                              onChange={(e) => {
                                const newVariants = [...product.variants];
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
                                const newVariants = [...product.variants];
                                newVariants[index] = { ...variant, colorHex: e.target.value };
                                setProduct({...product, variants: newVariants});
                              }}
                              className="w-8 h-8 rounded border border-gray-300 bg-white cursor-pointer hover:border-black transition-colors"
                              title="Choose color"
                            />
                          </div>
                          <p className="text-xs text-gray-500 mt-1">Enter the color name and select the hex color</p>
                          
                          {/* Popular Color Presets - Enhanced */}
                          <div className="mt-3">
                            <p className="text-xs text-gray-500 mb-2">Popular Colors:</p>
                            <div className="grid grid-cols-8 gap-2">
                              {[
                                { name: 'Black', hex: '#000000' },
                                { name: 'White', hex: '#FFFFFF' },
                                { name: 'Gray', hex: '#808080' },
                                { name: 'Light Gray', hex: '#D3D3D3' },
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
                                { name: 'Charcoal', hex: '#36454F' },
                                { name: 'Charcoal Slate', hex: '#36454F' },
{ name: 'Stone Beige', hex: '#D1BFA3' },
{ name: 'Rich Espresso', hex: '#3B2F2F' },
{ name: 'Porcelain', hex: '#FBE8EB' },
{ name: 'Pure White', hex: '#FFFFFF' },
{ name: 'Midnight Black', hex: '#000000' },
{ name: 'Olive Drab', hex: '#6B8E23' },
{ name: 'Camel Tan', hex: '#C19A6B' },
{ name: 'Off White', hex: '#FAF9F6' },
{ name: 'Brown', hex: '#654321'} 


                              ].map((color) => (
                                <button
                                  key={color.name}
                                  type="button"
                                  onClick={() => {
                                    const newVariants = [...product.variants];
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
                          <label className="block text-xs font-medium text-gray-600 mb-1">Stock</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              value={variant.stock}
                              onChange={(e) => {
                                const newVariants = [...product.variants];
                                newVariants[index] = { ...variant, stock: parseInt(e.target.value) || 0 };
                                setProduct({...product, variants: newVariants});
                              }}
                              className="flex-1 p-2 bg-white border border-gray-300 rounded text-black text-sm focus:border-black focus:outline-none"
                              placeholder="10"
                              min="0"
                            />
                            
                            {/* Delete Variant */}
                            {product.variants.length > 1 && (
                              <button
                                type="button"
                                onClick={() => {
                                  const newVariants = product.variants.filter((_, i) => i !== index);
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
                      
                      {/* Variant Media Upload - Only show if variant has name */}
                      {variant.name && (
                        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                          <label className="block text-xs font-medium text-gray-600 mb-2">
                            Media for "{variant.name}" Variant
                          </label>
                          
                          {/* Display current variant media */}
                          {((variant.images && variant.images.length > 0) || (variant.videos && variant.videos.length > 0)) && (
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
                              {/* Show images */}
                              {variant.images?.map((img, imgIndex) => (
                                <div key={`img-${imgIndex}`} className="relative">
                                  <img 
                                    src={img} 
                                    alt={`${variant.name} ${imgIndex + 1}`}
                                    className="w-full h-20 object-cover rounded border border-gray-300"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const newVariants = [...product.variants];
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
                              {/* Show videos */}
                              {variant.videos?.map((vid, vidIndex) => (
                                <div key={`vid-${vidIndex}`} className="relative">
                                  <video 
                                    src={vid} 
                                    className="w-full h-20 object-cover rounded border border-gray-300"
                                    muted
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const newVariants = [...product.variants];
                                      const newVideos = variant.videos?.filter((_, i) => i !== vidIndex) || [];
                                      newVariants[index] = { ...variant, videos: newVideos };
                                      setProduct({...product, variants: newVariants});
                                    }}
                                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 text-xs flex items-center justify-center hover:bg-red-600"
                                  >
                                    ×
                                  </button>
                                  <div className="absolute bottom-1 left-1 bg-black/70 text-white text-xs px-1 rounded">🎥</div>
                                </div>
                              ))}
                            </div>
                          )}
                          
                          {/* Variant Upload Field */}
                          <FileUpload
                            label={`Upload media for ${variant.name}`}
                            accept="image/*,video/*"
                            onUpload={(url, isVideo = false) => {
                              const newVariants = [...product.variants];
                              if (isVideo) {
                                const currentVideos = variant.videos || [];
                                newVariants[index] = { ...variant, videos: [...currentVideos, url] };
                              } else {
                                const currentImages = variant.images || [];
                                newVariants[index] = { ...variant, images: [...currentImages, url] };
                              }
                              setProduct({...product, variants: newVariants});
                            }}
                          />
                          <p className="text-xs text-gray-500 mt-2">
                            Upload specific images/videos for this color variant.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                
                {/* Add Variant Button */}
                <button
                  type="button"
                  onClick={() => {
                    setProduct({
                      ...product,
                      variants: [...product.variants, { name: '', stock: 0, price: 0, images: [], videos: [], colorHex: '' }]
                    });
                  }}
                  className="w-full p-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-400 hover:border-white hover:text-black text-sm transition-colors"
                >
                  + Add Another Variant
                </button>
              </div>

              {/* Product Sizes */}
              <div>
                <label className="block text-sm font-medium text-black mb-2">Product Sizes *</label>
                <p className="text-xs text-gray-400 mb-3">Select from standard sizes or add custom sizes</p>
                
                {/* Standard Sizes Checkboxes */}
                <div className="grid grid-cols-4 gap-3 mb-4">
                  {['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'One Size'].map((size) => (
                    <label
                      key={size}
                      className="flex items-center space-x-2 p-2 bg-gray-50 rounded border border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={product.sizes ? product.sizes.split(',').map(s => s.trim()).includes(size) : false}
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

            {/* Right Side - Media & Pricing */}
            <div className="space-y-4 lg:space-y-6">
              {/* Main Product Media */}
              <div>
                <h3 className="text-lg font-semibold text-black mb-4">Main Product Media</h3>
                
                {/* Display current main product media */}
                {(product.mainImage || product.images.length > 0 || (product.videos && product.videos.length > 0)) && (
                  <div className="mb-4">
                    <div className="grid grid-cols-3 gap-2">
                      {/* Main Image */}
                      {product.mainImage && (
                        <div className="relative">
                          <img 
                            src={product.mainImage} 
                            alt="Main product"
                            className="w-full h-24 object-cover rounded border-2 border-blue-500"
                          />
                          <span className="absolute top-1 left-1 bg-blue-500 text-white text-xs px-1 rounded">Main</span>
                        </div>
                      )}
                      {/* Additional Images */}
                      {product.images.map((img, index) => (
                        <div key={`img-${index}`} className="relative">
                          <img 
                            src={img} 
                            alt={`Product ${index + 1}`}
                            className="w-full h-24 object-cover rounded border border-gray-300"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const newImages = product.images.filter((_, i) => i !== index);
                              setProduct({...product, images: newImages});
                            }}
                            className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 text-xs flex items-center justify-center hover:bg-red-600"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                      {/* Videos */}
                      {product.videos?.map((vid, index) => (
                        <div key={`vid-${index}`} className="relative">
                          <video 
                            src={vid}
                            className="w-full h-24 object-cover rounded border border-gray-300"
                            muted
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const newVideos = product.videos?.filter((_, i) => i !== index) || [];
                              setProduct({...product, videos: newVideos});
                            }}
                            className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 text-xs flex items-center justify-center hover:bg-red-600"
                          >
                            ×
                          </button>
                          <div className="absolute bottom-1 left-1 bg-black/70 text-white text-xs px-1 rounded">🎥</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Main Product Upload */}
                <FileUpload
                  label="Upload Product Images & Videos"
                  accept="image/*,video/*"
                  onUpload={(url, isVideo = false) => {
                    if (!product.mainImage && !isVideo) {
                      // First image becomes main image
                      setProduct({...product, mainImage: url});
                    } else if (isVideo) {
                      // Add to videos array
                      const newVideos = [...(product.videos || []), url];
                      setProduct({...product, videos: newVideos});
                    } else {
                      // Add to images array
                      const newImages = [...product.images, url];
                      setProduct({...product, images: newImages});
                    }
                  }}
                />
                <p className="text-xs text-gray-500 mt-2">
                  Upload all main product media here. First image becomes the main display image.
                </p>
              </div>

              {/* Product Status */}
              <div>
                <h3 className="text-lg font-semibold text-black mb-4">Product Status</h3>
                
                <div className="flex items-center space-x-4 mb-6">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={product.isActive}
                      onChange={(e) => setProduct({...product, isActive: e.target.checked})}
                      className="w-5 h-5 text-black bg-white border-gray-300 rounded focus:ring-black focus:ring-2"
                    />
                    <span className="text-sm font-medium text-black">Product is Active</span>
                  </label>
                  <span className="text-xs text-gray-500">
                    {product.isActive ? '✅ Product will be visible in shop' : '❌ Product will be hidden from shop'}
                  </span>
                </div>
              </div>

              {/* Pricing & Discount */}
              <div>
                <h3 className="text-lg font-semibold text-black mb-4">Pricing & Discount</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-black mb-2">Original Price (L.E)</label>
                    <input
                      type="number"
                      value={product.originalPrice || ''}
                      onChange={(e) => setProduct({...product, originalPrice: parseFloat(e.target.value) || 0})}
                      className="w-full p-3 bg-white border border-gray-300 rounded-lg text-black focus:border-black focus:outline-none"
                      placeholder="1000"
                    />
                    <p className="text-xs text-gray-400 mt-1">Enter the original price before discount</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-black mb-2">Discount (%)</label>
                    <input
                      type="number"
                      value={product.discount || ''}
                      onChange={(e) => setProduct({...product, discount: parseFloat(e.target.value) || 0})}
                      className="w-full p-3 bg-white border border-gray-300 rounded-lg text-black focus:border-black focus:outline-none"
                      placeholder="0"
                      min="0"
                      max="100"
                    />
                    <p className="text-xs text-gray-400 mt-1">Leave 0 for no discount</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-black mb-2">Promo Code</label>
                    <input
                      type="text"
                      value={product.promoCode || ''}
                      onChange={(e) => setProduct({...product, promoCode: e.target.value})}
                      className="w-full p-3 bg-white border border-gray-300 rounded-lg text-black focus:border-black focus:outline-none"
                      placeholder="SAVE10"
                    />
                  </div>
                </div>
                
                {/* Calculated Final Price Display */}
                {product.originalPrice && product.discount ? (
                  <div className="mt-4 p-3 bg-white/5 rounded-lg">
                    <p className="text-sm text-gray-400">Final Price:</p>
                    <p className="text-2xl font-bold text-black">
                      L.E {(product.originalPrice * (1 - product.discount / 100)).toFixed(0)}
                    </p>
                  </div>
                ) : null}
              </div>

            </div>
          </div>

          {/* Additional Information Section */}
          <div className="mt-8 pt-8 border-t border-gray-200">
            <h3 className="text-lg font-semibold text-black mb-4">Additional Information</h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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

              <div>
                <label className="block text-sm font-medium text-black mb-2">FAQs</label>
                {product.faqs.map((faq, index) => (
                  <div key={index} className="mb-3 p-3 border border-gray-200 rounded-lg">
                    <div className="space-y-2">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Question</label>
                        <input
                          type="text"
                          value={faq.question}
                          onChange={(e) => {
                            const newFaqs = [...product.faqs];
                            newFaqs[index] = { ...faq, question: e.target.value };
                            setProduct({...product, faqs: newFaqs});
                          }}
                          className="w-full p-2 bg-white border border-gray-300 rounded text-black text-sm focus:border-black focus:outline-none"
                          placeholder="Enter question..."
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Answer</label>
                        <textarea
                          value={faq.answer}
                          onChange={(e) => {
                            const newFaqs = [...product.faqs];
                            newFaqs[index] = { ...faq, answer: e.target.value };
                            setProduct({...product, faqs: newFaqs});
                          }}
                          className="w-full p-2 bg-white border border-gray-300 rounded text-black text-sm focus:border-black focus:outline-none"
                          rows={2}
                          placeholder="Enter answer..."
                        />
                      </div>
                      {product.faqs.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const newFaqs = product.faqs.filter((_, i) => i !== index);
                            setProduct({...product, faqs: newFaqs});
                          }}
                          className="text-red-400 hover:text-red-300 text-xs"
                        >
                          Remove FAQ
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setProduct({
                      ...product,
                      faqs: [...product.faqs, { question: '', answer: '' }]
                    });
                  }}
                  className="w-full p-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-400 hover:border-white hover:text-black text-sm transition-colors"
                >
                  + Add FAQ
                </button>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="mt-8 flex justify-center">
            <button
              onClick={handleAddProduct}
              disabled={savingProduct}
              className="bg-black text-white px-8 py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {savingProduct ? 'Adding Product...' : 'Add Product'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddProductPage;