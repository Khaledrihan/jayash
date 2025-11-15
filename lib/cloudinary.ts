import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export default cloudinary;

/**
 * ✅ OPTIMIZED: Optimize Cloudinary image URLs for better performance
 * Automatically adds WebP format, quality optimization, and responsive sizing
 * 
 * @param url - Original Cloudinary URL
 * @param width - Target width (default: 800px)
 * @param quality - Image quality (default: 'auto:good')
 * @returns Optimized Cloudinary URL
 */
export function optimizeCloudinaryUrl(
  url: string, 
  width?: number, 
  quality?: 'auto:low' | 'auto:good' | 'auto:best' | number
): string {
  // Return original URL if it's not a Cloudinary URL
  if (!url || !url.includes('cloudinary.com')) {
    return url;
  }

  // Build transformation parameters
  const transformations = [
    'f_auto',           // ✅ Auto format (WebP for supported browsers, fallback to original)
    `q_${quality || 'auto:good'}`, // ✅ Auto quality optimization
    width ? `w_${width}` : 'w_800', // ✅ Responsive width
    'c_limit',          // ✅ Don't upscale beyond original size
    'dpr_auto',         // ✅ Auto device pixel ratio for retina displays
  ].join(',');

  // Insert transformations into Cloudinary URL
  // Format: https://res.cloudinary.com/cloud/upload/transformations/path/file.jpg
  const optimizedUrl = url.replace('/upload/', `/upload/${transformations}/`);
  
  return optimizedUrl;
}

/**
 * ✅ Generate responsive image srcSet for Next.js Image component
 * Creates multiple sizes for different screen widths
 * 
 * @param url - Original Cloudinary URL
 * @param sizes - Array of widths to generate (default: [400, 800, 1200, 1600])
 * @returns srcSet string for img tag
 */
export function generateResponsiveSrcSet(
  url: string,
  sizes: number[] = [400, 800, 1200, 1600]
): string {
  if (!url || !url.includes('cloudinary.com')) {
    return url;
  }

  const srcSet = sizes
    .map(size => `${optimizeCloudinaryUrl(url, size)} ${size}w`)
    .join(', ');

  return srcSet;
}

/**
 * ✅ Optimize thumbnail images (small, low quality for fast loading)
 * Perfect for product grid thumbnails
 * 
 * @param url - Original Cloudinary URL
 * @returns Optimized thumbnail URL
 */
export function optimizeThumbnail(url: string): string {
  return optimizeCloudinaryUrl(url, 400, 'auto:good');
}

/**
 * ✅ Optimize product detail images (high quality for zoom)
 * Perfect for product detail pages
 * 
 * @param url - Original Cloudinary URL
 * @returns Optimized high-quality URL
 */
export function optimizeProductDetail(url: string): string {
  return optimizeCloudinaryUrl(url, 1200, 'auto:best');
}

