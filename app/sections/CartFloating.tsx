"use client";

import { useState, useEffect } from 'react';
import { useCart } from '../../Contexts/CartContext';

const CartFloating = ({ onCartClick }: { onCartClick: () => void }) => {
  const [isVisible, setIsVisible] = useState(false);
  const { state: cartState } = useCart();

  useEffect(() => {
    // Show the button after a short delay for better UX
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed top-1/2 right-6 transform -translate-y-1/2 z-50">
      <button
        onClick={onCartClick}
        className="group flex items-center gap-3 bg-white hover:bg-black text-black hover:text-white px-4 py-3 sm:px-6 sm:py-4 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 "
        aria-label="Open shopping cart"
      >
        {/* Shopping Bag Icon - Same as nav */}
        <div className="relative">
          <img 
            width="20" 
            height="20" 
            src="https://img.icons8.com/small/20/shopping-bag.png" 
            alt="shopping-bag" 
            className="w-5 h-5 sm:w-6 sm:h-6"
          />
          
          {/* Cart Count Badge */}
          {cartState.itemCount > 0 && (
            <div className="absolute -top-2 -right-2 w-5 h-5 bg-black text-white group-hover:bg-white group-hover:text-black rounded-full flex items-center justify-center transition-colors duration-300">
              <span className="text-xs font-bold">{cartState.itemCount}</span>
            </div>
          )}
        </div>
        
        {/* Text - Hidden on very small screens */}
        <span className="font-semibold text-sm hidden sm:block">Shopping Bag</span>
        
        {/* Hover Effect Arrow */}
        <svg 
          className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:rotate-180  transition-opacity duration-300 hidden sm:block" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
      
      {/* Tooltip - Only show on hover for larger screens */}
      <div className="absolute bottom-full right-0 mb-2 px-3 py-2 bg-black text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap hidden sm:block">
        {cartState.itemCount > 0 ? `${cartState.itemCount} items in bag` : 'Your shopping bag is empty'}
        <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-black"></div>
      </div>
    </div>
  );
};

export default CartFloating;