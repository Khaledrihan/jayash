'use client';
// Import React library for building components
import React from 'react'
// Import the existing navigation component
import Nav from '../../sections/Nav'
// Import Next.js Image component for optimized images
import Image from 'next/image';
// Import collection images - replace with actual Paris collection images
import ParisOneImage from '@/public/images/parisOne-image.jpg'; 
import ParisTwoImage from '@/public/images/parisTwo-image.jpg';
import ParisThreeIage from '@/public/images/parisThree-iage.jpg';
import ParisFourImage from '@/public/images/parisFour-image.jpg';
import ParisFiveImage from '@/public/images/parisFive-image.jpg';
import ParisSixImage from '@/public/images/parisSix-image.jpg';
import ParisSevenImage from '@/public/images/parisSeven-image.jpg';
import Footer from '@/app/sections/Footer';

// Paris collection page component
const ParisCollectionPage = () => {
  
  // ⚙️ CUSTOMIZE IMAGE SCALE HERE - Change this to make ALL images bigger or smaller:
  // Scale values: 1.0 = 100% width, 0.8 = 80% width, 0.6 = 60% width, 0.5 = 50% width
  const imageScale = {
    mobile: 0.9,    // 📱 iPhone: images take 95% of screen width - CHANGE THIS
    tablet: 0.9,    // 📱 Tablet: images take 85% of screen width - CHANGE THIS
    desktop: 0.5     // 💻 Laptop: images take 70% of screen width - CHANGE THIS
  };
  
  // Array of images for the Paris collection gallery
  // Add more images here as needed
  const galleryImages = [
    { id: 1, image: ParisOneImage },
    { id: 2, image: ParisTwoImage },
    { id: 3, image: ParisThreeIage },
    { id: 4, image: ParisFourImage },
    { id: 5, image: ParisFiveImage },
    {id: 6, image: ParisSixImage},
    { id: 7, image: ParisSevenImage },
  ];

  return (
    // Main container div that wraps everything
    <div className="min-h-screen bg-white">
      {/* Navigation component at the top */}
      <Nav />
      
      {/* Main content area for collection gallery - centered layout */}
      <main className="w-full pt-20 lg:pt-24 pb-16">
        <div className="w-full  mb-10 mt-10">
            <h1 className="text-2xl font-extralight text-gray-800 flex justify-center items-center">AW25 (Paris)</h1>
        </div>
        
        {/* Global CSS styles for responsive image sizing */}
        <style jsx global>{`
          /* Mobile scale - base style */
          .gallery-image-container {
            width: ${imageScale.mobile * 100}%;
          }
          /* Tablet scale - applies from 768px and up */
          @media (min-width: 768px) {
            .gallery-image-container {
              width: ${imageScale.tablet * 100}%;
            }
          }
          /* Desktop/laptop scale - applies from 1024px and up */
          @media (min-width: 1024px) {
            .gallery-image-container {
              width: ${imageScale.desktop * 100}%;
            }
          }
        `}</style>
        
        {/* Vertical stack of images - all centered */}
        <div className="flex flex-col items-center gap-8 md:gap-12 lg:gap-16">
          
          {/* Loop through gallery images and display each one centered */}
          {galleryImages.map((item) => (
            // Individual image container - centered with responsive width class
            <div 
              key={item.id}
              className="gallery-image-container relative overflow-hidden"
            >
              {/* Image wrapper */}
              <div 
                className="relative w-full"
                style={{
                  // Keep image aspect ratio
                  aspectRatio: '16/9'
                }}
              >
                {/* Next.js Image component */}
                <Image 
                  src={item.image} 
                  alt={`Paris Collection Image ${item.id}`}
                  className="object-cover w-full h-full"
                  fill
                  sizes={`(max-width: 768px) ${imageScale.mobile * 100}vw, (max-width: 1024px) ${imageScale.tablet * 100}vw, ${imageScale.desktop * 100}vw`}
                  priority={item.id === 1}
                />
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
export default ParisCollectionPage