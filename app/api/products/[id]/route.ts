import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../../lib/mongodb';
import Product from '../../../../models/product';
import { productCache, apiCache, invalidateProductCache } from '../../../../lib/cache'; // ✅ CHANGED: Added imports
import { promises as fs } from 'fs';
import path from 'path';
import { revalidatePath } from 'next/cache'; // ✅ NEW: Added

export const dynamic = 'force-dynamic';
export const revalidate = 60;

// GET - Fetch single product by ID
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const params = await context.params;
    const productId = params.id;
    const cacheKey = `product:detail:${productId}`;
    
    const cachedProduct = productCache.get<any>(cacheKey);
    if (cachedProduct) {
      console.log('⚡ LIGHTNING FAST: Product served from cache!');
      const response = NextResponse.json({
        success: true,
        product: cachedProduct,
        cached: true
      });
      response.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
      return response;
    }
    
    console.log('🔍 Cache miss, fetching from DB:', productId);
    
    try {
      await dbConnect();
      
      const product = await Product.findById(productId)
        .select('name description price originalPrice discount mainImage images video stock variants cityPricing isActive isFeatured category tags specifications shippingInfo faqs detailedDescription promoCode showOutOfStockBadge showPreorderBadge order sizes sizeGuide categories')
        .lean()
        .exec();
      
      if (!product) {
        return NextResponse.json(
          { success: false, error: 'Product not found' },
          { status: 404 }
        );
      }
      
      productCache.set(cacheKey, product, 600000);
      
      console.log('✅ Product cached for ultra-fast future requests:', (product as any).name);
      
      const response = NextResponse.json({
        success: true,
        product: product,
        cached: false
      });
      response.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
      return response;
      
    } catch (mongoError) {
      console.error('❌ MongoDB error, using file fallback for product detail:', mongoError);
      
      try {
        const dataFilePath = path.join(process.cwd(), 'data', 'products.json');
        
        let products = [];
        try {
          const data = await fs.readFile(dataFilePath, 'utf8');
          products = JSON.parse(data);
        } catch (e) {
          products = [];
        }
        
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
    
    console.log('🗑️ Attempting to delete product:', productId);
    console.log('🔍 Product ID length:', productId.length);
    console.log('🔍 Product ID format valid:', /^[0-9a-fA-F]{24}$/.test(productId));
    
    if (!productId || productId.length !== 24 || !/^[0-9a-fA-F]{24}$/.test(productId)) {
      console.log('❌ Invalid product ID format:', productId);
      return NextResponse.json(
        { success: false, error: 'Invalid product ID format' },
        { status: 400 }
      );
    }
    
    let deletedProduct = null;
    let deletionSuccessful = false;
    
    try {
      console.log('🔌 Connecting to MongoDB for deletion...');
      await dbConnect();
      console.log('✅ MongoDB connected successfully');
      
      console.log('🔍 Looking for product to delete:', productId);
      deletedProduct = await Product.findByIdAndDelete(productId);
      console.log('🗑️ MongoDB delete result:', deletedProduct ? 'Found and deleted' : 'Not found');
      
      if (!deletedProduct) {
        console.log('❌ Product not found in MongoDB:', productId);
        return NextResponse.json(
          { success: false, error: 'Product not found in database' },
          { status: 404 }
        );
      }
      
      deletionSuccessful = true;
      console.log('✅ Product successfully deleted from MongoDB:', deletedProduct.name);
      
    } catch (mongoError) {
      console.error('❌ MongoDB deletion error, trying file fallback:', mongoError);
      
      try {
        const dataFilePath = path.join(process.cwd(), 'data', 'products.json');
        
        let products = [];
        try {
          const data = await fs.readFile(dataFilePath, 'utf8');
          products = JSON.parse(data);
        } catch (e) {
          console.error('❌ Could not read products file:', e);
          products = [];
        }
        
        const productIndex = products.findIndex((p: any) => p._id === productId);
        
        if (productIndex === -1) {
          console.log('❌ Product not found in file either:', productId);
          return NextResponse.json(
            { success: false, error: 'Product not found' },
            { status: 404 }
          );
        }
        
        deletedProduct = products.splice(productIndex, 1)[0];
        
        await fs.writeFile(dataFilePath, JSON.stringify(products, null, 2));
        
        deletionSuccessful = true;
        console.log('✅ Product successfully deleted from file:', deletedProduct.name);
        
      } catch (fileError) {
        console.error('❌ File fallback deletion also failed:', fileError);
        throw fileError;
      }
    }
    
    // ✅ NEW: Comprehensive cache clearing (happens regardless of MongoDB or file)
    if (deletionSuccessful && deletedProduct) {
      console.log('🗑️ Starting comprehensive cache clearing...');
      
      invalidateProductCache(productId);
      productCache.clear();
      apiCache.clear();
      console.log('✅ All caches cleared');
      
      // ✅ NEW: Revalidate Next.js pages
      try {
        revalidatePath('/shop');
        revalidatePath('/');
        revalidatePath('/api/products');
        revalidatePath(`/product/${productId}`);
        console.log('✅ Next.js pages revalidated (CDN cache cleared)');
      } catch (revalidateError) {
        console.error('⚠️ Revalidation warning (non-critical):', revalidateError);
      }
      
      console.log('🎉 CACHE CLEARING COMPLETE! Old data should be gone now.');
      
      return NextResponse.json({
        success: true,
        message: 'Product deleted successfully and all caches cleared',
        deletedProduct: {
          id: deletedProduct._id,
          name: deletedProduct.name
        },
        cacheCleared: true,
        timestamp: new Date().toISOString()
      });
    }
    
    return NextResponse.json(
      { success: false, error: 'Deletion failed' },
      { status: 500 }
    );
    
  } catch (error) {
    console.error('❌ Error deleting product:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete product', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}