'use client'

import { useEffect, useState, MouseEvent } from "react";
import { useAnimate } from "framer-motion";
import { useSession, signOut, signIn } from "next-auth/react";
import { useCart } from "../../Contexts/CartContext";
import { CartSidebar } from "../../components/CartSidebar";
import Image from "next/image"
import Link from "next/link"
import logoImage from "@/public/images/logo-image.png"

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [cartSidebarOpen, setCartSidebarOpen] = useState(false);
  const [navScope, navAnimate] = useAnimate();
  const [mounted, setMounted] = useState(false);
  const { state: cartState } = useCart();
  const { data: session, status } = useSession();

  // Initialize
  useEffect(() => {
    setMounted(true);
  }, []);

  // Handle dynamic styling after mount to prevent hydration mismatch
  useEffect(() => {
    if (!mounted) return;
    
    // Handle nav items
    const navItems = document.querySelectorAll('[data-nav-item="true"]');
    navItems.forEach((item, index) => {
      if (isOpen) {
        item.classList.remove('opacity-0', '-translate-x-8');
        item.classList.add('opacity-100', 'translate-x-0');
        (item as HTMLElement).style.transitionDelay = `${index * 100}ms`;
      } else {
        item.classList.remove('opacity-100', 'translate-x-0');
        item.classList.add('opacity-0', '-translate-x-8');
        (item as HTMLElement).style.transitionDelay = '0ms';
      }
    });

    // Handle header background
    const header = document.querySelector('[data-header="true"]');
    if (header) {
      if (isOpen) {
        header.classList.remove('bg-stone-100', 'border-gray-200');
        header.classList.add('bg-white', 'border-gray-300');
      } else {
        header.classList.remove('bg-white', 'border-gray-300');
        header.classList.add('bg-stone-100', 'border-gray-200');
      }
    }

    // Handle dynamic text colors
    const dynamicElements = document.querySelectorAll('[data-dynamic-color="true"]');
    dynamicElements.forEach((element) => {
      if (isOpen) {
        element.classList.remove('text-black');
        element.classList.add('text-white');
      } else {
        element.classList.remove('text-white');
        element.classList.add('text-black');
      }
    });
  }, [isOpen, mounted]);

  // Initialize navigation to closed state on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    // Ensure nav starts closed
    setIsOpen(false);
    
    // Prevent horizontal scrolling completely
    if (typeof document !== 'undefined') {
      document.body.style.overflowX = 'hidden';
      document.documentElement.style.overflowX = 'hidden';
    }
    
    // Initialize nav height to 0
    if (navScope.current) {
      navScope.current.style.height = '0px';
    }
    
    return () => {
      if (typeof document !== 'undefined') {
        document.body.style.overflowX = 'auto';
        document.documentElement.style.overflowX = 'auto';
      }
    };
  }, [navScope]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    if (isOpen) {
      navAnimate(navScope.current, {
        height: "100vh"
      },
      {
        duration: 0.7,
      });
      // Prevent body scroll when nav is open
      if (typeof document !== 'undefined') {
        document.body.style.overflow = 'hidden';
      }
    } else {
      navAnimate(navScope.current, {
        height: 0
      });
      // Restore body scroll when nav is closed
      if (typeof document !== 'undefined') {
        document.body.style.overflow = 'auto';
      }
    }
  }, [isOpen, navScope, navAnimate]);

  const handleClickMobileNavItem = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setIsOpen(false);
    const url = new URL(e.currentTarget.href);

    if (typeof window === 'undefined') return;

    // Handle navigation
    if (url.pathname !== window.location.pathname) {
      window.location.href = url.href;
      return;
    }

    // Handle internal hash navigation
    const hash = url.hash;
    if (hash) {
      setTimeout(() => {
        const target = document.querySelector(hash);
        if (target) {
          const headerHeight = 80;
          const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });
        }
      }, 300);
    }
  };

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="overflow-x-hidden w-full">
      {/* Mobile Sliding Navigation - Show on mobile, hide on desktop */}
      <div className={`lg:hidden fixed top-0 left-0 w-full ${isOpen ? 'h-screen' : 'h-0'} overflow-hidden z-50 bg-white transition-all duration-300 text-center`} ref={navScope}>
        <nav className="pt-20 pb-8 flex flex-col w-full text-center min-h-screen">
          {/* Close button for mobile nav */}
          <div className="flex justify-end px-6 py-4">
            <button 
              onClick={toggleMenu}
              className="w-8 h-8 flex items-center justify-center text-black hover:text-gray-600 transition-colors"
              aria-label="Close menu"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
          <Link
            href="/"
            className="text-black border-t border-gray-200 py-8 group/nav-items relative isolate bg-white w-full transition-all duration-300 hover:text-gray-600 hover:bg-gray-50 text-center opacity-0 -translate-x-8 min-h-[60px] flex items-center justify-center active:bg-gray-100"
            data-nav-item="true"
            onClick={handleClickMobileNavItem}
          >
            <div className="container mx-auto px-4 sm:px-6 lg:px-16 flex items-center justify-center">
              <div className="absolute w-full h-0 b group-hover/nav-items:h-full transition-all duration-500 bottom-0 -z-10"></div>
              <span className="text-2xl sm:text-3xl group-hover/nav-items:pl-4 transition-all duration-500 font-medium">
             Home
              </span>
            </div>
          </Link>
          <Link
            href="/about"
            className="text-black border-t border-gray-200 py-8 group/nav-items relative isolate bg-white w-full transition-all duration-300 hover:text-gray-600 hover:bg-gray-50 text-center opacity-0 -translate-x-8 min-h-[60px] flex items-center justify-center active:bg-gray-100"
            data-nav-item="true"
            onClick={handleClickMobileNavItem}
          >
            <div className="container mx-auto px-4 sm:px-6 flex items-center justify-center">
              <div className="absolute w-full h-0 b group-hover/nav-items:h-full transition-all duration-500 bottom-0 -z-10"></div>
              <span className="text-2xl sm:text-3xl group-hover/nav-items:pl-4 transition-all duration-500 font-medium">
                About
              </span>
            </div>
          </Link>
          <Link
            href="#footer"
            className="text-black border-t border-gray-200 py-8 group/nav-items relative isolate bg-white w-full transition-all duration-300 hover:text-gray-600 hover:bg-gray-50 text-center opacity-0 -translate-x-8 min-h-[60px] flex items-center justify-center active:bg-gray-100"
            data-nav-item="true"
            onClick={(e) => {
              e.preventDefault();
              handleClickMobileNavItem(e);
              document.getElementById('footer')?.scrollIntoView({ 
                behavior: 'smooth',
                block: 'start' 
              });
            }}
          >
            <div className="container mx-auto px-4 sm:px-6 flex items-center justify-center">
              <div className="absolute w-full h-0 b group-hover/nav-items:h-full transition-all duration-500 bottom-0 -z-10"></div>
              <span className="text-2xl sm:text-3xl group-hover/nav-items:pl-4 transition-all duration-500 font-medium">
                Get in Touch
              </span>
            </div>
          </Link>
          <Link
            href="/shop"
            className="text-black border-t border-gray-200 py-8 group/nav-items relative isolate bg-white w-full transition-all duration-300 hover:text-gray-600 hover:bg-gray-50 text-center opacity-0 -translate-x-8 min-h-[60px] flex items-center justify-center active:bg-gray-100"
            data-nav-item="true"
            onClick={handleClickMobileNavItem}
          >
            <div className="container mx-auto px-4 sm:px-6 flex items-center justify-center">
              <div className="absolute w-full h-0 b group-hover/nav-items:h-full transition-all duration-500 bottom-0 -z-10"></div>
              <span className="text-2xl sm:text-3xl group-hover/nav-items:pl-4 transition-all duration-500 font-medium">
               Collections
              </span>
            </div>
          </Link>
       
        </nav>
      </div>

      {/* Original Header with Animation */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-white shadow-sm border-b border-gray-100">
        <div className="flex items-center h-20 px-6 bg-white">
          {/* Mobile Menu Button - Show on mobile, hide on desktop */}
          <div className="lg:hidden flex items-center">
            <button
              className="hover:text-gray-400 transition-colors duration-300 relative z-10 px-3 py-2 min-w-[60px] min-h-[44px] flex flex-col items-center justify-center gap-1 cursor-pointer text-black"
              onClick={toggleMenu}
              aria-label="Toggle menu"
            >
              <span className="block w-6 h-0.5 bg-black transition-all duration-300 cursor-pointer"></span>
              <span className="block w-6 h-0.5 bg-black transition-all duration-300 cursor-pointer"></span>
            </button>
          </div>

          {/* Left Navigation - Hide on mobile, show on desktop */}
          <nav className="hidden lg:flex items-center space-x-8 xl:space-x-10 flex-1 pl-6">
            <Link href="/" className="text-sm text-black hover:opacity-70 transition-opacity whitespace-nowrap relative group" data-dynamic-color="true">
              Home
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-black transition-all duration-300 group-hover:w-full"></span>
            </Link>
            <Link href="/about" className="text-sm text-black hover:opacity-70 transition-opacity whitespace-nowrap relative group" data-dynamic-color="true">
              About
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-black transition-all duration-300 group-hover:w-full"></span>
            </Link>
            <Link href="/shop" className="text-sm text-black hover:opacity-70 transition-opacity whitespace-nowrap relative group" data-dynamic-color="true">
              Collections
             <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-black transition-all duration-300 group-hover:w-full"></span>
            </Link>
            <Link 
              href="#footer" 
              className="text-sm text-black hover:opacity-70 transition-opacity whitespace-nowrap relative group" 
              data-dynamic-color="true"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('footer')?.scrollIntoView({ 
                  behavior: 'smooth',
                  block: 'start' 
                });
              }}
            >
              Get in Touch
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-black transition-all duration-300 group-hover:w-full"></span>
            </Link>
          
           
          </nav>


          {/* Centered Logo - Mobile: centered, Desktop: bigger and centered */}
          <div className="absolute left-1/2 transform -translate-x-1/2 flex-shrink-0">
          <Link href="/">
           <Image 
           src={logoImage}
           alt="logo"
           width={120}
           height={120}
           className="text-black text-sm font-normal tracking-[0.3em] uppercase whitespace-nowrap"
           />
          </Link>
          </div>

          {/* Right Actions - Mobile: Account only, Desktop: Search + Login */}
          <div className="flex items-center space-x-6 flex-1 justify-end">
            {/* Mobile Cart and Account */}
            <div className="lg:hidden flex items-center space-x-2">
              {/* Mobile Cart Icon */}
              <div className="relative group">
                <button
                  onClick={() => setCartSidebarOpen(true)}
                  className="text-black hover:opacity-70 transition-all duration-300 px-2 py-1 cursor-pointer relative flex items-center gap-1"
                  data-dynamic-color="true"
                >
                  <img width="16" height="16" src="https://img.icons8.com/small/16/shopping-bag.png" alt="shopping-bag" />
                  <span className="text-xs font-medium">Cart</span>
                  {/* Cart Count Badge */}
                  {cartState.itemCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-black text-white text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center">
                      {cartState.itemCount}
                    </span>
                  )}
                </button>
              </div>
              
              {/* Mobile Account/Auth */}
              {session ? (
                <div className="flex items-center space-x-1">
                  <span className="text-xs font-medium max-w-[60px] truncate text-black">
                    {session.user?.name?.split(' ')[0] || session.user?.email?.split('@')[0]}
                  </span>
                  <button
                    className="text-black hover:opacity-70 transition-colors duration-300 p-1 hover:bg-gray-100 rounded cursor-pointer"
                    onClick={() => signOut()}
                    aria-label="Sign out"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" className="w-4 h-4 fill-current">
                      <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              ) : (
                <button
                  className="text-sm text-black hover:opacity-70 transition-colors duration-300 hover:bg-gray-100 rounded px-2 py-1 cursor-pointer"
                  onClick={() => signIn('google')}
                  aria-label="Sign in with Google"
                >
                Account
                </button>
              )}
            </div>
            
            {/* Desktop Actions */}
             <div className="hidden lg:flex items-center space-x-6 pr-6">
             
               
               {/* Desktop Cart Icon */}
               <div className="relative group">
                 <button
                   onClick={() => setCartSidebarOpen(true)}
                   className="text-black hover:opacity-70 transition-all duration-300 px-3 py-2 cursor-pointer relative flex items-center gap-2"
                 >
                   <img width="20" height="20" src="https://img.icons8.com/small/20/shopping-bag.png" alt="shopping-bag" />
                   <span className="text-sm font-medium">Cart</span>
                   {/* Cart Count Badge */}
                   {cartState.itemCount > 0 && (
                     <span className="text-sm text-black hover:opacity-70 transition-opacity whitespace-nowrap">
                       {cartState.itemCount}
                     </span>
                   )}
                 </button>
                 <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-black transition-all duration-300 group-hover:w-full"></span>
               </div>

               {/* Desktop Account/Auth */}
               {session ? (
                 <div className="flex items-center space-x-2">
                   <span className="text-sm text-black font-medium">
                     {session.user?.name || session.user?.email}
                   </span>
                   <button
                     className="text-black hover:opacity-70 transition-colors duration-300 p-2 hover:bg-gray-100 rounded-lg cursor-pointer"
                     onClick={() => signOut()}
                     aria-label="Sign out"
                   >
                     <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" className="w-5 h-5 fill-current">
                       <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
                     </svg>
                   </button>
                 </div>
               ) : (
                 <button
                   className="text-sm text-black hover:opacity-70 transition-opacity whitespace-nowrap relative group cursor-pointer"
                   onClick={() => signIn('google')}
                   aria-label="Sign in with Google"
                 >
                Login
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-black transition-all duration-300 group-hover:w-full"></span>
                 </button>
               )}
            </div>
          </div>
        </div>
      </header>
      
      {/* Cart Sidebar */}
      <CartSidebar 
        isOpen={cartSidebarOpen} 
        onClose={() => setCartSidebarOpen(false)} 
      />
    </div>
  )
}





