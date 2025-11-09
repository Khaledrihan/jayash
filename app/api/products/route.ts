import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import dbConnect from '../../../lib/mongodb';
import Product from '../../../models/product';
import { apiCache } from '../../../lib/cache';

// Configure route for optimal performance
export const dynamic = 'force-dynamic'; // Allow dynamic rendering
export const revalidate = 60; // Revalidate every 60 seconds

// File path for storing products (fallback only)
const dataFilePath = path.join(process.cwd(), 'data', 'products.json');

// GET - Fetch all active products for frontend
export async function GET(request: NextRequest) {
  try {
    console.log('🚀 Products API called at:', new Date().toISOString());
    
    // Check for featured parameter
    const { searchParams } = new URL(request.url);
    const featuredOnly = searchParams.get('featured') === 'true';
    
    // Health check parameter
    const healthCheck = searchParams.get('health') === 'true';
    
    // Simple health check response
    if (healthCheck) {
      return NextResponse.json({
        success: true,
        message: 'Products API is working',
        timestamp: new Date().toISOString(),
        endpoint: '/api/products'
      });
    }
    
    // 🚨 DISABLED CACHING: Users must see fresh data immediately!
    // No cache key, no cache check - always fetch fresh from database
    console.log('🛍️ Fetching FRESH products from MongoDB (no cache)...');

    try {
      // PRIMARY: Try MongoDB first for e-commerce data
      console.log('🔌 Attempting MongoDB connection...');
      await dbConnect();
      console.log('✅ MongoDB connected for frontend products');

      // Build query - now using categories instead of isFeatured
      const query = featuredOnly
        ? { isActive: true, categories: { $exists: true, $ne: [] } } // Products with categories (replacing featured)
        : { isActive: true };

      console.log('🔍 Query:', query);
      console.log('🎯 Featured only:', featuredOnly);

      // 🚀 OPTIMIZED: Fetch ALL product fields for complete frontend functionality + use lean queries
      const activeProducts = await Product.find(query)
        .select('name price originalPrice discount mainImage images video description promoCode variants stock isActive order showOutOfStockBadge showPreorderBadge categories specifications shippingInfo sizeGuide faqs detailedDescription cityPricing sizes createdAt')
        .sort({ createdAt: -1 }) // Sort by newest first
        .lean(); // 🚀 3x faster queries with lean()
      console.log('⚡ Found', activeProducts.length, featuredOnly ? 'featured' : 'active', 'products FRESH from database!');
      
      // Debug product categories with detailed info
      activeProducts.forEach(product => {
        console.log(`📦 Product: ${product.name}`);
        console.log(`   Categories:`, JSON.stringify(product.categories));
        console.log(`   IsActive: ${product.isActive}`);
      });

      // 🚨 NO CACHING: Always return fresh data
      // Users will see updates immediately when products change

      const response = NextResponse.json({
        success: true,
        products: activeProducts,
        count: activeProducts.length,
        cached: false,
        timestamp: new Date().toISOString() // Add timestamp for debugging
      });
      
      // 🚨 CRITICAL: Prevent browser caching - always fetch fresh!
      response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
      response.headers.set('Pragma', 'no-cache');
      response.headers.set('Expires', '0');
      
      return response;

    } catch (mongoError) {
      console.error('❌ MongoDB error, using JSON fallback:', mongoError);

      // FALLBACK: Use JSON file if MongoDB fails
      try {
        const data = await fs.readFile(dataFilePath, 'utf8');
        const allProducts = JSON.parse(data);

        // Filter products based on featured parameter and active status
        let activeProducts;
        if (featuredOnly) {
          // For featured products, filter by categories (replacing isFeatured)
          activeProducts = allProducts.filter((product: unknown) =>
            product && typeof product === 'object' && 
            'isActive' in product && product.isActive === true &&
            'categories' in product && Array.isArray(product.categories) && product.categories.length > 0
          );
        } else {
          // For regular products, filter by isActive
          activeProducts = allProducts.filter((product: unknown) =>
            product && typeof product === 'object' && 'isActive' in product && product.isActive === true
          );
        }

        console.log('✅ Found', activeProducts.length, featuredOnly ? 'featured' : 'active', 'products from JSON fallback');

        // 🚨 NO CACHING: Always return fresh data

        const response = NextResponse.json({
          success: true,
          products: activeProducts,
          count: activeProducts.length,
          cached: false,
          source: 'json',
          timestamp: new Date().toISOString()
        });
        
        // 🚨 CRITICAL: Prevent browser caching - always fetch fresh!
        response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
        response.headers.set('Pragma', 'no-cache');
        response.headers.set('Expires', '0');
        
        return response;

      } catch (fileError: unknown) {
        console.error('❌ JSON fallback also failed:', fileError instanceof Error ? fileError.message : String(fileError));
        return NextResponse.json(
          {
            success: false,
            error: 'Failed to fetch products from any source',
            products: [],
            source: 'error'
          },
          { status: 500 }
        );
      }
    }

  } catch (error: unknown) {
    console.error('❌ General error fetching products for frontend:', error instanceof Error ? error.message : String(error));
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch products',
        products: []
      },
      { status: 500 }
    );
  }
}

// Cache invalidation function
export function invalidateProductsCache() {
  apiCache.delete('products:all');
  apiCache.delete('products:featured');
  console.log('🗑️ Products cache invalidated');
}


