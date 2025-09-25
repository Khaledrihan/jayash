'use client';

import React, { useState, useEffect } from 'react';
import PromoCodes from '../sections/promocodes';
import { SideBarNav } from '../sections/SideBarNav';
import { MobileNav } from '../sections/MobileNav';

const PromoCodesPage = () => {
  const [currentPath, setCurrentPath] = useState('/admin/promo-codes');

  // Update current path
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCurrentPath(window.location.pathname);
    }
  }, []);

  return (
    <>
      {/* Desktop Navigation */}
      <div className="hidden lg:block">
        <SideBarNav />
      </div>
      
      {/* Mobile Navigation */}
      <MobileNav currentPath={currentPath} />
      
      {/* Main content area */}
      <div className="lg:ml-64 pt-16 lg:pt-0 bg-white text-black min-h-screen">
        <div className="p-6">
          <PromoCodes />
        </div>
      </div>
    </>
  );
};

export default PromoCodesPage;


