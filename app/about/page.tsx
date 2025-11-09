"use client";

import React, { useEffect, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import Link from 'next/link';
import Nav from '../sections/Nav';
import Footer from '../sections/Footer';
import { useTranslation } from '../../lib/TranslationContext';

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
  const [startCounting, setStartCounting] = useState(false);
  const statsRef = React.useRef(null);
  const isStatsInView = useInView(statsRef, { once: true, amount: 0.3 });
  const [hasStarted, setHasStarted] = useState(false);
  const { t } = useTranslation();
  
  const count140 = useCounter(140, 5000, startCounting);
  const count30 = useCounter(30, 5000, startCounting);
  const count80 = useCounter(80, 5000, startCounting);

  // Start counting when stats come into view
  useEffect(() => {
    if (isStatsInView && !hasStarted) {
      setStartCounting(true);
      setHasStarted(true);
    }
  }, [isStatsInView, hasStarted]);

  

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
          <div className="mb-8 lg:mb-16 w-full max-w-4xl mx-auto">
            <motion.h1 
              className="text-lg font-bold tracking-wider mb-6 max-w-4xl mx-auto text-center"
              style={{ 
                letterSpacing: '0.1em',
                wordBreak: 'keep-all',
                overflowWrap: 'normal'
              }}
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
             {t('about.title')}
            </motion.h1>
            
            <motion.div 
              className="mb-8 lg:mb-12 space-y-4"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <p className="text-xs leading-relaxed text-black/80 whitespace-pre-line text-left">
                {t('about.description')}
              </p>
            </motion.div>
            
            <motion.h2 
              className="text-lg font-bold tracking-wider mb-6 text-center"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
            {t('about.designerTitle')}
            </motion.h2>
            
            <motion.div 
              className="mb-8 lg:mb-12 space-y-4"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <p className="text-xs leading-relaxed text-black/80 whitespace-pre-line text-left">
                {t('about.designerDescription')}
              </p>
            </motion.div>
            
            <div className="text-center mt-12">
              <Link 
                href="/"
                className="inline-block w-full max-w-xs mx-auto bg-[#222] text-white py-4 px-8 text-xs uppercase tracking-[0.2em] hover:bg-black transition-colors"
              >
                Back to Home
              </Link>
            </div>
          </div>

        
        </div>
      </section>
      </div>
      <Footer />
      </>
  )
}
export default AboutPage;