import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../lib/mongodb';
import Product from '../../../models/product';
import { apiCache } from '../../../lib/cache';
import { revalidatePath } from 'next/cache';

// ✅ OPTIMIZED: Auto rendering with 5-minute revalidation
export const dynamic = 'auto';
export const revalidate = 300; // 5 minutes

// GET - Fetch all active products for frontend
export async function GET(request: NextRequest) {
  try {
    console.log('🚀 Products API called at:', new Date().toISOString());
    
    // Extract query parameters including pagination
    const { searchParams } = new URL(request.url);
    const featuredOnly = searchParams.get('featured') === 'true';
    const healthCheck = searchParams.get('health') === 'true';
    const nocache = searchParams.get('nocache') === 'true'; // ✅ Force bypass cache
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;
    
    if (healthCheck) {
      return NextResponse.json({
        success: true,
        message: 'Products API is working',
        timestamp: new Date().toISOString(),
        endpoint: '/api/products'
      });
    }
    
    // ✅ OPTIMIZED: Cache key includes pagination
    const cacheKey = `products:${featuredOnly ? 'featured' : 'all'}:${page}:${limit}`;
    
    // ✅ Check cache first (unless nocache=true for debugging)
    if (!nocache) {
      const cached = apiCache.get(cacheKey);
      if (cached) {
        console.log(`⚡ CACHE HIT: ${cacheKey} - INSTANT response!`);
        const response = NextResponse.json({
          ...cached,
          cached: true,
          cacheKey
        });
        // ✅ Smart cache headers for CDN caching
        response.headers.set('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
        return response;
      }
    } else {
      console.log('⚠️ CACHE BYPASSED - Forcing fresh MongoDB query');
    }
    
    console.log(`❌ CACHE MISS: ${cacheKey} - Fetching from MongoDB...`);

    try {
      console.log('🔌 Attempting MongoDB connection...');
      await dbConnect();
      console.log('✅ MongoDB connected for frontend products');

      const query = featuredOnly
        ? { isActive: true, categories: { $exists: true, $ne: [] } }
        : { isActive: true };

      console.log('🔍 Query:', query);
      console.log('🎯 Featured only:', featuredOnly);

      // ✅ OPTIMIZED: Use Promise.all for parallel execution + pagination
      const [activeProducts, total] = await Promise.all([
        Product.find(query)
          .select('name price originalPrice discount mainImage images video description promoCode variants stock isActive order showOutOfStockBadge showPreorderBadge categories specifications shippingInfo sizeGuide faqs detailedDescription cityPricing sizes createdAt')
          .skip(skip)
          .limit(limit)
          .sort({ createdAt: -1 })
          .lean(),
        Product.countDocuments(query)
      ]);
        
      console.log('⚡ Found', activeProducts.length, 'of', total, featuredOnly ? 'featured' : 'active', 'products from database!');
      
      // ✅ OPTIMIZED: Include pagination metadata
      const result = {
        success: true,
        products: activeProducts,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        },
        cached: false,
        timestamp: new Date().toISOString()
      };
      
      // ✅ Cache for 5 minutes
      apiCache.set(cacheKey, result, 300000);
      console.log(`💾 CACHED: ${cacheKey} for fast future requests`);

      const response = NextResponse.json(result);
      
      // ✅ CHANGED: Smart cache headers instead of no-cache
      response.headers.set('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
      
      return response;

    } catch (mongoError) {
      // ✅ NO FALLBACK - Only use MongoDB for real products
      console.error('❌ MongoDB connection error:', mongoError);
      return NextResponse.json(
        {
          success: false,
          error: 'Database connection failed. Please ensure MongoDB is running.',
          products: [],
          source: 'error',
          mongoError: mongoError instanceof Error ? mongoError.message : String(mongoError)
        },
        { status: 500 }
      );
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

// ✅ IMPROVED: Cache invalidation with Next.js revalidation
export function invalidateProductsCache() {
  apiCache.delete('products:all');
  apiCache.delete('products:featured');
  
  // ✅ NEW: Also revalidate Next.js pages
  try {
    revalidatePath('/shop');
    revalidatePath('/');
    revalidatePath('/api/products');
    console.log('🗑️ Products cache + pages invalidated');
  } catch (e) {
    console.log('⚠️ Revalidation warning (non-critical):', e);
  }
}