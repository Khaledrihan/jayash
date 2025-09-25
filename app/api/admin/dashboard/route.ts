import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../../lib/mongodb';
import Product from '../../../../models/product';
import Order from '../../../../models/order';
import PromoCode from '../../../../models/promo';
import Notification from '../../../../models/notification';
import Newsletter from '../../../../models/newsletter';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    // Get counts and stats for dashboard
    const [
      totalProducts,
      activeProducts,
      totalOrders,
      completedOrders,
      totalPromos,
      activePromos,
      totalNotifications,
      totalNewsletterSubscribers,
      activeNewsletterSubscribers,
      recentOrders
    ] = await Promise.all([
      Product.countDocuments({}),
      Product.countDocuments({ isActive: true }),
      Order.countDocuments({}),
      Order.countDocuments({ status: 'completed' }),
      PromoCode.countDocuments({}),
      PromoCode.countDocuments({ isActive: true }),
      Notification.countDocuments({}),
      Newsletter.countDocuments({}),
      Newsletter.countDocuments({ isActive: true }),
      Order.find({}).sort({ createdAt: -1 }).limit(5).select('orderId customer totalAmount status createdAt')
    ]);

    // Calculate revenue from completed orders
    const revenueData = await Order.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    const totalRevenue = revenueData[0]?.total || 0;

    // Calculate current month and previous month revenue for percentage change
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const previousMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const previousMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    const [currentMonthRevenue, previousMonthRevenue] = await Promise.all([
      Order.aggregate([
        { 
          $match: { 
            status: 'completed',
            createdAt: { $gte: currentMonthStart }
          } 
        },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      Order.aggregate([
        { 
          $match: { 
            status: 'completed',
            createdAt: { 
              $gte: previousMonthStart,
              $lte: previousMonthEnd
            }
          } 
        },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ])
    ]);

    const currentRevenue = currentMonthRevenue[0]?.total || 0;
    const previousRevenue = previousMonthRevenue[0]?.total || 0;
    
    // Calculate percentage change
    let revenueChange = '+0% from last month';
    if (previousRevenue > 0) {
      const percentageChange = ((currentRevenue - previousRevenue) / previousRevenue) * 100;
      const sign = percentageChange >= 0 ? '+' : '';
      revenueChange = `${sign}${percentageChange.toFixed(1)}% from last month`;
    } else if (currentRevenue > 0) {
      revenueChange = '+100% from last month';
    }

    // Mock chart data for the last 6 months
    const chartData = [
      { name: 'Jan', revenue: totalRevenue * 0.1 },
      { name: 'Feb', revenue: totalRevenue * 0.15 },
      { name: 'Mar', revenue: totalRevenue * 0.2 },
      { name: 'Apr', revenue: totalRevenue * 0.18 },
      { name: 'May', revenue: totalRevenue * 0.22 },
      { name: 'Jun', revenue: totalRevenue * 0.15 }
    ];

    // Format recent transactions
    const recentTransactions = recentOrders.map(order => ({
      id: order.orderId || order._id,
      user: order.customer?.name || 'Customer',
      email: order.customer?.email || 'customer@example.com',
      amount: `L.E ${order.totalAmount}`,
      status: order.status,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(order.customer?.name || 'Customer')}&background=random`
    }));

    const dashboardData = {
      cards: [
        {
          title: 'Total Revenue',
          value: `L.E ${totalRevenue.toLocaleString()}`,
          icon: 'DollarSign',
          change: revenueChange,
          subtitle: 'Revenue from completed orders'
        },
        {
          title: 'Active Products',
          value: activeProducts.toString(),
          icon: 'Users',
          change: `${totalProducts} total products`,
          subtitle: 'Products currently available'
        },
        {
          title: 'Total Orders',
          value: totalOrders.toString(),
          icon: 'CreditCard',
          change: `${completedOrders} completed`,
          subtitle: 'Orders received'
        },
        {
          title: 'Newsletter Subscribers',
          value: activeNewsletterSubscribers.toString(),
          icon: 'Mail',
          change: `${totalNewsletterSubscribers} total subscribers`,
          subtitle: 'Active newsletter subscribers'
        }
      ],
      chartData,
      recentTransactions,
      summaryStats: {
        totalEmployees: totalProducts,
        totalInterns: totalOrders,
        totalEvents: totalPromos,
        totalForms: totalNotifications,
        activeEmployees: activeProducts,
        activeInterns: completedOrders,
        upcomingEvents: activePromos,
        pendingForms: totalNotifications
      }
    };

    return NextResponse.json({
      success: true,
      data: dashboardData
    });

  } catch (error) {
    console.error('❌ Dashboard API error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch dashboard data',
        data: null
      },
      { status: 500 }
    );
  }
}



