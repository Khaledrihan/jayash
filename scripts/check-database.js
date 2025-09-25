const { MongoClient } = require('mongodb');

async function checkDatabase() {
  const uri = process.env.MONGODB_URI;
  
  if (!uri) {
    console.error('❌ MONGODB_URI not found in environment variables');
    return;
  }

  try {
    console.log('🔗 Connecting to MongoDB...');
    const client = new MongoClient(uri);
    await client.connect();
    
    const db = client.db();
    console.log('✅ Connected to database:', db.databaseName);

    // Check collections and counts
    const collections = ['products', 'orders', 'promos', 'notifications', 'newsletters'];
    
    for (const collectionName of collections) {
      try {
        const count = await db.collection(collectionName).countDocuments();
        console.log(`📊 ${collectionName}: ${count} documents`);
        
        if (count > 0) {
          // Show sample document
          const sample = await db.collection(collectionName).findOne({});
          console.log(`   Sample ${collectionName}:`, JSON.stringify(sample, null, 2).substring(0, 200) + '...');
        }
      } catch (error) {
        console.log(`❌ Error checking ${collectionName}:`, error.message);
      }
    }

    await client.close();
    console.log('✅ Database check completed');

  } catch (error) {
    console.error('❌ Database connection error:', error.message);
  }
}

checkDatabase();

