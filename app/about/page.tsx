"use client";

import React, { useEffect, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import Link from 'next/link';
import Nav from '../sections/Nav';
import Footer from '../sections/Footer';

// Animated Counter Hook
const useCounter = (end: number, duration = 5000, shouldStart = false) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!shouldStart) return;

    let startTime: number;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      setCount(Math.floor(progress * end));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [end, duration, shouldStart]);

  return count;
};

const AboutPage = () => {
  const [showLoader, setShowLoader] = useState(true);
  const [startCounting, setStartCounting] = useState(false);
  const statsRef = React.useRef(null);
  const isStatsInView = useInView(statsRef, { once: true, amount: 0.3 });
  const [hasStarted, setHasStarted] = useState(false);
  
  const count140 = useCounter(140, 5000, startCounting);
  const count30 = useCounter(30, 5000, startCounting);
  const count80 = useCounter(80, 5000, startCounting);

  // Start counting when stats come into view
  useEffect(() => {
    if (isStatsInView && !showLoader && !hasStarted) {
      setStartCounting(true);
      setHasStarted(true);
    }
  }, [isStatsInView, showLoader, hasStarted]);

  const handleLoaderComplete = () => {
    setShowLoader(false);
    // Start counting with a small delay after loader completes as fallback
    setTimeout(() => {
      setStartCounting(true);
    }, 500);
  };

  

  return (
    <>
    <Nav />
    <div className="min-h-screen bg-white text-black transition-colors duration-300 overflow-x-hidden">
      {/* Navigation Header */}
      <header className="fixed top-0 left-0 right-0 w-full z-50 bg-white/95 backdrop-blur-sm transition-colors duration-300">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between lg:justify-center items-center h-16 lg:h-20 relative">
            {/* Logo */}
            <div className="lg:absolute lg:left-8 flex-shrink-0">
              <Link href="/">
                <span className="cursor-pointer text-lg lg:text-xl font-black uppercase text-black hover:text-black/70 transition-all duration-500 tracking-wider">JAYASH</span>
              </Link>
            </div>
            
            {/* Back to Home */}
            <div className="lg:absolute lg:right-8">
              <Link href="/">
                <span className="cursor-pointer text-sm lg:text-base text-black hover:text-black/70 transition-all duration-500">← Back to Home</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section with Video Background */}
      <section className="min-h-screen bg-white text-black pt-16 lg:pt-20 w-full overflow-x-hidden transition-colors duration-300">
        <div className="w-full px-4 sm:px-6 py-8 lg:py-24">
          {/* Hero Text */}
          <div className="text-center mb-8 lg:mb-16 w-full">
            <motion.h1 
              className="text-4xl sm:text-5xl md:text-5xl lg:text-8xl xl:text-9xl font-black uppercase leading-none mb-4 lg:mb-8 w-full"
              style={{ 
                letterSpacing: '0.1em',
                wordBreak: 'keep-all',
                overflowWrap: 'normal'
              }}
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              Who's JAYASH?
            </motion.h1>
            
            <motion.h2 
              className="text-lg sm:text-xl md:text-xl lg:text-2xl xl:text-3xl font-bold uppercase tracking-wider mb-4 lg:mb-8"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
            Who's the designer?
            </motion.h2>
            
            <motion.div 
              className="max-w-4xl mx-auto mb-8 lg:mb-12 px-4"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <p className="text-sm sm:text-base md:text-md lg:text-md leading-relaxed mb-6 lg:mb-8 text-black/80">
              Jayash is a luxury fashion house redefining contemporary modestwear through a bold,
avant-garde lens. Founded by Jana Yamani Shehstawi, the brand stands at the intersection of
art and design—where form, texture, and restraint meet to create timeless expression.{" "}
                <span className="text-black font-semibold">Each piece is hand-tailored by skilled artisans</span> - , crafted with precision, intention, and individuality.
Produced in limited editions of twenty, every garment bears an engraved number on its label—a
mark of authenticity and rarity. Once released, a design is never reproduced, preserving the
integrity and exclusivity of every creation.
Jayash is not just worn—it is experienced. A study in quiet power, refined rebellion, and the
beauty of precision.

              </p>
            </motion.div>
            <motion.div 
              className="max-w-4xl mx-auto mb-8 lg:mb-12 px-4"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <p className="text-sm sm:text-base md:text-md lg:text-md leading-relaxed mb-6 lg:mb-8 text-black/80">
              Jana is an Egyptian designer whose vision is shaped by the duality of her heritage and her
years spent in Europe. It was there that her curiosity for fashion evolved into a lifelong pursuit of
design, leading her to study the craft and refine her artistic voice{" "}
                <span className="text-black font-semibold">After winning the Concept Award at the Paloma Fashion Show in Barcelona,</span> Jana set out to
create a brand that reflects the dialogue between cultures — merging the depth and modesty of
her Egyptian roots with the progressive, avant-garde sensibility of European fashion.
Through Jayash, she translates her experiences into garments that embody authenticity,
precision, and emotion — pieces that speak softly yet leave a lasting impression.

              </p>
            </motion.div>
          </div>

          {/* Video Section */}
          <motion.div 
            className="w-full max-w-6xl mx-auto px-0 lg:px-4 mb-12 lg:mb-20"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.8 }}
          >
            <div className="relative aspect-[4/5] sm:aspect-[3/2] lg:aspect-[16/9] overflow-hidden shadow-2xl rounded-lg">
              <video
                className="w-full h-full object-cover"
                autoPlay
                muted
                loop
                playsInline
                controls={false}
                preload="auto"
              >
                <source src="/videos/about.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>
              
              {/* Video Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-white/20 via-transparent to-transparent pointer-events-none"></div>
            </div>
          </motion.div>
        </div>
      </section>
      </div>
      <Footer />
      </>
  )
}
export default AboutPage;