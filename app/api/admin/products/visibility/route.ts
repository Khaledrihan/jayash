// API route for toggling all products visibility (Admin only)
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../../../lib/mongodb';
import Product from '../../../../../models/product';

// GET - Get current visibility status of all products
export async function GET(request: NextRequest) {
  try {
    // Connect to MongoDB
    await dbConnect();
    
    // Count total products and active products
    const totalProducts = await Product.countDocuments();
    const activeProducts = await Product.countDocuments({ isActive: true });
    const hiddenProducts = totalProducts - activeProducts;
    
    // All products are visible if all are active
    const allVisible = activeProducts === totalProducts && totalProducts > 0;
    
    return NextResponse.json({
      success: true,
      data: {
        allVisible,
        totalProducts,
        activeProducts,
        hiddenProducts
      }
    });
    
  } catch (error) {
    console.error('Error getting products visibility:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to get products visibility' },
      { status: 500 }
    );
  }
}

// POST - Toggle visibility of all products
export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json();
    const { visible } = body;
    
    // Validate input
    if (typeof visible !== 'boolean') {
      return NextResponse.json(
        { success: false, message: 'Invalid visibility value' },
        { status: 400 }
      );
    }
    
    // Connect to MongoDB
    await dbConnect();
    
    // Update all products' isActive field
    const result = await Product.updateMany(
      {},
      { $set: { isActive: visible } }
    );
    
    console.log(`✅ Updated ${result.modifiedCount} products visibility to: ${visible}`);
    
    return NextResponse.json({
      success: true,
      message: `All products are now ${visible ? 'visible' : 'hidden'}`,
      data: {
        updatedCount: result.modifiedCount,
        visible
      }
    });
    
  } catch (error) {
    console.error('Error toggling products visibility:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to toggle products visibility' },
      { status: 500 }
    );
  }
}

