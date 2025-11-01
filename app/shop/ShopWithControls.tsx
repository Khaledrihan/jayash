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
        const hasCategory = product.categories && Array.isArray(product.categories) && product.categories.includes(currentCategory);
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
        
        {/* Right Side - View Controls */}
        <div className="flex items-center gap-6 text-sm">
          {/* Page Options (One = Page 1, Two = Page 2) */}
          <div className="flex items-center gap-2">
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
          
          {/* Filter By - With Nested Dropdowns */}
          <div className="flex items-center gap-2">
            <span className="text-neutral-600">Filter By</span>
            <DropdownMenu>
              <DropdownMenuTrigger className="text-black hover:text-neutral-600 transition-colors flex items-center gap-1">
                Filters
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 9l-7 7-7-7" />
                </svg>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {/* Colors Submenu */}
                <DropdownMenu>
                  <DropdownMenuTrigger className="w-full text-left px-2 py-1.5 text-sm hover:bg-gray-100 rounded cursor-pointer flex items-center justify-between">
                    <span>Colors</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent side="right" className="max-h-60 overflow-y-auto">
                    {availableColors.map((color) => (
                      <DropdownMenuItem key={color} onClick={() => handleColorChange(color)}>
                        {color} {selectedColor === color && '✓'}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Sizes Submenu */}
                <DropdownMenu>
                  <DropdownMenuTrigger className="w-full text-left px-2 py-1.5 text-sm hover:bg-gray-100 rounded cursor-pointer flex items-center justify-between">
                    <span>Sizes</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent side="right" className="max-h-60 overflow-y-auto">
                    {availableSizes.map((size) => (
                      <DropdownMenuItem key={size} onClick={() => handleSizeChange(size)}>
                        {size} {selectedSize === size && '✓'}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Availability Submenu */}
                <DropdownMenu>
                  <DropdownMenuTrigger className="w-full text-left px-2 py-1.5 text-sm hover:bg-gray-100 rounded cursor-pointer flex items-center justify-between">
                    <span>Availability</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent side="right">
                    <DropdownMenuItem onClick={() => handleAvailabilityChange('All')}>
                      All {selectedAvailability === 'All' && '✓'}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleAvailabilityChange('In Stock')}>
                      In Stock {selectedAvailability === 'In Stock' && '✓'}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleAvailabilityChange('Out of Stock')}>
                      Out of Stock {selectedAvailability === 'Out of Stock' && '✓'}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          
          {/* Refresh Button */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleRefreshProducts}
              className="text-neutral-600 hover:text-black transition-colors flex items-center gap-1 text-sm"
              title="Refresh products"
            >
              {/* <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span>Refresh</span> */}
            </button>
          </div>
        </div>
      </div>

      {/* Category Navigation */}
      <div className="text-center mb-12">
        <h1 className="text-2xl font-light tracking-wide text-black mb-6">
          Shop
        </h1>
        
        {/* Category Buttons */}
        <div className="flex flex-wrap justify-center items-center gap-2 sm:gap-4 mb-8">
          {['All', 'New Arrivals', 'Outerwear', 'Jackets', 'Sweatshirts', 'Tops', 'Dresses', 'Skirts', 'Pants & Shorts'].map((category) => (
            <button
              key={category}
              onClick={() => handleCategoryChange(category)}
              className={`px-4 sm:px-6 py-2 text-xs  font-light tracking-wide transition-colors border-b-2 ${
                currentCategory === category
                  ? 'text-black border-black'
                  : 'text-neutral-600 border-transparent hover:text-black hover:border-gray-300'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

      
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
