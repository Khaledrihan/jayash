'use client';

import { useState, useMemo, useEffect } from 'react';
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
  const [currentPage, setCurrentPage] = useState<1 | 2>(1);
  const [currentFilter, setCurrentFilter] = useState('All');
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [lastRefresh, setLastRefresh] = useState<number>(Date.now());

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

  // Apply category filter logic
  const filteredProducts = useMemo(() => {
    let filtered = products;
    
    if (currentFilter === 'All') {
      // Show all products
      filtered = products;
      console.log(`📊 Showing all ${products.length} products`);
    } else if (['Trousers', 'Outerwear', 'Skirts', 'Tops'].includes(currentFilter)) {
      // Filter by selected category
      filtered = products.filter(product => {
        const hasCategory = product.categories && Array.isArray(product.categories) && product.categories.includes(currentFilter);
        console.log(`🔍 Product "${product.name}" categories:`, product.categories, 'includes', currentFilter, '?', hasCategory);
        return hasCategory;
      });
      console.log(`📊 Found ${filtered.length} products in "${currentFilter}" category out of ${products.length} total products`);
    } else {
      // Fallback for any other filters
      filtered = products;
    }
    
    return filtered;
  }, [products, currentFilter]);

  // Pagination logic
  const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);
  const hasPage2 = totalPages > 1;
  
  const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;
  const endIndex = startIndex + PRODUCTS_PER_PAGE;
  const currentProducts = filteredProducts.slice(startIndex, endIndex);

  const handlePageChange = (page: 1 | 2) => {
    setCurrentPage(page);
    console.log('Page changed to:', page);
  };

  const handleFilterChange = (filter: string) => {
    setCurrentFilter(filter);
    setCurrentPage(1); // Reset to first page when filtering
    console.log('Filter changed to:', filter);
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
          {currentFilter !== 'All' && (
            <>
              <svg className="mx-2 w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              <span className="text-black font-medium">{currentFilter}</span>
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
          
          {/* Filter By */}
          <div className="flex items-center gap-2">
            <span className="text-neutral-600">Filter By</span>
            <DropdownMenu>
              <DropdownMenuTrigger className="text-black hover:text-neutral-600 transition-colors flex items-center gap-1">
                {currentFilter}
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 9l-7 7-7-7" />
                </svg>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem onClick={() => handleFilterChange('All')}>
                  All Products
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleFilterChange('Trousers')}>
                  Trousers
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleFilterChange('Outerwear')}>
                  Outerwear
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleFilterChange('Skirts')}>
                  Skirts
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleFilterChange('Tops')}>
                  Tops
                </DropdownMenuItem>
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
          Collection
        </h1>
        
        {/* Category Buttons */}
        <div className="flex flex-wrap justify-center items-center gap-2 sm:gap-4 mb-8">
          {['All', 'Trousers', 'Outerwear', 'Skirts', 'Tops'].map((category) => (
            <button
              key={category}
              onClick={() => handleFilterChange(category)}
              className={`px-4 sm:px-6 py-2 text-sm sm:text-base font-light tracking-wide transition-colors border-b-2 ${
                currentFilter === category
                  ? 'text-black border-black'
                  : 'text-neutral-600 border-transparent hover:text-black hover:border-gray-300'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Current Category Display */}
        <div className="text-xs text-neutral-500 uppercase tracking-wider">
          {currentFilter === 'All' ? 'Showing all products' : `Category: ${currentFilter}`}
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
          {currentFilter !== 'All' && ` (filtered by ${currentFilter})`}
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
