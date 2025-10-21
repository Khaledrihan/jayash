import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../../lib/mongodb';
import Product from '../../../../models/product';
import { productCache } from '../../../../lib/cache';
import { promises as fs } from 'fs';
import path from 'path';

// Configure route for optimal performance
export const dynamic = 'force-dynamic';
export const revalidate = 60; // Revalidate every 60 seconds

// GET - Fetch single product by ID
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params;
    const productId = params.id;
    const cacheKey = `product:detail:${productId}`;
    
    // ⚡ ULTRA-FAST: Check cache first (sub-millisecond response)
    const cachedProduct = productCache.get<any>(cacheKey);
    if (cachedProduct) {
      console.log('⚡ LIGHTNING FAST: Product served from cache!');
      const response = NextResponse.json({
        success: true,
        product: cachedProduct,
        cached: true
      });
      // Add aggressive cache headers for browser caching
      response.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
      return response;
    }
    
    console.log('🔍 Cache miss, fetching from DB:', productId);
    
    try {
      // Try MongoDB first
      await dbConnect();
      
      // 🚀 OPTIMIZED QUERY: Select ALL fields for complete product details + lean for 3x speed
      const product = await Product.findById(productId)
        .select('name description price originalPrice discount mainImage images video stock variants cityPricing isActive isFeatured category tags specifications shippingInfo faqs detailedDescription promoCode showOutOfStockBadge showPreorderBadge order sizes sizeGuide categories')
        .lean() // 3x faster - returns plain objects
        .exec();
      
      if (!product) {
        return NextResponse.json(
          { success: false, error: 'Product not found' },
          { status: 404 }
        );
      }
      
      // ⚡ CACHE IT: Store for 10 minutes (longer for product details)
      productCache.set(cacheKey, product, 600000); // 10min cache
      
      console.log('✅ Product cached for ultra-fast future requests:', (product as any).name);
      
      const response = NextResponse.json({
        success: true,
        product: product,
        cached: false
      });
      // Add aggressive cache headers for browser caching
      response.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
      return response;
      
    } catch (mongoError) {
      console.error('❌ MongoDB error, using file fallback for product detail:', mongoError);
      
      // Fallback to file storage
      
      try {
        const dataFilePath = path.join(process.cwd(), 'data', 'products.json');
        
        // Read products from file
        let products = [];
        try {
          const data = await fs.readFile(dataFilePath, 'utf8');
          products = JSON.parse(data);
        } catch (e) {
          products = [];
        }
        
        // Find product by ID
        const product = products.find((p: unknown) =>
          p && typeof p === 'object' && '_id' in p && p._id === params.id
        );
        
        if (!product) {
          return NextResponse.json(
            { success: false, error: 'Product not found' },
            { status: 404 }
          );
        }
        
        console.log('✅ Found product in file:', product.name);
        
        return NextResponse.json({
          success: true,
          product: product
        });
        
      } catch (fileError) {
        console.error('❌ File fallback also failed for product detail:', fileError);
        throw fileError;
      }
    }
    
  } catch (error) {
    console.error('❌ Error fetching product by ID:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch product' },
      { status: 500 }
    );
  }
}

// DELETE - Delete product by ID
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params;
    const productId = params.id;
    
    console.log('🗑️ Deleting product:', productId);
    console.log('🔍 Product ID length:', productId.length);
    console.log('🔍 Product ID format valid:', /^[0-9a-fA-F]{24}$/.test(productId));
    
    // Validate MongoDB ObjectId format
    if (!productId || productId.length !== 24 || !/^[0-9a-fA-F]{24}$/.test(productId)) {
      console.log('❌ Invalid product ID format:', productId);
      return NextResponse.json(
        { success: false, error: 'Invalid product ID format' },
        { status: 400 }
      );
    }
    
    try {
      // Connect to MongoDB
      console.log('🔌 Connecting to MongoDB for deletion...');
      await dbConnect();
      console.log('✅ MongoDB connected successfully for deletion');
      
      // Find and delete the product
      console.log('🔍 Looking for product to delete:', productId);
      const deletedProduct = await Product.findByIdAndDelete(productId);
      console.log('🗑️ Delete operation result:', deletedProduct ? 'Found and deleted' : 'Not found');
      
      if (!deletedProduct) {
        console.log('❌ Product not found in MongoDB:', productId);
        return NextResponse.json(
          { success: false, error: 'Product not found in database' },
          { status: 404 }
        );
      }
      
      // Clear cache for this product and invalidate all caches
      const { invalidateProductCache, apiCache } = require('../../../../lib/cache');
      invalidateProductCache(productId);
      
      // Force clear ALL API caches for immediate shop page updates
      apiCache.clear();
      console.log('🗑️ All API caches cleared for instant shop page refresh');
      
      console.log('✅ Product successfully deleted from MongoDB:', deletedProduct.name);
      
      return NextResponse.json({
        success: true,
        message: 'Product deleted successfully',
        deletedProduct: {
          id: deletedProduct._id,
          name: deletedProduct.name
        }
      });
      
    } catch (mongoError) {
      console.error('❌ MongoDB deletion error, using file fallback:', mongoError);
      
      // Fallback to file storage
      try {
        const dataFilePath = path.join(process.cwd(), 'data', 'products.json');
        
        // Read products from file
        let products = [];
        try {
          const data = await fs.readFile(dataFilePath, 'utf8');
          products = JSON.parse(data);
        } catch (e) {
          products = [];
        }
        
        // Find product index
        const productIndex = products.findIndex((p: any) => p._id === productId);
        
        if (productIndex === -1) {
          return NextResponse.json(
            { success: false, error: 'Product not found' },
            { status: 404 }
          );
        }
        
        // Remove product from array
        const deletedProduct = products.splice(productIndex, 1)[0];
        
        // Write updated products back to file
        await fs.writeFile(dataFilePath, JSON.stringify(products, null, 2));
        
        console.log('✅ Product successfully deleted from file:', deletedProduct.name);
        
        return NextResponse.json({
          success: true,
          message: 'Product deleted successfully',
          deletedProduct: {
            id: deletedProduct._id,
            name: deletedProduct.name
          }
        });
        
      } catch (fileError) {
        console.error('❌ File fallback deletion also failed:', fileError);
        throw fileError;
      }
    }
    
  } catch (error) {
    console.error('❌ Error deleting product:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete product' },
      { status: 500 }
    );
  }
}


