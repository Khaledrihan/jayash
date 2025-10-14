'use client';

import { useState } from 'react';
import { Product } from "@/models/product";
import { ProductGrid } from "./ProductGrid";
import { ViewControls } from "./ViewControls";

interface ShopContentProps {
  initialProducts: Product[];
}

export function ShopContent({ initialProducts }: ShopContentProps) {
  const [view, setView] = useState<'one' | 'two'>('two');
  const [filter, setFilter] = useState('All');
  const [filteredProducts, setFilteredProducts] = useState(initialProducts);

  const handleViewChange = (newView: 'one' | 'two') => {
    setView(newView);
  };

  const handleFilterChange = (newFilter: string) => {
    setFilter(newFilter);
    
    // Apply filter logic
    let filtered = initialProducts;
    
    switch (newFilter) {
      case 'New Arrivals':
        // Filter by recent products (you can modify this logic)
        filtered = initialProducts.slice(0, Math.ceil(initialProducts.length / 2));
        break;
      case 'Best Sellers':
        // Filter by best sellers (you can add a bestseller field to your product model)
        filtered = initialProducts.filter(product => product.price && product.price > 50);
        break;
      case 'Sale Items':
        // Filter by sale items (products with discounts)
        filtered = initialProducts.filter(product => product.discount && product.discount > 0);
        break;
      default:
        filtered = initialProducts;
    }
    
    setFilteredProducts(filtered);
  };

  return (
    <>
      <ViewControls 
        onViewChange={handleViewChange}
        onFilterChange={handleFilterChange}
      />
      
      <div className="text-center mb-12">
        <h1 className="text-2xl font-light tracking-wide text-black mb-4">
          Shop All
        </h1>
        <p className="text-sm text-neutral-600 max-w-2xl mx-auto">
          Discover our complete collection of premium products, carefully curated for the modern lifestyle.
        </p>
      </div>

      {/* Products Grid with dynamic columns */}
      <div className={`grid gap-8 ${
        view === 'one' 
          ? 'grid-cols-1' 
          : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-2'
      }`}>
        {filteredProducts.map((product) => (
          <div key={product._id}>
            <ProductGrid initialProducts={[product]} />
          </div>
        ))}
      </div>
    </>
  );
}







