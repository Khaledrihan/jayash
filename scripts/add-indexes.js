// Script to add database indexes for optimal performance
// Run this once: node scripts/add-indexes.js

const mongoose = require('mongoose');

async function addIndexes() {
  try {
    // Connect to MongoDB using the same URI from environment
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/alkadyy-dev';
    
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    const productsCollection = db.collection('products');

    console.log('📊 Creating performance indexes...');

    // ✅ Index 1: Active products sorted by creation date
    // This speeds up the main products query
    await productsCollection.createIndex(
      { isActive: 1, createdAt: -1 },
      { 
        background: true,
        name: 'idx_active_created'
      }
    );
    console.log('  ✅ Created index: idx_active_created');

    // ✅ Index 2: Category filtering with active status
    // This speeds up category-based queries
    await productsCollection.createIndex(
      { categories: 1, isActive: 1 },
      { 
        background: true,
        name: 'idx_categories_active'
      }
    );
    console.log('  ✅ Created index: idx_categories_active');

    // ✅ Index 3: Price sorting with active status
    // This speeds up price-based sorting and filtering
    await productsCollection.createIndex(
      { price: 1, isActive: 1 },
      { 
        background: true,
        name: 'idx_price_active'
      }
    );
    console.log('  ✅ Created index: idx_price_active');

    // ✅ Index 4: Text search for product search functionality
    // This enables fast full-text search
    try {
      await productsCollection.createIndex(
        { name: 'text', description: 'text', categories: 'text' },
        { 
          background: true,
          weights: { 
            name: 10,        // Product name is most important
            categories: 5,   // Categories are moderately important
            description: 1   // Description is least important
          },
          name: 'idx_text_search'
        }
      );
      console.log('  ✅ Created index: idx_text_search (full-text search)');
    } catch (error) {
      if (error.code === 85) {
        console.log('  ℹ️  Text index already exists, skipping');
      } else {
        throw error;
      }
    }

    // ✅ Index 5: Featured products (categories exist)
    // This speeds up featured product queries
    await productsCollection.createIndex(
      { 
        isActive: 1, 
        'categories.0': 1  // Check if categories array has at least one element
      },
      { 
        background: true,
        name: 'idx_featured_products'
      }
    );
    console.log('  ✅ Created index: idx_featured_products');

    // ✅ Index 6: Stock availability
    // This speeds up out-of-stock filtering
    await productsCollection.createIndex(
      { stock: 1, isActive: 1 },
      { 
        background: true,
        name: 'idx_stock_active'
      }
    );
    console.log('  ✅ Created index: idx_stock_active');

    console.log('\n🎉 All indexes created successfully!');
    console.log('📈 Your database queries should now be much faster');
    
    // Show existing indexes
    console.log('\n📋 Current indexes:');
    const indexes = await productsCollection.indexes();
    indexes.forEach((index, i) => {
      console.log(`  ${i + 1}. ${index.name || 'unnamed'}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error creating indexes:', error.message);
    console.error('Details:', error);
    process.exit(1);
  }
}

// Run the function
addIndexes();

