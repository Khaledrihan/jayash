import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../lib/mongodb';
import Newsletter from '../../../models/newsletter';

// POST - Subscribe to newsletter
export async function POST(request: NextRequest) {
  try {
    // Connect to database
    await dbConnect();

    // Parse request body
    const { email } = await request.json();

    // Validate email
    if (!email) {
      return NextResponse.json(
        {
          success: false,
          error: 'Email is required'
        },
        { status: 400 }
      );
    }

    // Check if email already exists
    const existingSubscriber = await Newsletter.findOne({ email: email.toLowerCase() });
    
    if (existingSubscriber) {
      return NextResponse.json(
        {
          success: false,
          error: 'Email already subscribed to newsletter'
        },
        { status: 409 } // Conflict status
      );
    }

    // Create new newsletter subscription
    const newSubscriber = new Newsletter({
      email: email.toLowerCase()
    });

    // Save to database
    await newSubscriber.save();

    console.log('✅ New newsletter subscriber:', email);

    return NextResponse.json({
      success: true,
      message: 'Successfully subscribed to newsletter',
      subscriber: {
        email: newSubscriber.email,
        subscribedAt: newSubscriber.subscribedAt
      }
    });

  } catch (error: unknown) {
    console.error('❌ Newsletter subscription error:', error);
    
    // Handle validation errors
    if (error instanceof Error && error.message.includes('validation')) {
      return NextResponse.json(
        {
          success: false,
          error: 'Please enter a valid email address'
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Failed to subscribe to newsletter'
      },
      { status: 500 }
    );
  }
}

// GET - Fetch all newsletter subscribers (for admin)
export async function GET(request: NextRequest) {
  try {
    // Connect to database
    await dbConnect();

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const skip = (page - 1) * limit;

    // Fetch subscribers with pagination
    const [subscribers, totalCount] = await Promise.all([
      Newsletter.find({ isActive: true })
        .sort({ subscribedAt: -1 })
        .skip(skip)
        .limit(limit),
      Newsletter.countDocuments({ isActive: true })
    ]);

    console.log(`✅ Fetched ${subscribers.length} newsletter subscribers`);

    return NextResponse.json({
      success: true,
      subscribers: subscribers.map(subscriber => ({
        _id: subscriber._id,
        email: subscriber.email,
        subscribedAt: subscriber.subscribedAt,
        isActive: subscriber.isActive,
        createdAt: subscriber.createdAt || subscriber.subscribedAt, // Fallback to subscribedAt if createdAt doesn't exist
        updatedAt: subscriber.updatedAt || subscriber.subscribedAt  // Fallback to subscribedAt if updatedAt doesn't exist
      })),
      pagination: {
        page,
        limit,
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      }
    });

  } catch (error: unknown) {
    console.error('❌ Newsletter fetch error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch newsletter subscribers'
      },
      { status: 500 }
    );
  }
}

