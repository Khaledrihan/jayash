"use client";

import React, { useEffect, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import Link from 'next/link';
import PageLoader from '../../components/PageLoader';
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
    }, 1000);
  };

  if (showLoader) {
    return <PageLoader onComplete={handleLoaderComplete} />;
  }

  return (
    <>
    <Nav />
    <div className="min-h-screen bg-white dark:bg-black text-black dark:text-white transition-colors duration-300 overflow-x-hidden">
      {/* Navigation Header */}
      <header className="fixed top-0 left-0 right-0 w-full z-50 bg-white/95 dark:bg-black/95 backdrop-blur-sm transition-colors duration-300">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between lg:justify-center items-center h-16 lg:h-20 relative">
            {/* Logo */}
            <div className="lg:absolute lg:left-8 flex-shrink-0">
              <Link href="/">
                <span className="cursor-pointer text-lg lg:text-xl font-black uppercase text-black dark:text-white hover:text-black/70 dark:hover:text-white/70 transition-all duration-500 tracking-wider">JAYASH</span>
              </Link>
            </div>
            
            {/* Back to Home */}
            <div className="lg:absolute lg:right-8">
              <Link href="/">
                <span className="cursor-pointer text-sm lg:text-base text-black dark:text-white hover:text-black/70 dark:hover:text-white/70 transition-all duration-500">← Back to Home</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section with Video Background */}
      <section className="min-h-screen bg-white dark:bg-black text-black dark:text-white pt-16 lg:pt-20 w-full overflow-x-hidden transition-colors duration-300">
        <div className="w-full px-4 sm:px-6 py-8 lg:py-24">
          {/* Hero Text */}
          <div className="text-center mb-8 lg:mb-16 w-full">
            <motion.h1 
              className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-black uppercase leading-none mb-4 lg:mb-8 w-full"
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
              className="text-lg sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl font-bold uppercase tracking-wider mb-4 lg:mb-8"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
             WORDS HERE YA JANA
            </motion.h2>
            
            <motion.div 
              className="max-w-4xl mx-auto mb-8 lg:mb-12 px-4"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <p className="text-sm sm:text-base md:text-lg lg:text-xl leading-relaxed mb-6 lg:mb-8 text-black/80 dark:text-white/80">
                HENA BARDO HAGAT KETER YA JANA{" "}
                <span className="text-black dark:text-white font-semibold">HENA SOMETHING ATTRACTIVE</span> - faster, smarter, and at scale.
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
              <div className="absolute inset-0 bg-gradient-to-t from-white/20 dark:from-black/20 via-transparent to-transparent pointer-events-none"></div>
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