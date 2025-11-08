// API endpoint for generating presigned URLs for direct browser-to-S3 uploads
import { NextRequest, NextResponse } from 'next/server';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

// Configure S3 client with AWS credentials
const s3Client = new S3Client({
  region: process.env.ALKADY_AWS_REGION || process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.ALKADY_AWS_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.ALKADY_AWS_SECRET_ACCESS_KEY || process.env.AWS_SECRET_ACCESS_KEY || '',
  },
});

export async function POST(request: NextRequest) {
  try {
    console.log('🔑 Generating presigned URL...');

    // Check if AWS credentials are configured
    const accessKeyId = process.env.ALKADY_AWS_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.ALKADY_AWS_SECRET_ACCESS_KEY || process.env.AWS_SECRET_ACCESS_KEY;
    const bucketName = process.env.ALKADY_AWS_S3_BUCKET_NAME || process.env.AWS_S3_BUCKET_NAME;
    
    if (!accessKeyId || !secretAccessKey || !bucketName) {
      console.error('❌ AWS credentials not configured');
      return NextResponse.json(
        { 
          success: false, 
          error: 'AWS credentials not configured' 
        },
        { status: 500 }
      );
    }

    // Get file info from request
    const body = await request.json();
    const { fileName, fileType, fileSize } = body;

    if (!fileName || !fileType) {
      return NextResponse.json(
        { success: false, error: 'Missing fileName or fileType' },
        { status: 400 }
      );
    }

    console.log('📁 File info:', { fileName, fileType, fileSize });

    // Determine file type (image or video)
    const isVideo = fileType.startsWith('video/') || 
                   fileName.toLowerCase().endsWith('.mp4') ||
                   fileName.toLowerCase().endsWith('.mov') ||
                   fileName.toLowerCase().endsWith('.avi') ||
                   fileName.toLowerCase().endsWith('.webm');

    const resourceType = isVideo ? 'video' : 'image';

    // Generate unique filename with sanitization
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    
    // Extract and sanitize file extension
    const fileExtension = fileName.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    
    // Create S3-safe filename
    const s3Key = `${resourceType}s/${timestamp}-${randomString}.${fileExtension}`;

    console.log('📝 Generated S3 key:', s3Key);

    // Create presigned URL for PUT operation
    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: s3Key,
      ContentType: fileType,
    });

    // URL expires in 5 minutes
    const presignedUrl = await getSignedUrl(s3Client, command, { expiresIn: 300 });

    // Construct the public URL (what the file will be accessible at after upload)
    const region = process.env.ALKADY_AWS_REGION || process.env.AWS_REGION || 'us-east-1';
    const publicUrl = `https://${bucketName}.s3.${region}.amazonaws.com/${s3Key}`;

    console.log('✅ Presigned URL generated successfully');
    console.log('🔗 Public URL:', publicUrl);

    return NextResponse.json({
      success: true,
      presignedUrl,
      publicUrl,
      key: s3Key,
      resourceType,
    });

  } catch (error: any) {
    console.error('❌ Error generating presigned URL:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to generate presigned URL',
        details: error instanceof Error ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}




