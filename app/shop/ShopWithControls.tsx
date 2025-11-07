'use client';

import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Product } from "@/models/product";
import { ProductCard } from "./ProductCard";
import Link from "next/link";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ShopWithControlsProps {
  initialProducts: Product[];
}

export function ShopWithControls({ initialProducts }: ShopWithControlsProps) {
  const searchParams = useSearchParams();
  const categoryFromUrl = searchParams.get('category');
  
  const [currentPage, setCurrentPage] = useState<1 | 2>(1);
  const [currentCategory, setCurrentCategory] = useState(categoryFromUrl || 'All');
  const [selectedColor, setSelectedColor] = useState<string>('All');
  const [selectedSize, setSelectedSize] = useState<string>('All');
  const [selectedAvailability, setSelectedAvailability] = useState<string>('All');
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [lastRefresh, setLastRefresh] = useState<number>(Date.now());
  const [filterView, setFilterView] = useState<'main' | 'colors' | 'sizes' | 'availability'>('main');
  
  // Debug: Log all products and their categories on mount
  useEffect(() => {
    console.log('🛍️ All products loaded:', initialProducts.length);
    initialProducts.forEach(p => {
      if (p.categories && p.categories.length > 0) {
        console.log(`   - ${p.name}: categories =`, p.categories);
      }
    });
  }, [initialProducts]);
  
  // Update category when URL changes
  useEffect(() => {
    if (categoryFromUrl) {
      setCurrentCategory(categoryFromUrl);
      setCurrentPage(1);
    }
  }, [categoryFromUrl]);

  // Products per page - Show more products per page
  const PRODUCTS_PER_PAGE = 12;

  // Optimized: Remove auto-refresh for better performance
  // Products update instantly through cache invalidation from admin actions

  // Manual refresh function
  const handleRefreshProducts = async () => {
    try {
      console.log('🔄 Manual refresh triggered');
      const response = await fetch('/api/products?t=' + Date.now() + '&refresh=true', {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      });
      if (response.ok) {
        const data = await response.json();
        setProducts(data.products || []);
        setLastRefresh(Date.now());
        console.log('✅ Products refreshed manually');
      }
    } catch (error) {
      console.error('❌ Error refreshing products:', error);
    }
  };

  // Extract unique colors from all products
  const availableColors = useMemo(() => {
    const colors = new Set<string>();
    products.forEach(product => {
      if (product.variants && product.variants.length > 0) {
        product.variants.forEach(variant => {
          if (variant.name) colors.add(variant.name);
        });
      }
    });
    return ['All', ...Array.from(colors).sort()];
  }, [products]);

  // Extract unique sizes from all products
  const availableSizes = useMemo(() => {
    const sizes = new Set<string>();
    products.forEach(product => {
      if (product.sizes) {
        product.sizes.split(',').forEach(size => {
          const trimmed = size.trim();
          if (trimmed) sizes.add(trimmed);
        });
      }
    });
    return ['All', ...Array.from(sizes).sort()];
  }, [products]);

  // Apply multi-filter logic (category + color + size + availability)
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      // Filter by category first
      if (currentCategory !== 'All') {
        const hasCategory = product.categories && Array.isArray(product.categories) && 
          product.categories.some(cat => 
            cat.trim().toLowerCase() === currentCategory.trim().toLowerCase()
          );
        
        // Debug logging for category filtering
        if (!hasCategory && product.categories && product.categories.length > 0) {
          console.log(`Product "${product.name}" categories:`, product.categories, `Looking for: "${currentCategory}"`);
        }
        
        if (!hasCategory) return false;
      }

      // Filter by color
      if (selectedColor !== 'All') {
        const hasColor = product.variants?.some(variant => variant.name === selectedColor);
        if (!hasColor) return false;
      }

      // Filter by size
      if (selectedSize !== 'All') {
        const productSizes = product.sizes?.split(',').map(s => s.trim()) || [];
        if (!productSizes.includes(selectedSize)) return false;
      }

      // Filter by availability
      if (selectedAvailability === 'In Stock') {
        const totalStock = product.variants && product.variants.length > 0
          ? product.variants.reduce((sum, v) => sum + (v.stock || 0), 0)
          : product.stock || 0;
        if (totalStock <= 0) return false;
      } else if (selectedAvailability === 'Out of Stock') {
        const totalStock = product.variants && product.variants.length > 0
          ? product.variants.reduce((sum, v) => sum + (v.stock || 0), 0)
          : product.stock || 0;
        if (totalStock > 0) return false;
      }

      return true;
    });
  }, [products, currentCategory, selectedColor, selectedSize, selectedAvailability]);

  // Pagination logic
  const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);
  const hasPage2 = totalPages > 1;
  
  const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;
  const endIndex = startIndex + PRODUCTS_PER_PAGE;
  const currentProducts = filteredProducts.slice(startIndex, endIndex);

  const handlePageChange = (page: 1 | 2) => {
    setCurrentPage(page);
  };

  const handleCategoryChange = (category: string) => {
    setCurrentCategory(category);
    setCurrentPage(1);
  };

  const handleColorChange = (color: string) => {
    setSelectedColor(color);
    setCurrentPage(1);
  };

  const handleSizeChange = (size: string) => {
    setSelectedSize(size);
    setCurrentPage(1);
  };

  const handleAvailabilityChange = (availability: string) => {
    setSelectedAvailability(availability);
    setCurrentPage(1);
  };

  return (
    <>
      {/* Breadcrumb Navigation & View Controls - Combined in one line */}
      <div className="flex justify-between items-center mb-8">
        {/* Left Side - Breadcrumb */}
        <nav className="flex items-center text-sm text-neutral-600">
          <Link href="/" className="hover:text-black transition-colors">Home</Link>
          <svg className="mx-2 w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <a href="/shop" className="hover:text-black transition-colors">Shop</a>
          {currentCategory !== 'All' && (
            <>
              <svg className="mx-2 w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              <span className="text-black font-medium">{currentCategory}</span>
            </>
          )}
        </nav>
        
        {/* Right Side - View and Filter Controls */}
        <div className="flex items-center gap-6 text-sm">
          {/* View Controls - Desktop Only */}
          <div className="hidden lg:flex items-center gap-2">
            <span className="text-neutral-600">View:</span>
            <button 
              className={`transition-all ${
                currentPage === 1 
                  ? 'text-black underline hover:no-underline' 
                  : 'text-neutral-500 hover:text-black'
              }`}
              onClick={() => handlePageChange(1)}
            >
              One
            </button>
            <button 
              className={`transition-all ${
                currentPage === 2 && hasPage2
                  ? 'text-black underline hover:no-underline' 
                  : 'text-neutral-500 hover:text-black'
              } ${!hasPage2 ? 'opacity-50 cursor-not-allowed' : ''}`}
              onClick={() => handlePageChange(2)}
              disabled={!hasPage2}
            >
              Two
            </button>
          </div>
          
          {/* Filter By Control */}
          <div className="flex items-center gap-2">
            <span className="text-neutral-600">Filter By</span>
            <DropdownMenu onOpenChange={(open) => { if (!open) setFilterView('main'); }}>
              <DropdownMenuTrigger className="text-black hover:text-neutral-600 transition-colors flex items-center gap-1">
                +
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44 max-h-[70vh] overflow-y-auto overflow-x-hidden bg-white">
                {/* Main View */}
                {filterView === 'main' && (
                  <div className="animate-in fade-in slide-in-from-left-4 duration-200">
                    {/* Category Selection */}
                    <div className="px-2 py-1.5 border-b border-gray-200">
                      <div className="text-xs font-medium text-gray-500 mb-1.5">Category</div>
                      {['All', 'New Arrivals', 'Outerwear', 'Sweatshirts', 'Tops', 'Dresses', 'Skirts', 'Pants & Shorts'].map((category) => (
                        <DropdownMenuItem key={category} onClick={() => handleCategoryChange(category)}>
                          {category} {currentCategory === category && '✓'}
                        </DropdownMenuItem>
                      ))}
                    </div>
                    
                    {/* More Filters */}
                    <div className="px-2 py-1.5">
                      <div className="text-xs font-medium text-gray-500 mb-1.5">More Filters</div>
                      <button 
                        onClick={() => setFilterView('colors')}
                        className="w-full text-left px-2 py-1.5 text-sm hover:bg-gray-100 rounded flex items-center justify-between transition-all duration-200"
                      >
                        <span>Colors</span>
                        <svg className="w-4 h-4 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                      <button 
                        onClick={() => setFilterView('sizes')}
                        className="w-full text-left px-2 py-1.5 text-sm hover:bg-gray-100 rounded flex items-center justify-between transition-all duration-200"
                      >
                        <span>Sizes</span>
                        <svg className="w-4 h-4 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                      <button 
                        onClick={() => setFilterView('availability')}
                        className="w-full text-left px-2 py-1.5 text-sm hover:bg-gray-100 rounded flex items-center justify-between transition-all duration-200"
                      >
                        <span>Availability</span>
                        <svg className="w-4 h-4 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                    </div>
                  </div>
                )}

                {/* Colors View */}
                {filterView === 'colors' && (
                  <div className="animate-in fade-in slide-in-from-right-4 duration-200">
                    <div className="px-2 py-1.5 border-b border-gray-200">
                      <button 
                        onClick={() => setFilterView('main')}
                        className="flex items-center gap-2 text-sm text-gray-600 hover:text-black mb-2 transition-colors duration-200"
                      >
                        <svg className="w-4 h-4 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Back
                      </button>
                      <div className="text-xs font-medium text-gray-500 mb-1.5">Colors</div>
                    </div>
                    <div className="px-2 py-1.5">
                      {availableColors.map((color) => (
                        <DropdownMenuItem key={color} onClick={() => handleColorChange(color)}>
                          {color} {selectedColor === color && '✓'}
                        </DropdownMenuItem>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sizes View */}
                {filterView === 'sizes' && (
                  <div className="animate-in fade-in slide-in-from-right-4 duration-200">
                    <div className="px-2 py-1.5 border-b border-gray-200">
                      <button 
                        onClick={() => setFilterView('main')}
                        className="flex items-center gap-2 text-sm text-gray-600 hover:text-black mb-2 transition-colors duration-200"
                      >
                        <svg className="w-4 h-4 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Back
                      </button>
                      <div className="text-xs font-medium text-gray-500 mb-1.5">Sizes</div>
                    </div>
                    <div className="px-2 py-1.5">
                      {availableSizes.map((size) => (
                        <DropdownMenuItem key={size} onClick={() => handleSizeChange(size)}>
                          {size} {selectedSize === size && '✓'}
                        </DropdownMenuItem>
                      ))}
                    </div>
                  </div>
                )}

                {/* Availability View */}
                {filterView === 'availability' && (
                  <div className="animate-in fade-in slide-in-from-right-4 duration-200">
                    <div className="px-2 py-1.5 border-b border-gray-200">
                      <button 
                        onClick={() => setFilterView('main')}
                        className="flex items-center gap-2 text-sm text-gray-600 hover:text-black mb-2 transition-colors duration-200"
                      >
                        <svg className="w-4 h-4 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        Back
                      </button>
                      <div className="text-xs font-medium text-gray-500 mb-1.5">Availability</div>
                    </div>
                    <div className="px-2 py-1.5">
                      <DropdownMenuItem onClick={() => handleAvailabilityChange('All')}>
                        All {selectedAvailability === 'All' && '✓'}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleAvailabilityChange('In Stock')}>
                        In Stock {selectedAvailability === 'In Stock' && '✓'}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleAvailabilityChange('Out of Stock')}>
                        Out of Stock {selectedAvailability === 'Out of Stock' && '✓'}
                      </DropdownMenuItem>
                    </div>
                  </div>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Shop Title */}
      <div className="text-center mb-12">
        <h1 className="text-2xl font-light tracking-wide text-black mb-6">
          Shop
        </h1>
      </div>

      {/* Products Grid - Mobile: 2 cols, Desktop: 4 cols */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-8">
        {currentProducts.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
      
      {/* Pagination Info */}
      {filteredProducts.length > PRODUCTS_PER_PAGE && (
        <div className="mt-8 text-center text-sm text-neutral-500">
          Page {currentPage} of {totalPages} • {filteredProducts.length} products
        </div>
      )}

      {/* No products message */}
      {currentProducts.length === 0 && (
        <div className="text-center py-12">
          <p className="text-neutral-500">No products found for the selected filter.</p>
        </div>
      )}
    </>
  );
}
