import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../lib/mongodb';
import Product from '../../../models/product';
import Order from '../../../models/order';

export async function GET() {
  try {
    await dbConnect();
    console.log('🔍 Testing database connection and data...');

    // Count documents in each collection
    const productCount = await Product.countDocuments();
    const orderCount = await Order.countDocuments();
    
    // Get sample products
    const sampleProducts = await Product.find().limit(3).select('name price isActive');
    
    // Get sample orders
    const sampleOrders = await Order.find().limit(3).select('orderId totalAmount status');

    const result = {
      success: true,
      database: 'Connected',
      collections: {
        products: {
          count: productCount,
          samples: sampleProducts
        },
        orders: {
          count: orderCount,
          samples: sampleOrders
        }
      }
    };

    console.log('📊 Database Test Results:', result);
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('❌ Database test failed:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      database: 'Failed to connect'
    }, { status: 500 });
  }
}

export async function POST() {
  try {
    await dbConnect();
    console.log('🔧 Creating sample data...');

    // Create sample products if none exist
    const existingProducts = await Product.countDocuments();
    if (existingProducts === 0) {
      const sampleProducts = [
        {
          name: 'Elegant Black Dress',
          price: 299,
          originalPrice: 399,
          discount: 25,
          mainImage: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500',
          images: ['https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500'],
          description: 'Beautiful elegant black dress perfect for any occasion',
          stock: 10,
          isActive: true,
          categories: ['dresses', 'formal'],
          variants: [
            { name: 'Small', size: 'S', color: 'Black', stock: 3 },
            { name: 'Medium', size: 'M', color: 'Black', stock: 4 },
            { name: 'Large', size: 'L', color: 'Black', stock: 3 }
          ]
        },
        {
          name: 'Casual White T-Shirt',
          price: 89,
          originalPrice: 120,
          discount: 26,
          mainImage: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500',
          images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500'],
          description: 'Comfortable casual white t-shirt for everyday wear',
          stock: 25,
          isActive: true,
          categories: ['tops', 'casual'],
          variants: [
            { name: 'Small', size: 'S', color: 'White', stock: 8 },
            { name: 'Medium', size: 'M', color: 'White', stock: 10 },
            { name: 'Large', size: 'L', color: 'White', stock: 7 }
          ]
        },
        {
          name: 'Designer Jeans',
          price: 199,
          originalPrice: 250,
          discount: 20,
          mainImage: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500',
          images: ['https://images.unsplash.com/photo-1542272604-787c3835535d?w=500'],
          description: 'Premium designer jeans with perfect fit',
          stock: 15,
          isActive: true,
          categories: ['bottoms', 'jeans'],
          variants: [
            { name: '28', size: '28', color: 'Blue', stock: 5 },
            { name: '30', size: '30', color: 'Blue', stock: 5 },
            { name: '32', size: '32', color: 'Blue', stock: 5 }
          ]
        }
      ];

      await Product.insertMany(sampleProducts);
      console.log('✅ Sample products created');
    }

    // Create sample orders if none exist
    const existingOrders = await Order.countDocuments();
    if (existingOrders === 0) {
      const sampleOrders = [
        {
          orderId: 'ORD-001',
          customerName: 'John Doe',
          customerEmail: 'john@example.com',
          customerPhone: '+201234567890',
          totalAmount: 299,
          status: 'completed',
          paymentMethod: 'cashOnDelivery',
          shippingAddress: {
            governorate: 'Cairo',
            city: 'New Cairo',
            address: '123 Main Street'
          },
          orderItems: [
            {
              name: 'Elegant Black Dress',
              quantity: 1,
              price: 299,
              variant: { name: 'Medium', size: 'M', color: 'Black' }
            }
          ]
        },
        {
          orderId: 'ORD-002',
          customerName: 'Jane Smith',
          customerEmail: 'jane@example.com',
          customerPhone: '+201234567891',
          totalAmount: 288,
          status: 'pending',
          paymentMethod: 'cashOnDelivery',
          shippingAddress: {
            governorate: 'Giza',
            city: 'Giza',
            address: '456 Oak Avenue'
          },
          orderItems: [
            {
              name: 'Casual White T-Shirt',
              quantity: 1,
              price: 89,
              variant: { name: 'Large', size: 'L', color: 'White' }
            },
            {
              name: 'Designer Jeans',
              quantity: 1,
              price: 199,
              variant: { name: '30', size: '30', color: 'Blue' }
            }
          ]
        }
      ];

      await Order.insertMany(sampleOrders);
      console.log('✅ Sample orders created');
    }

    return NextResponse.json({
      success: true,
      message: 'Sample data created successfully',
      data: {
        productsCreated: existingProducts === 0 ? 3 : 0,
        ordersCreated: existingOrders === 0 ? 2 : 0
      }
    });

  } catch (error) {
    console.error('❌ Failed to create sample data:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}


















