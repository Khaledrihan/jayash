'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
// FULL QUALITY IMAGES - No compression or quality loss!
import oneImage from '@/public/images/one-image.jpg';
import twoImage from '@/public/images/two-image.jpg';

// 🔥 CACHE BUSTER - Change this number to force browser refresh: v2.0
const COMPONENT_VERSION = '2.0';

const Explore = () => {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [sliderPos, setSliderPos] = useState(50); // Percentage (0-100)
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  // Handle Add to Cart button click
  const handleAddToCart = () => {
    setIsAddingToCart(true);
    // Navigate to shop page to see all products
    router.push('/shop');
  };

  // Handle slider drag
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.isPrimary === false) return;
    if (!containerRef.current) return;

    const container = containerRef.current;
    const rect = container.getBoundingClientRect();

    const handlePointerMove = (moveEvent: PointerEvent) => {
      if (moveEvent.isPrimary === false) return;
      const x = moveEvent.clientX - rect.left;
      const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
      setSliderPos(percentage);
    };

    const handlePointerUp = () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };
  return (
    <section 
      key={`explore-${COMPONENT_VERSION}`}
      className="relative w-full min-h-screen flex items-center py-16 sm:py-20 lg:py-0"
      data-version={COMPONENT_VERSION}
    >
      {/* 
        TWO-COLUMN LAYOUT: Left = Heading, Right = Image Slider
        🔥 Cache version: {COMPONENT_VERSION} - This forces fresh content!
      */}
      <div className="w-full max-w-[1800px] mx-auto px-8 lg:px-12 xl:px-16">
        
        {/* Grid Layout: 2 columns on desktop, 1 column on mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          
          {/* LEFT COLUMN - HEADING */}
          <div className="space-y-8">
            {/* 
              HEADING CUSTOMIZATION:
              - Text size: text-4xl, text-5xl, text-6xl, text-7xl, text-8xl
              - Font weight: font-light, font-normal, font-medium, font-semibold, font-bold
              - Change "WORTH THE WAIT" to whatever you want!
            */}
           
            {/* PRODUCT DESCRIPTION - Shows on DESKTOP (below H1) - CENTERED & COMPACT */}
            <div className="hidden lg:flex flex-col items-center justify-center space-y-4 mt-8 max-w-md mx-auto">
            <h1 className="text-5xl   text-black font-normal leading-tight tracking-tight text-center">
            Worth the wait jayash tops
            </h1>
            
              <h2 className="text-xl font-light text-black  text-center">
                Axis Top
              </h2>
              <p className="text-xl font-light text-black text-center">
                $ ay rakam hena
              </p>
              <button 
                onClick={handleAddToCart}
                disabled={isAddingToCart}
                className="w-full py-4 text-sm font-medium tracking-wide transition-colors bg-black hover:bg-gray-900 text-white disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isAddingToCart ? 'Loading...' : 'Add to Shopping Bag'}
              </button>
              <div className="space-y-2 text-xs text-gray-600 text-center max-w-xs">
                <p className="font-medium">PURE WHITE.</p>
                <p>Dropped shoulder with a single back seam. Hand-draped front panels shaped directly on the form. Minimal construction emphasizing line and intention.</p>
                <p>100% Italian viscose.</p>
                
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN - IMAGE SLIDER */}
          <div>
            {/* 
              IMAGE SLIDER HEIGHT CONTROL:
              Change h-[XXXvh] values below to adjust height
              - h-[50vh] = Half screen (small)
              - h-[60vh] = 60% screen (medium) ← CURRENT
              - h-[70vh] = 70% screen (large)
              - h-[80vh] = 80% screen (huge)
            */}
            <div 
              ref={containerRef}
              className="relative w-full h-[70vh] sm:h-[80vh] lg:h-[70vh] overflow-hidden select-none rounded-lg"
              style={{ touchAction: 'none' }}
            >
          {/* Right Image (Background - Full Quality, Full Image Visible) */}
          <div className="absolute inset-0 w-full h-full">
            <Image
              src={twoImage}
              alt="After"
              fill
              className="object-contain"
              quality={100}
              priority
            />
          </div>

          {/* Left Image (Overlay - Full Quality with clip, Full Image Visible) */}
          <div 
            className="absolute inset-0 w-full h-full"
            style={{ 
              clipPath: `inset(0 ${100 - sliderPos}% 0 0)`
            }}
          >
            <Image
              src={oneImage}
              alt="Before"
              fill
              className="object-contain"
              quality={100}
              priority
            />
          </div>

          {/* Slider Line */}
          <div
            className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize z-10"
            style={{ left: `${sliderPos}%` }}
            onPointerDown={handlePointerDown}
          >
            {/* Slider Handle */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
              <div className="flex gap-1">
                <div className="w-0.5 h-6 bg-black"></div>
                <div className="w-0.5 h-6 bg-black"></div>
              </div>
            </div>
          </div>
        </div>
        
        {/* PRODUCT DESCRIPTION - Shows on MOBILE (below image) - CENTERED & COMPACT */}
        <div className="lg:hidden flex flex-col items-center justify-center space-y-4 mt-8 max-w-md mx-auto px-4">
          <h2 className="text-xl font-light text-black  text-center">
            Axis Top
          </h2>
          <p className="text-xl font-light text-black text-center">
            $ay rakam hena
          </p>
          <button 
            onClick={handleAddToCart}
            disabled={isAddingToCart}
            className="w-full py-4 text-sm font-medium tracking-wide transition-colors bg-black hover:bg-gray-900 text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isAddingToCart ? 'Loading...' : 'Add to Shopping Bag'}
          </button>
          <div className="space-y-2 text-xs text-gray-600 text-center max-w-xs">
            <p className="font-medium">PURE WHITE.</p>
            <p>Dropped shoulder with a single back seam. Hand-draped front panels shaped directly on the form. Minimal construction emphasizing line and intention.</p>
            <p>100% Italian viscose.</p>
            
          </div>
        </div>
      </div>
          
        </div>
      </div>
    </section>
  );
}

export default Explore;