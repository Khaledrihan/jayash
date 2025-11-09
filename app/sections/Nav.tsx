'use client'

import { useEffect, useState, MouseEvent } from "react";
import { useAnimate } from "framer-motion";
import { useSession, signOut, signIn } from "next-auth/react";
import { useCart } from "../../Contexts/CartContext";
import { CartSidebar } from "../../components/CartSidebar";
import Image from "next/image"
import Link from "next/link"
import logoImage from "@/public/images/logo-image.png"
import { useTranslation } from "../../lib/TranslationContext";

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [cartSidebarOpen, setCartSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [navScope, navAnimate] = useAnimate();
  const [mounted, setMounted] = useState(false);
  const [shopDropdownOpen, setShopDropdownOpen] = useState(false);
  const [mobileShopOpen, setMobileShopOpen] = useState(false);
  const [mobileReadyToWearOpen, setMobileReadyToWearOpen] = useState(false);
  const [desktopReadyToWearOpen, setDesktopReadyToWearOpen] = useState(false);
  const [dropdownCloseTimer, setDropdownCloseTimer] = useState<NodeJS.Timeout | null>(null);
  const [readyToWearCloseTimer, setReadyToWearCloseTimer] = useState<NodeJS.Timeout | null>(null);
  const { data: session, status } = useSession();
  const { state } = useCart();
  const { t, locale } = useTranslation();

  // Initialize
  useEffect(() => {
    setMounted(true);
  }, []);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (dropdownCloseTimer) {
        clearTimeout(dropdownCloseTimer);
      }
      if (readyToWearCloseTimer) {
        clearTimeout(readyToWearCloseTimer);
      }
    };
  }, [dropdownCloseTimer, readyToWearCloseTimer]);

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
    setMobileShopOpen(false);
    setMobileReadyToWearOpen(false);
    const url = new URL(e.currentTarget.href);

    if (typeof window === 'undefined') return;

    // Handle navigation - check BOTH pathname AND search params (query strings)
    const currentUrl = new URL(window.location.href);
    if (url.pathname !== currentUrl.pathname || url.search !== currentUrl.search) {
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
    // Reset mobile dropdowns when closing menu
    if (isOpen) {
      setMobileShopOpen(false);
      setMobileReadyToWearOpen(false);
    }
  };

  // Handle shop dropdown with delay
  const handleShopMouseEnter = () => {
    if (dropdownCloseTimer) {
      clearTimeout(dropdownCloseTimer);
      setDropdownCloseTimer(null);
    }
    setShopDropdownOpen(true);
  };

  const handleShopMouseLeave = () => {
    const timer = setTimeout(() => {
      setShopDropdownOpen(false);
      setDesktopReadyToWearOpen(false); // Also close nested menu
    }, 500); // 500ms delay - longer and more stable
    setDropdownCloseTimer(timer);
  };

  // Handle Ready to Wear nested submenu with delay
  const handleReadyToWearMouseEnter = () => {
    if (readyToWearCloseTimer) {
      clearTimeout(readyToWearCloseTimer);
      setReadyToWearCloseTimer(null);
    }
    if (dropdownCloseTimer) {
      clearTimeout(dropdownCloseTimer);
      setDropdownCloseTimer(null);
    }
    setDesktopReadyToWearOpen(true);
  };

  const handleReadyToWearMouseLeave = () => {
    const timer = setTimeout(() => {
      setDesktopReadyToWearOpen(false);
    }, 600); // 600ms delay - very stable for nested menu
    setReadyToWearCloseTimer(timer);
  };

  // Search functionality
  useEffect(() => {
    const handleSearch = async () => {
      if (searchQuery.trim() === '') {
        setSearchResults([]);
        return;
      }

      setIsSearching(true);
      try {
        console.log('🔍 Starting search for:', searchQuery);
        
        const response = await fetch('/api/products', {
          headers: {
            'Content-Type': 'application/json',
          },
          cache: 'no-store', // Prevent caching issues
        });
        
        console.log('📡 Response status:', response.status);
        
        if (response.ok) {
          const data = await response.json();
          console.log('📦 Received data:', data);
          
          const products = data.products || [];
          
          // Filter products by search query
          const filtered = products.filter((product: any) => {
            const nameMatch = product.name?.toLowerCase().includes(searchQuery.toLowerCase());
            const descMatch = product.description?.toLowerCase().includes(searchQuery.toLowerCase());
            const categoryMatch = product.categories?.some((cat: string) => 
              cat.toLowerCase().includes(searchQuery.toLowerCase())
            );
            return nameMatch || descMatch || categoryMatch;
          });
          
          console.log('✅ Filtered results:', filtered.length, 'products found');
          setSearchResults(filtered);
        } else {
          console.error('❌ API response not OK:', response.status, response.statusText);
          const errorData = await response.text();
          console.error('Error details:', errorData);
          setSearchResults([]); // Clear results on error
        }
      } catch (error) {
        console.error('❌ Search error:', error);
        
        // More detailed error logging
        if (error instanceof TypeError && error.message.includes('fetch')) {
          console.error('🌐 Network error - API endpoint may be unreachable');
        }
        
        setSearchResults([]); // Clear results on error
      } finally {
        setIsSearching(false);
      }
    };

    const debounceTimer = setTimeout(() => {
      handleSearch();
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchQuery]);

  return (
    <div className="overflow-x-hidden w-full">
      {/* Mobile Sliding Navigation - Show on mobile, hide on desktop */}
      <div className="lg:hidden fixed top-0 left-0 w-full h-0 overflow-y-auto z-40 bg-stone-100 transition-colors duration-300 text-center" ref={navScope}>
        <nav className="mt-24 sm:mt-28 flex flex-col w-full text-center">
          <Link
            href="/"
            className="text-black border-t border-gray-300 py-6 sm:py-8 group/nav-items relative isolate bg-white w-full transition-all duration-300 hover:text-gray-600 hover:bg-gray-50 text-center opacity-0 -translate-x-8"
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
            className="text-black border-t border-gray-300 py-6 sm:py-8 group/nav-items relative isolate bg-white w-full transition-all duration-300 hover:text-gray-600 hover:bg-gray-50 text-center opacity-0 -translate-x-8"
            data-nav-item="true"
            onClick={handleClickMobileNavItem}
          >
            <div className="container mx-auto px-4 sm:px-6 flex items-center justify-center">
              <div className="absolute w-full h-0 b group-hover/nav-items:h-full transition-all duration-500 bottom-0 -z-10"></div>
              <span className="text-2xl sm:text-3xl group-hover/nav-items:pl-4 transition-all duration-500 font-medium">
                {t('nav.about')}
              </span>
            </div>
          </Link>
          {/* <Link
            href="#footer"
            className="text-black border-t border-gray-300 py-6 sm:py-8 group/nav-items relative isolate bg-white w-full transition-all duration-300 hover:text-gray-600 hover:bg-gray-50 text-center opacity-0 -translate-x-8"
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
          </Link> */}
          <Link
            href="/collections"
            className="text-black border-t border-gray-300 py-6 sm:py-8 group/nav-items relative isolate bg-white w-full transition-all duration-300 hover:text-gray-600 hover:bg-gray-50 text-center opacity-0 -translate-x-8"
            data-nav-item="true"
            onClick={handleClickMobileNavItem}
          >
            <div className="container mx-auto px-4 sm:px-6 flex items-center justify-center">
              <div className="absolute w-full h-0 b group-hover/nav-items:h-full transition-all duration-500 bottom-0 -z-10"></div>
              <span className="text-2xl sm:text-3xl group-hover/nav-items:pl-4 transition-all duration-500 font-medium">
               {t('nav.collections')}
              </span>
            </div>
          </Link>
          
          {/* Shop - Collapsible Menu */}
          <div className="border-t border-gray-300 opacity-0 -translate-x-8" data-nav-item="true">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setMobileShopOpen(!mobileShopOpen);
              }}
              className="text-black py-6 sm:py-8 group/nav-items relative isolate bg-stone-100 w-full transition-all duration-300 hover:text-gray-600 hover:bg-gray-50 text-center"
            >
              <div className="container mx-auto px-4 sm:px-6 flex items-center justify-center relative">
                <div className="absolute w-full h-0 b group-hover/nav-items:h-full transition-all duration-500 bottom-0 -z-10"></div>
                <span className="text-2xl sm:text-3xl group-hover/nav-items:pl-4 transition-all duration-500 font-medium">
                  {t('nav.shop')}
                </span>
                <span className="absolute right-8 text-2xl transition-transform duration-300" style={{ transform: mobileShopOpen ? 'rotate(45deg)' : 'rotate(0deg)' }}>
                  +
                </span>
              </div>
            </button>
            
            {/* Shop Submenu */}
            {mobileShopOpen && (
              <div className="bg-gray-50">
                {/* New Arrivals */}
                <Link
                  href="/shop?category=New Arrivals"
                  className="text-black border-t border-gray-200 py-4 sm:py-5 block bg-gray-50 w-full transition-all duration-300 hover:bg-gray-100 text-center"
                  onClick={handleClickMobileNavItem}
                >
                  <span className="text-lg sm:text-xl font-normal">
                    New Arrivals
                  </span>
                </Link>
                
                {/* Ready to Wear - Nested Collapsible */}
                <div className="border-t border-gray-200">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setMobileReadyToWearOpen(!mobileReadyToWearOpen);
                    }}
                    className="text-black py-4 sm:py-5 bg-gray-50 w-full transition-all duration-300 hover:bg-gray-100 text-center relative"
                  >
                    <span className="text-lg sm:text-xl font-normal">
                      Ready to Wear
                    </span>
                    <span className="absolute right-8 text-xl transition-transform duration-300" style={{ transform: mobileReadyToWearOpen ? 'rotate(45deg)' : 'rotate(0deg)' }}>
                      +
                    </span>
                  </button>
                  
                  {/* Ready to Wear Submenu */}
                  {mobileReadyToWearOpen && (
                    <div className="bg-white">
                      <Link
                        href="/shop?category=Outerwear"
                        className="text-black border-t border-gray-200 py-3 sm:py-4 block bg-white w-full transition-all duration-300 hover:bg-gray-50 text-center"
                        onClick={handleClickMobileNavItem}
                      >
                        <span className="text-base sm:text-lg font-light">
                          Outerwear
                        </span>
                      </Link>

                      <Link
                        href="/shop?category=Sweatshirts"
                        className="text-black border-t border-gray-200 py-3 sm:py-4 block bg-white w-full transition-all duration-300 hover:bg-gray-50 text-center"
                        onClick={handleClickMobileNavItem}
                      >
                        <span className="text-base sm:text-lg font-light">
                          Sweatshirts
                        </span>
                      </Link>
                      <Link
                        href="/shop?category=Tops"
                        className="text-black border-t border-gray-200 py-3 sm:py-4 block bg-white w-full transition-all duration-300 hover:bg-gray-50 text-center"
                        onClick={handleClickMobileNavItem}
                      >
                        <span className="text-base sm:text-lg font-light">
                          Tops
                        </span>
                      </Link>
                      <Link
                        href="/shop?category=Dresses"
                        className="text-black border-t border-gray-200 py-3 sm:py-4 block bg-white w-full transition-all duration-300 hover:bg-gray-50 text-center"
                        onClick={handleClickMobileNavItem}
                      >
                        <span className="text-base sm:text-lg font-light">
                          Dresses
                        </span>
                      </Link>
                      <Link
                        href="/shop?category=Skirts"
                        className="text-black border-t border-gray-200 py-3 sm:py-4 block bg-white w-full transition-all duration-300 hover:bg-gray-50 text-center"
                        onClick={handleClickMobileNavItem}
                      >
                        <span className="text-base sm:text-lg font-light">
                          Skirts
                        </span>
          </Link>
          <Link
                        href="/shop?category=Pants%20%26%20Shorts"
                        className="text-black border-t border-gray-200 py-3 sm:py-4 block bg-white w-full transition-all duration-300 hover:bg-gray-50 text-center"
                        onClick={handleClickMobileNavItem}
                      >
                        <span className="text-base sm:text-lg font-light">
                          Pants & Shorts
                        </span>
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
          
          {/* Sign In - Mobile */}
          {!session ? (
            <button
              onClick={() => {
                setIsOpen(false);
                signIn('google');
              }}
              className="text-black border-t border-gray-300 py-6 sm:py-8 group/nav-items relative isolate bg-white w-full transition-all duration-300 hover:text-gray-600 hover:bg-gray-50 text-center opacity-0 -translate-x-8"
              data-nav-item="true"
            >
              <div className="container mx-auto px-4 sm:px-6 flex items-center justify-center">
                <div className="absolute w-full h-0 b group-hover/nav-items:h-full transition-all duration-500 bottom-0 -z-10"></div>
                <span className="text-2xl sm:text-3xl group-hover/nav-items:pl-4 transition-all duration-500 font-medium">
                  {t('nav.signIn')}
                </span>
              </div>
            </button>
          ) : (
            <button
              onClick={() => {
                setIsOpen(false);
                signOut();
              }}
            className="text-black border-t border-gray-300 py-6 sm:py-8 group/nav-items relative isolate bg-white w-full transition-all duration-300 hover:text-gray-600 hover:bg-gray-50 text-center opacity-0 -translate-x-8"
            data-nav-item="true"
          >
            <div className="container mx-auto px-4 sm:px-6 flex items-center justify-center">
              <div className="absolute w-full h-0 b group-hover/nav-items:h-full transition-all duration-500 bottom-0 -z-10"></div>
              <span className="text-2xl sm:text-3xl group-hover/nav-items:pl-4 transition-all duration-500 font-medium">
                  Sign Out ({session.user?.name?.split(' ')[0] || session.user?.email?.split('@')[0]})
              </span>
            </div>
            </button>
          )}
        </nav>
      </div>

      {/* Original Header with Animation */}
      <header className="fixed top-0 left-0 right-0 z-[9999] bg-stone-100">
        <div className="flex items-center h-16 sm:h-20 px-4 sm:px-6 bg-stone-100">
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
          <nav className="hidden lg:flex items-center space-x-8 xl:space-x-10 flex-1 pl-22 ">
            {/* <Link href="/" className="text-xs text-black hover:opacity-70 transition-opacity whitespace-nowrap relative group" data-dynamic-color="true">
              Home
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-black transition-all duration-300 group-hover:w-full"></span>
            </Link> */}
            <Link href="/about" className="text-xs text-black hover:opacity-70 transition-opacity whitespace-nowrap relative group" data-dynamic-color="true">
              {t('nav.about')}
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-black transition-all duration-300 group-hover:w-full"></span>
            </Link>
            {/* <Link 
              href="#footer" 
              className="text-xs text-black hover:opacity-70 transition-opacity whitespace-nowrap relative group" 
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
            </Link> */}
            <Link href="/collections" className="text-xs text-black hover:opacity-70 transition-opacity whitespace-nowrap relative group" data-dynamic-color="true">
              {t('nav.collections')}
             <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-black transition-all duration-300 group-hover:w-full"></span>
            </Link>
            
            {/* Shop Dropdown - Simple List */}
            <div 
              className="relative"
              onMouseEnter={handleShopMouseEnter}
              onMouseLeave={handleShopMouseLeave}
            >
              <button className="text-xs text-black hover:opacity-70 transition-opacity whitespace-nowrap relative group">
                {t('nav.shop')}
             <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-black transition-all duration-300 group-hover:w-full"></span>
              </button>
              
              {/* Shop Dropdown Menu - Nested with Ready to Wear */}
              {shopDropdownOpen && (
                <div 
                  className="absolute left-0 top-full mt-2 w-52 bg-stone-100 shadow-lg border border-gray-200 py-3 z-50"
                  onMouseEnter={handleShopMouseEnter}
                  onMouseLeave={handleShopMouseLeave}
                >
                  {/* View All */}
                  <Link 
                    href="/shop"
                    className="block px-6 py-2.5 text-sm text-black hover:bg-gray-50 transition-colors font-normal"
                  >
                    View All
                  </Link>
                  
                  {/* Ready to Wear - Submenu */}
                  <div 
                    className="relative"
                    onMouseEnter={handleReadyToWearMouseEnter}
                    onMouseLeave={handleReadyToWearMouseLeave}
                  >
                    <div className="px-6 py-2.5 text-sm text-black hover:bg-gray-50 transition-colors font-normal cursor-pointer flex items-center justify-between">
                      Ready to Wear
                      <span className="text-xs">→</span>
                    </div>
                    
                    {/* Ready to Wear Submenu */}
                    {desktopReadyToWearOpen && (
                      <div 
                        className="absolute left-full top-0 -ml-1 w-52 bg-white shadow-lg border border-gray-200 py-3"
                        onMouseEnter={handleReadyToWearMouseEnter}
                        onMouseLeave={handleReadyToWearMouseLeave}
                      >
                        {/* New Arrivals */}
                        <Link 
                          href="/shop?category=New Arrivals"
                          className="block px-6 py-2.5 text-sm text-black hover:bg-gray-50 transition-colors font-light"
                        >
                          New Arrivals
                        </Link>
                        <Link href="/shop"
                        className="block px-6 py-2.5 text-sm text-black hover:bg-gray-50 transition-colors font-light">
                        View All
                        </Link>
                        
                        {/* Outerwear */}
                        <Link 
                          href="/shop?category=Outerwear"
                          className="block px-6 py-2.5 text-sm text-black hover:bg-gray-50 transition-colors font-light"
                        >
                          Outerwear
                        </Link>
                        
                        {/* Sweatshirts */}
                        <Link 
                          href="/shop?category=Sweatshirts"
                          className="block px-6 py-2.5 text-sm text-black hover:bg-gray-50 transition-colors font-light"
                        >
                          Sweatshirts
                        </Link>
                        
                        {/* Tops */}
                        <Link 
                          href="/shop?category=Tops"
                          className="block px-6 py-2.5 text-sm text-black hover:bg-gray-50 transition-colors font-light"
                        >
                          Tops
            </Link>
          
                        {/* Dresses */}
                        <Link 
                          href="/shop?category=Dresses"
                          className="block px-6 py-2.5 text-sm text-black hover:bg-gray-50 transition-colors font-light"
                        >
                          Dresses
                        </Link>
                        
                        {/* Skirts */}
                        <Link 
                          href="/shop?category=Skirts"
                          className="block px-6 py-2.5 text-sm text-black hover:bg-gray-50 transition-colors font-light"
                        >
                          Skirts
                        </Link>
                        
                        {/* Pants & Shorts */}
                        <Link 
                          href="/shop?category=Pants%20%26%20Shorts"
                          className="block px-6 py-2.5 text-sm text-black hover:bg-gray-50 transition-colors font-light"
                        >
                          Pants & Shorts
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </nav>


          {/* Centered Logo - Mobile: centered, Desktop: bigger and centered */}
          <div className="absolute left-1/2 transform -translate-x-1/2 flex-shrink-0 lg:px-10">
          <Link href="/">
           <Image 
           src={logoImage}
           alt="logo"
           width={100}
           height={100}
           className="lg:w-[120px] lg:h-[120px] text-black text-sm font-normal tracking-[0.3em] uppercase whitespace-nowrap"
           />
          </Link>
          </div>

          {/* Right Actions - Mobile: Cart only, Desktop: Search + Login + Cart */}
          <div className="flex items-center space-x-0 flex-1 justify-end">
            {/* Mobile Cart Only */}
            <div className="lg:hidden flex items-center">
              {/* Mobile Shopping Bag - Icon Only */}
              <button
                className="relative p-2 text-black hover:opacity-70 transition-colors duration-300 cursor-pointer"
                onClick={() => setCartSidebarOpen(true)}
                aria-label="Shopping bag"
              >
                {/* Shopping bag icon */}
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                </svg>
                {/* Item count badge */}
                {state.itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-black text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                    {state.itemCount}
                  </span>
                )}
              </button>
            </div>
            
            {/* Desktop Actions */}
             <div className="hidden lg:flex items-center space-x-6 pr-36">
               {/* Search Button */}
               <button
                 className="text-xs text-black hover:opacity-70 transition-opacity whitespace-nowrap relative group cursor-pointer"
                 onClick={() => setSearchOpen(true)}
                 aria-label="Search products"
               >
                 Search
                 <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-black transition-all duration-300 group-hover:w-full"></span>
               </button>
               
             
               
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
                   className="text-xs text-black hover:opacity-70 transition-opacity whitespace-nowrap relative group cursor-pointer"
                   onClick={() => signIn('google')}
                   aria-label="Sign in with Google"
                 >
                {t('nav.signIn')}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-black transition-all duration-300 group-hover:w-full"></span>
                 </button>
                 
               )}
                 {/* Desktop Shopping Bag */}
                 <button
                 className="relative text-xs text-black hover:opacity-70 transition-opacity whitespace-nowrap group cursor-pointer flex items-center gap-1"
                 onClick={() => setCartSidebarOpen(true)}
                 aria-label="Shopping bag"
               >
                 <span className="relative">{t('nav.shoppingBag')}</span>
                 {state.itemCount > 0 && (
                   <span className="text-xs">({state.itemCount})</span>
                 )}
                 <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-black transition-all duration-300 group-hover:w-full"></span>
               </button>
            </div>
          </div>
        </div>
        
      </header>
      
      {/* Cart Sidebar */}
      <CartSidebar 
        isOpen={cartSidebarOpen} 
        onClose={() => setCartSidebarOpen(false)} 
      />

      {/* Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center pt-20">
          <div className="bg-white w-full max-w-2xl mx-4 rounded-lg shadow-2xl max-h-[80vh] flex flex-col">
            {/* Search Header */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center gap-4">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-black text-black"
                    autoFocus
                  />
                  {isSearching && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-black"></div>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => {
                    setSearchOpen(false);
                    setSearchQuery('');
                    setSearchResults([]);
                  }}
                  className="text-black hover:opacity-70 transition-opacity p-2"
                  aria-label="Close search"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Search Results */}
            <div className="flex-1 overflow-y-auto p-6">
              {searchQuery === '' ? (
                <div className="text-center text-gray-500 py-12">
                  <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <p>Start typing to search products</p>
                </div>
              ) : searchResults.length === 0 && !isSearching ? (
                <div className="text-center text-gray-500 py-12">
                  <p>No products found for "{searchQuery}"</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {searchResults.map((product) => (
                    <Link
                      key={product._id}
                      href={`/product/${product._id}`}
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery('');
                        setSearchResults([]);
                      }}
                      className="flex items-center gap-4 p-4 hover:bg-gray-50 rounded-lg transition-colors group"
                    >
                      <div className="w-20 h-20 flex-shrink-0 bg-gray-100 rounded overflow-hidden">
                        <img
                          src={product.mainImage}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-black font-medium mb-1">{product.name}</h3>
                        <p className="text-sm text-gray-600 line-clamp-1">{product.description}</p>
                        <p className="text-sm text-black font-medium mt-1">{product.price?.toLocaleString()} L.E</p>
                      </div>
                      <svg className="w-5 h-5 text-gray-400 group-hover:text-black transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}





