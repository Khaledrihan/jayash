'use client'

import { 
  LayoutDashboard, 
  ArrowDownLeft,
  Users, 
  UserPlus,
  Calendar,
  FileText,
  
  DollarSign,
  Menu,
  X,
  Mail,
  Eye
} from "lucide-react"
import { useState } from "react"
import Link from "next/link"

interface MobileNavProps {
  currentPath: string
}

export function MobileNav({ currentPath }: MobileNavProps) {
  const [isOpen, setIsOpen] = useState(false)

  const menuItems = [
    { 
      icon: LayoutDashboard, 
      label: "Dashboard", 
      href: "/admin", 
      active: currentPath === "/admin"
    },
    { 
      icon: Users, 
      label: "Products", 
      href: "/admin/products", 
      active: currentPath.includes("/admin/products")
    },
    { 
      icon: UserPlus, 
      label: "Orders", 
      href: "/admin/orders", 
      active: currentPath.includes("/admin/orders")
    },
    { 
      icon: Calendar, 
      label: "Promo Codes", 
      href: "/admin/promo-codes", 
      active: currentPath.includes("/admin/promo-codes")
    },
    { 
      icon: FileText, 
      label: "Notifications", 
      href: "/admin/notifications", 
      active: currentPath.includes("/admin/notifications")
    },
    { 
      icon: Mail, 
      label: "Newsletter", 
      href: "/admin/newsletter", 
      active: currentPath.includes("/admin/newsletter")
    },
     {
    icon: ArrowDownLeft,
    label: "Return",
    href:"/admin/return",
    active: currentPath === "/admin/return"
    },
    { 
      icon: Eye, 
      label: "Product Visibility", 
      href: "/admin/product-visibility", 
      active: currentPath === "/admin/product-visibility"
    },
    // { 
    //   icon: TrendingUp, 
    //   label: "Analytics", 
    //   href: "/admin/analytics", 
    //   active: currentPath === "/admin/analytics"
    // },
    { 
      icon: DollarSign, 
      label: "Financial", 
      href: "/admin/financial", 
      active: currentPath === "/admin/financial"
    },
   
  ]

  const quickActions = [
    {
      icon: UserPlus,
      label: "Add Product",
      href: "/admin/add-product"
    },
    {
      icon: Calendar,
      label: "Add Promo Code", 
      href: "/admin/add-promo-code"
    }
  ]

  const closeMenu = () => setIsOpen(false)

  return (
    <>
      {/* Mobile Header - Always visible on small screens */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-black z-50 flex items-center justify-between px-4">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 text-black hover:bg-gray-100 rounded-md"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
        
        <div className="flex items-center space-x-2">
          
          <span className="font-bold text-black text-sm">JAYASH</span>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isOpen && (
        <>
          <div 
            className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40 mt-16"
            onClick={closeMenu}
          />
          
          <div className="lg:hidden fixed top-16 left-0 bottom-0 w-80 max-w-[85vw] bg-white z-50 overflow-y-auto border-r border-black">
            {/* Menu Items */}
            <div className="p-4 text-left">
              <div className="space-y-1">
                {menuItems.map((item, index) => {
                  const IconComponent = item.icon
                  return (
                    <Link
                      key={index}
                      href={item.href}
                      onClick={closeMenu}
                      className={`flex items-center justify-start space-x-3 px-3 py-3 rounded-lg transition-colors text-left ${
                        item.active
                          ? 'bg-black text-white'
                          : 'text-black hover:bg-gray-100'
                      }`}
                    >
                      <IconComponent size={20} />
                      <span className="font-medium">{item.label}</span>
                    </Link>
                  )
                })}
              </div>
              
              {/* Quick Actions */}
              <div className="mt-6 pt-6 border-t border-black text-left">
                <h3 className="text-xs font-semibold text-black uppercase tracking-wider mb-3 text-left">Quick Actions</h3>
                <div className="space-y-2">
                  {quickActions.map((action, index) => {
                    const IconComponent = action.icon
                    return (
                      <Link
                        key={index}
                        href={action.href}
                        onClick={closeMenu}
                        className="flex items-center justify-start space-x-2 w-full px-3 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors text-left"
                      >
                        <IconComponent size={16} />
                        <span className="text-sm font-medium">{action.label}</span>
                      </Link>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  )
}
