'use client';
// Import React library for building components
import React from 'react'
// Import the existing navigation component
import Nav from '../sections/Nav'
// Import Next.js Image component for optimized images
import Image from 'next/image';
// Import collection images
import ParisOneImage from '@/public/images/parisOne-image.jpg';
// Import Next.js router for navigation
import { useRouter } from 'next/navigation';
import Footer from '../sections/Footer';

// Main collections page component
const CollectionsPage = () => {
  // Initialize router for navigation
  const router = useRouter();
  
  // ⚙️ CUSTOMIZE IMAGE SCALE HERE - Change these values to make image bigger or smaller:
  // Scale values: 1.0 = original size, 0.8 = 80% smaller, 0.6 = 60% smaller, 1.2 = 20% bigger
  // The image will shrink/grow but keep its natural aspect ratio!
  const imageScale = {
    mobile: 0.4,    // 📱 iPhone: 0.9 = 90% of original size - CHANGE THIS (try 0.7, 0.8, 1.0)
    tablet: 0.85,   // 📱 Tablet: 0.85 = 85% of original size - CHANGE THIS
    desktop: 0.7    // 💻 Laptop: 0.7 = 70% of original size - CHANGE THIS (smaller = more space on right for text)
  };

  // Array of collections - add more collections here
  const collections = [
    {
      id: 1,
      title: "AW25 (Paris)",
      date: "November 11, 2025",
      image: ParisOneImage,
      href: "/collections/paris"
    },
    
  ];

  return (
    // Main container div that wraps everything
    <div className="min-h-screen bg-white">
      {/* Navigation component at the top */}
      <Nav />
      
      {/* Main content area for collections - with padding for nav */}
      <main className="w-full pt-20 lg:pt-24 pb-16">
        {/* Container for all collections - vertical spacing between items */}
        <div className="w-full space-y-16 md:space-y-20 lg:space-y-24">
          
          {/* Loop through each collection and create a layout */}
          {collections.map((collection) => (
            // Individual collection container - relative for absolute text positioning
            <div 
              key={collection.id} 
              className="relative w-full px-4 lg:-mx-40"
            >
              {/* Flex container to hold the image */}
              <div className="flex  justify-start">
                
                {/* Image container - the image will scale based on imageScale values */}
                <div className="relative w-auto h-auto">
                  
                  {/* Desktop/laptop/tablet specific scaling using CSS transform */}
                  <style jsx>{`
                    /* Default mobile scale */
                    .scaled-image {
                      transform: scale(${imageScale.mobile});
                      transform-origin: left center;
                    }
                    /* Tablet scale */
                    @media (min-width: 768px) and (max-width: 1023px) {
                      .scaled-image {
                        transform: scale(${imageScale.tablet});
                      }
                    }
                    /* Desktop/laptop scale */
                    @media (min-width: 1024px) {
                      .scaled-image {
                        transform: scale(${imageScale.desktop});
                      }
                    }
                  `}</style>
                  
                  {/* Actual image wrapper with scaling class - clickable to navigate */}
                  <div 
                    className="relative w-[100vw] h-[70vh] md:h-[75vh] lg:h-[80vh] scaled-image cursor-pointer"
                    onClick={() => {
                      // Navigate to collection detail page when clicked
                      router.push(collection.href);
                    }}
                  >
                    {/* Next.js Image component - keeps its natural aspect ratio */}
                    <Image 
                      src={collection.image} 
                      alt={`Collection ${collection.title}`}
                      className="object-contain"
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 100vw, 100vw"
                      priority={collection.id === 1}
                    />
                  </div>
                </div>
                
                {/* Text container - absolutely positioned on the RIGHT side of screen */}
                <div className="absolute right-8 lg:right-24 top-1/2 -translate-y-1/2">
                  {/* Text alignment to the right */}
                  <div className="text-right">
                    {/* Collection title/season */}
                    <h2 className="text-sm md:text-base lg:text-lg font-extralight tracking-wide text-gray-800 mb-2">
                      {collection.title}
                    </h2>
                    {/* Collection date */}
                    <p className="text-xs md:text-sm lg:text-base font-extralight text-gray-600">
                      {collection.date}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
          
        </div>
      </main>
      <Footer />
    </div>
  )
}

// Export the component as default
export default CollectionsPage