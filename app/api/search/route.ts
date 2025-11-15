import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../lib/mongodb';
import Product from '../../../models/product';

// ✅ Search should always be fresh to show latest results
export const dynamic = 'force-dynamic';

// GET - Search products with MongoDB text search
export async function GET(request: NextRequest) {
  try {
    // Extract search query from URL
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q')?.trim() || '';
    
    // ✅ Return early if query is too short
    if (!query || query.length < 2) {
      return NextResponse.json({ 
        success: true, 
        products: [],
        count: 0,
        message: 'Query too short (minimum 2 characters)' 
      });
    }

    console.log('🔍 Search query:', query);

    // Connect to database
    await dbConnect();

    // ✅ OPTIMIZED: Use MongoDB text search (requires text index)
    // Fallback to regex search if text index doesn't exist
    let products;
    
    try {
      // Try text search first (fastest, requires index)
      products = await Product
        .find(
          { 
            $text: { $search: query },
            isActive: true 
          },
          { score: { $meta: 'textScore' } } // Get relevance score
        )
        .select('name price originalPrice discount mainImage stock categories') // ✅ Only essential fields
        .sort({ score: { $meta: 'textScore' } }) // ✅ Sort by relevance
        .limit(10) // ✅ Limit results for performance
        .lean(); // ✅ Return plain objects (faster)
      
      console.log(`✅ Text search found ${products.length} results`);
    } catch (error) {
      // Fallback to regex search if text index doesn't exist
      console.log('⚠️ Text search not available, using regex fallback');
      
      const searchRegex = new RegExp(query, 'i'); // Case-insensitive
      
      products = await Product
        .find({
          $or: [
            { name: searchRegex },
            { description: searchRegex },
            { categories: searchRegex }
          ],
          isActive: true
        })
        .select('name price originalPrice discount mainImage stock categories')
        .limit(10)
        .lean();
      
      console.log(`✅ Regex search found ${products.length} results`);
    }

    // Return results
    return NextResponse.json({
      success: true,
      products,
      count: products.length,
      query,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Search error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Search failed', 
        products: [],
        count: 0
      },
      { status: 500 }
    );
  }
}

