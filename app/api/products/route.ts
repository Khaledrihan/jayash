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
    // Check for featured parameter
    const { searchParams } = new URL(request.url);
    const featuredOnly = searchParams.get('featured') === 'true';
    const cacheKey = featuredOnly ? 'products:featured' : 'products:all';

    // ⚡ ULTRA-FAST: Check cache first (sub-millisecond response)
    const cachedProducts = apiCache.get<any[]>(cacheKey);
    if (cachedProducts && Array.isArray(cachedProducts)) {
      console.log('⚡ LIGHTNING FAST: Products served from cache!');
      const response = NextResponse.json({
        success: true,
        products: cachedProducts,
        count: cachedProducts.length,
        cached: true
      });
      // Add cache headers for browser caching
      response.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
      return response;
    }

    console.log('🛍️ Cache miss - fetching from MongoDB...');

    try {
      // PRIMARY: Try MongoDB first for e-commerce data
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
      console.log('⚡ Found', activeProducts.length, featuredOnly ? 'featured' : 'active', 'products LIGHTNING FAST!');
      
      // Debug product categories with detailed info
      activeProducts.forEach(product => {
        console.log(`📦 Product: ${product.name}`);
        console.log(`   Categories:`, JSON.stringify(product.categories));
        console.log(`   IsActive: ${product.isActive}`);
      });

      // ⚡ CACHE IT: Store for 60 seconds for optimal performance
      apiCache.set(cacheKey, activeProducts, 60000); // 60 second cache for better performance

      const response = NextResponse.json({
        success: true,
        products: activeProducts,
        count: activeProducts.length,
        cached: false
      });
      // Add cache headers for browser caching
      response.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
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

        // ⚡ CACHE IT: Store fallback results for ultra-fast future requests
        apiCache.set(cacheKey, activeProducts, 300000); // 5min cache

        return NextResponse.json({
          success: true,
          products: activeProducts,
          count: activeProducts.length,
          cached: false,
          source: 'json'
        });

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


