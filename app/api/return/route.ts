 import { NextRequest, NextResponse } from 'next/server';
 import dbConnect from '@/lib/mongodb';
 import Return from '@/models/return';
 
 export async function POST(request: NextRequest) {
   try {
     await dbConnect();
     const data = await request.json();
 
     const { email, orderNumber } = data;
 
     // Basic validation
     if (!email || !orderNumber) {
       return NextResponse.json(
         { success: false, error: 'Please provide both email and order number.' },
         { status: 400 }
       );
     }
 
     // Create the return request
     const returnRequest = await Return.create({
       email,
       orderNumber,
      
     });
 
     return NextResponse.json({
       success: true,
       message: 'Return request submitted successfully',
       data: returnRequest
     }, { status: 201 });
 
   } catch (error) {
     console.error('Error submitting return request:', error);
     return NextResponse.json(
       { success: false, error: 'Failed to submit return request. Please try again.' },
       { status: 500 }
     );
   }
 }
 