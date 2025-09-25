import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../../lib/mongodb';
import Product from '../../../../models/product';
import Order from '../../../../models/order';
import Promo from '../../../../models/promo';
import Notification from '../../../../models/notification';
import Newsletter from '../../../../models/newsletter';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    // Get counts for navigation stats
    const [productCount, orderCount, promoCount, notificationCount, subscriberCount] = await Promise.all([
      Product.countDocuments({ isActive: true }),
      Order.countDocuments({}),
      Promo.countDocuments({}),
      Notification.countDocuments({ isRead: false }), // Only unread notifications
      Newsletter.countDocuments({ isActive: true })
    ]);

    const stats = {
      products: productCount,
      orders: orderCount,
      promoCodes: promoCount,
      notifications: notificationCount, // Unread notifications count
      subscribers: subscriberCount
    };

    console.log('📊 Nav stats:', stats);

    return NextResponse.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('❌ Nav stats error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch navigation stats',
        data: {
          products: 0,
          orders: 0,
          promoCodes: 0,
          notifications: 0,
          subscribers: 0
        }
      },
      { status: 500 }
    );
  }
}
