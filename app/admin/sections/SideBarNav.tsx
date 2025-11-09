'use client'
import { 
  LayoutDashboard, 
  TrendingUp, 
  Users, 
  UserPlus,
  Calendar,
  FileText,
  Settings, 
  HelpCircle,
  DollarSign,
  Loader2,
  Menu,
  X,
  Mail,
  Globe,
  ArrowDownLeft,
  Eye
} from "lucide-react"
import { useState, useEffect } from "react"
import Link from "next/link"

// Interface for navigation statistics [[memory:7694902]]
interface NavStats {
  products: number;
  orders: number;
  promoCodes: number;
  notifications: number;
  subscribers: number;
}

// Navigation menu items with real admin routes [[memory:7694889]]
const createMenuItems = (stats: NavStats | null, currentPath: string) => [
  { 
    icon: LayoutDashboard, 
    label: "Dashboard", 
    href: "/admin", 
    active: currentPath === "/admin",
    count: null 
  },
  { 
    icon: Users, 
    label: "Products", 
    href: "/admin/products", 
    active: currentPath.includes("/admin/products"),
    count: stats?.products || 0
  },
  { 
    icon: UserPlus, 
    label: "Orders", 
    href: "/admin/orders", 
    active: currentPath.includes("/admin/orders"),
    count: stats?.orders || 0
  },
  { 
    icon: Calendar, 
    label: "Promo Codes", 
    href: "/admin/promo-codes", 
    active: currentPath.includes("/admin/promo-codes"),
    count: stats?.promoCodes || 0
  },
  { 
    icon: FileText, 
    label: "Notifications", 
    href: "/admin/notifications", 
    active: currentPath.includes("/admin/notifications"),
    count: stats?.notifications || 0
  },
  { 
    icon: Mail, 
    label: "Newsletter", 
    href: "/admin/newsletter", 
    active: currentPath.includes("/admin/newsletter"),
    count: stats?.subscribers || 0
  },
  { 
    icon: ArrowDownLeft, 
    label: "Return", 
    href: "/admin/return", 
    active: currentPath === "/admin/return",
    count: null
  },
  { 
    icon: Eye, 
    label: "Product Visibility", 
    href: "/admin/product-visibility", 
    active: currentPath === "/admin/product-visibility",
    count: null
  },
  // { 
  //   icon: TrendingUp, 
  //   label: "Analytics", 
  //   href: "/admin/analytics", 
  //   active: currentPath === "/admin/analytics",
  //   count: null
  // },
  { 
    icon: DollarSign, 
    label: "Financial Management", 
    href: "/admin/financial", 
    active: currentPath === "/admin/financial",
    count: null
  },
  // { 
  //   icon: Settings, 
  //   label: "Settings", 
  //   href: "/admin/settings", 
  //   active: currentPath === "/admin/settings",
  //   count: null
  // },
  // { 
  //   icon: HelpCircle, 
  //   label: "Help", 
  //   href: "/admin/help", 
  //   active: currentPath === "/admin/help",
  //   count: null
  // },
  
]

export function SideBarNav() {
  // State management for sidebar [[memory:7694889]]
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [navStats, setNavStats] = useState<NavStats | null>(null)
  const [currentPath, setCurrentPath] = useState('/admin')
  const [isLoading, setIsLoading] = useState(true)

  // Fetch navigation statistics [[memory:7694889]]
  const fetchNavStats = async () => {
    try {
      setIsLoading(true)
      
      // Single API call to get all navigation stats
      const response = await fetch('/api/admin/nav-stats');
      
      if (response.ok) {
        const result = await response.json();
        setNavStats(result.data);
      } else {
        throw new Error('Failed to fetch nav stats');
      }

    } catch (error) {
      console.error('Error fetching navigation stats:', error)
      // Set REAL zero values on error - NO FALLBACK
      setNavStats({
        products: 0,
        orders: 0,
        promoCodes: 0,
        notifications: 0,
        subscribers: 0,
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Update current path based on window location [[memory:7694889]]
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCurrentPath(window.location.pathname)
      
      // Listen for route changes
      const handleRouteChange = () => {
        setCurrentPath(window.location.pathname)
      }
      
      window.addEventListener('popstate', handleRouteChange)
      return () => window.removeEventListener('popstate', handleRouteChange)
    }
  }, [])

  // Fetch stats on component mount [[memory:7694889]]
  useEffect(() => {
    fetchNavStats()
  }, [])

  // Generate menu items with current stats and path [[memory:7694889]]
  const menuItems = createMenuItems(navStats, currentPath)

  return (
    <>
      {/* Mobile Menu Button - Only visible on mobile */}
      <button
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white text-black border border-gray-200 rounded-md shadow-lg"
        aria-label="Toggle menu"
      >
        {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Overlay for mobile - Only visible when menu is open */}
      {mobileMenuOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <nav className={`fixed left-0 top-0 h-full w-64 bg-white text-black z-50 shadow-lg border-r border-gray-200 transform transition-transform duration-300 ease-in-out ${
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0`}>
        {/* Header section [[memory:7694889]] */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              
              <div>
                <h1 className="font-bold text-lg text-black">JAYASH</h1>
                <p className="text-xs text-gray-600">MANAGEMENT</p>
              </div>
            </div>
            {/* Close button for mobile */}
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1 hover:bg-gray-100 rounded text-black"
              aria-label="Close menu"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Navigation menu [[memory:7694889]] */}
        <div className="flex-1 overflow-y-auto p-4">
          <ul className="space-y-2">
            {menuItems.map((item, index) => {
              const IconComponent = item.icon
              return (
                <li key={index}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)} // Close mobile menu on navigation
                    className={`flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 group ${
                      item.active
                        ? 'bg-black text-white shadow-md'
                        : 'text-gray-700 hover:bg-gray-100 hover:text-black'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <IconComponent size={20} className={`${
                        item.active ? 'text-white' : 'text-gray-600 group-hover:text-black'
                      }`} />
                      <span className="font-medium">{item.label}</span>
                    </div>
                    
                    {/* Badge for counts [[memory:7694889]] */}
                    {item.count !== null && (
                      <div className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        item.active 
                          ? 'bg-gray-800 text-white' 
                          : 'bg-gray-200 text-gray-800 group-hover:bg-gray-300'
                      }`}>
                        {isLoading ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : (
                          item.count
                        )}
                      </div>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>

        {/* Quick actions section [[memory:7694889]] */}
        <div className="p-4 border-t border-gray-200">
          <div className="space-y-2">
            <Link
              href="/admin/add-product"
              onClick={() => setMobileMenuOpen(false)} // Close mobile menu on navigation
              className="flex items-center space-x-2 w-full px-4 py-2 bg-black hover:bg-gray-800 text-white rounded-lg transition-colors duration-200"
            >
              <UserPlus size={16} />
              <span className="text-sm font-medium">Add Product</span>
            </Link>
            
            <Link 
            target="_blank"
              href="https://ja-yash.com"
            
              onClick={() => setMobileMenuOpen(false)} // Close mobile menu on navigation
              className="flex items-center space-x-2 w-full px-4 py-2 bg-black hover:bg-gray-800 text-white rounded-lg transition-colors duration-200"
            >
              <Globe size={16} />
              <span className="text-sm font-medium">Visit Website</span>
            </Link>
          </div>
        </div>
      </nav>
    </>
  )
}