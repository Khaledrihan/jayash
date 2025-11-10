'use client'
import { Bell, Search, User, TrendingUp, TrendingDown, DollarSign, Users, CreditCard, Activity, Loader2, Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { SideBarNav } from "./sections/SideBarNav"
import { MobileNav } from "./sections/MobileNav"
import { useState, useEffect, lazy, Suspense } from "react"
import ProtectedAdminRoute from "@/components/auth/protected-admin-route"

// Lazy load heavy components
const AreaChart = lazy(() => import('recharts').then(module => ({ default: module.AreaChart })));
const Area = lazy(() => import('recharts').then(module => ({ default: module.Area })));
const XAxis = lazy(() => import('recharts').then(module => ({ default: module.XAxis })));
const YAxis = lazy(() => import('recharts').then(module => ({ default: module.YAxis })));
const CartesianGrid = lazy(() => import('recharts').then(module => ({ default: module.CartesianGrid })));
const ResponsiveContainer = lazy(() => import('recharts').then(module => ({ default: module.ResponsiveContainer })));
const Tooltip = lazy(() => import('recharts').then(module => ({ default: module.Tooltip })));

// Icon mapping for dashboard cards [[memory:7849211]]
const iconMap: { [key: string]: any } = {
  DollarSign,
  Users,
  CreditCard,
  Activity,
  Mail
}

// Interface for dashboard data [[memory:7694902]]
interface DashboardData {
  cards: Array<{
    title: string;
    value: string;
    icon: string;
    change: string;
    subtitle: string;
  }>;
  chartData: Array<{
    name: string;
    revenue: number;
  }>;
  recentTransactions: Array<{
    id: string;
    user: string;
    email: string;
    amount: string;
    status: string;
    avatar: string;
  }>;
  summaryStats: {
    totalEmployees: number;
    totalInterns: number;
    totalEvents: number;
    totalForms: number;
    activeEmployees: number;
    activeInterns: number;
    upcomingEvents: number;
    activeForms: number;
  };
}
  // Function to process orders for chart data
  const processOrdersForChart = (orders: any[]) => {
    const last7Days: Array<{date: string, orders: number, revenue: number}> = [];
    const today = new Date();
    
    // Generate last 7 days
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
      
      last7Days.push({
        date: dayName,
        orders: 0,
        revenue: 0
      });
    }
    
    // Count orders and revenue for each day
    if (orders && orders.length > 0) {
      orders.forEach((order: any) => {
        try {
          const orderDate = new Date(order.orderDate || order.createdAt);
          if (!isNaN(orderDate.getTime())) {
            const today = new Date();
            const daysDiff = Math.floor((today.getTime() - orderDate.getTime()) / (1000 * 60 * 60 * 24));
            
            if (daysDiff >= 0 && daysDiff <= 6) {
              const dayIndex = 6 - daysDiff;
              if (last7Days[dayIndex]) {
                last7Days[dayIndex].orders += 1;
                last7Days[dayIndex].revenue += order.totalAmount || order.total || 0;
              }
            }
          }
        } catch (error) {
          console.error('Error processing order for chart:', error);
        }
      });
    }
    
    return last7Days;
  };

  // Function to process monthly data
  const processMonthlyData = (orders: any[]) => {
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    
    const monthlySales = months.map(month => ({ name: month, sales: 0 }));
    
    if (orders && orders.length > 0) {
      orders.forEach((order: any) => {
        try {
          const orderDate = new Date(order.orderDate || order.createdAt);
          if (!isNaN(orderDate.getTime())) {
            const monthIndex = orderDate.getMonth();
            if (monthIndex >= 0 && monthIndex < 12) {
              monthlySales[monthIndex].sales += order.totalAmount || order.total || 0;
            }
          }
        } catch (error) {
          console.error('Error processing order date:', error);
        }
      });
    }
    
    return monthlySales;
  };

export function Dashboard() {
  // State management for dashboard data [[memory:7694889]]
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentPath, setCurrentPath] = useState('/admin')
  const [recentOrders, setRecentOrders] = useState<any[]>([])
  const [recentProducts, setRecentProducts] = useState<any[]>([])
  const [recentReturns, setRecentReturns] = useState<any[]>([])
  const [monthlyData, setMonthlyData] = useState<Array<{name: string, sales: number}>>([
    { name: 'Jan', sales: 0 },
    { name: 'Feb', sales: 0 },
    { name: 'Mar', sales: 0 },
    { name: 'Apr', sales: 0 },
    { name: 'May', sales: 0 },
    { name: 'Jun', sales: 0 },
    { name: 'Jul', sales: 0 },
    { name: 'Aug', sales: 0 },
    { name: 'Sep', sales: 0 },
    { name: 'Oct', sales: 0 },
    { name: 'Nov', sales: 0 },
    { name: 'Dec', sales: 0 }
  ])

  // Navigation function for table links
  const setActiveSection = (section: string) => {
    if (typeof window !== 'undefined') {
      window.location.href = `/admin/${section}`
    }
  }

  // Update current path
  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCurrentPath(window.location.pathname)
    }
  }, [])

  // Optimized dashboard data fetching - single API call with all data
  const fetchDashboardData = async (forceRefresh = false) => {
    try {
      setIsLoading(true)
      setError(null)
      
      // Single optimized API call for all dashboard data
      const dashboardUrl = forceRefresh ? '/api/admin/dashboard?refresh=true' : '/api/admin/dashboard';
      const dashboardResponse = await fetch(dashboardUrl);
      
      if (!dashboardResponse.ok) {
        throw new Error(`Failed to fetch dashboard data: ${dashboardResponse.status}`)
      }
      
      const dashboardResult = await dashboardResponse.json()
      
      if (dashboardResult.success) {
        setDashboardData(dashboardResult.data)
        
        // Process recent orders from the API response
        if (dashboardResult.data.recentTransactions) {
          setRecentOrders(dashboardResult.data.recentTransactions.map((transaction: any) => ({
            _id: transaction.id,
            customerName: transaction.user || 'N/A',
            status: transaction.status || 'pending',
            total: parseInt(transaction.amount.replace('L.E ', '').replace(',', '')) || 0,
            createdAt: 'Recent'
          })))
        }
        
        // Process recent products from the API response
        if (dashboardResult.data.recentProducts) {
          setRecentProducts(dashboardResult.data.recentProducts)
        }

        // Process recent returns from the API response
        if (dashboardResult.data.returns) {
          setRecentReturns(dashboardResult.data.returns);
        }
         
         // Set default monthly data - will be enhanced in background
         setMonthlyData([
          { name: 'Jan', sales: 0 }, { name: 'Feb', sales: 0 }, { name: 'Mar', sales: 0 },
          { name: 'Apr', sales: 0 }, { name: 'May', sales: 0 }, { name: 'Jun', sales: 0 },
          { name: 'Jul', sales: 0 }, { name: 'Aug', sales: 0 }, { name: 'Sep', sales: 0 },
          { name: 'Oct', sales: 0 }, { name: 'Nov', sales: 0 }, { name: 'Dec', sales: 0 }
        ])
        
        // Fetch monthly chart data in the background (non-blocking, optional enhancement)
        setTimeout(async () => {
          try {
            const ordersResponse = await fetch('/api/orders');
            if (ordersResponse.ok) {
              const ordersResult = await ordersResponse.json()
              if (ordersResult.orders && Array.isArray(ordersResult.orders)) {
                const monthly = processMonthlyData(ordersResult.orders)
                setMonthlyData(monthly)
              }
            }
          } catch (bgError) {
            console.warn('Background monthly data fetch failed:', bgError)
            // Don't show error to user for background operations
          }
        }, 500) // Load chart data after dashboard is fully loaded
        
      } else {
        throw new Error(dashboardResult.error || 'Failed to load dashboard data')
      }
      
    } catch (error) {
      console.error('Dashboard data fetch error:', error)
      setError(error instanceof Error ? error.message : 'Unknown error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  // Load data on component mount [[memory:7694889]]
  useEffect(() => {
    fetchDashboardData()
  }, [])

  // Enhanced loading state with skeleton components
  if (isLoading) {
    return (
      <>
        {/* Desktop Navigation */}
        <div className="hidden lg:block">
          <SideBarNav />
        </div>
        
        {/* Mobile Navigation */}
        <MobileNav currentPath={currentPath} />
        
        {/* Main content area with skeletons */}
        <div className="lg:ml-64 pt-16 lg:pt-0">
          {/* Header skeleton */}
          <header className="flex items-center justify-between p-6 border-b border-border bg-background">
            <div>
              <div className="h-8 bg-gray-300 rounded w-32 mb-2 animate-pulse"></div>
              <div className="h-4 bg-gray-200 rounded w-64 animate-pulse"></div>
            </div>
            <div className="flex items-center gap-4">
              <div className="h-8 w-16 bg-gray-300 rounded animate-pulse"></div>
              <div className="h-8 w-64 bg-gray-300 rounded animate-pulse"></div>
              <div className="h-8 w-8 bg-gray-300 rounded-full animate-pulse"></div>
              <div className="h-8 w-8 bg-gray-300 rounded-full animate-pulse"></div>
            </div>
          </header>

          {/* Dashboard cards skeleton */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 p-6">
            {[1, 2, 3, 4].map((index) => (
              <div key={index} className="bg-white border rounded-lg p-4 animate-pulse">
                <div className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div className="h-4 bg-gray-300 rounded w-24"></div>
                  <div className="h-4 w-4 bg-gray-300 rounded"></div>
                </div>
                <div className="h-8 bg-gray-400 rounded w-16 mb-2"></div>
                <div className="flex items-center text-xs">
                  <div className="h-3 w-3 bg-gray-300 rounded mr-1"></div>
                  <div className="h-3 bg-gray-300 rounded w-20"></div>
                </div>
                <div className="h-3 bg-gray-200 rounded w-32 mt-2"></div>
              </div>
            ))}
          </div>

          {/* Chart and tables skeleton */}
          <div className="px-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div className="bg-white border rounded-lg p-4 animate-pulse">
                <div className="h-6 bg-gray-300 rounded w-48 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-64 mb-4"></div>
                <div className="h-80 bg-gray-100 rounded"></div>
              </div>
            </div>
            
            {/* Tables skeleton */}
            {[1, 2].map((tableIndex) => (
              <div key={tableIndex} className="bg-white border rounded-lg p-4 mb-6 animate-pulse">
                <div className="h-6 bg-gray-300 rounded w-32 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-48 mb-4"></div>
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((rowIndex) => (
                    <div key={rowIndex} className="flex items-center space-x-4">
                      <div className="h-4 bg-gray-300 rounded w-16"></div>
                      <div className="h-4 bg-gray-300 rounded w-32"></div>
                      <div className="h-4 bg-gray-300 rounded w-20"></div>
                      <div className="h-4 bg-gray-300 rounded w-24"></div>
                      <div className="h-4 bg-gray-300 rounded w-16"></div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </>
    )
  }

  // Error state component [[memory:7694889]]
  if (error || !dashboardData) {
    return (
      <>
        <SideBarNav />
        <div className="flex flex-col items-center justify-center h-96 text-center">
          <div className="text-destructive mb-4">
            <h3 className="text-lg font-semibold">Error Loading Dashboard</h3>
            <p className="text-sm text-muted-foreground">{error || 'Failed to load data'}</p>
          </div>
          <Button onClick={() => fetchDashboardData(true)} variant="outline">
            Try Again
          </Button>
        </div>
      </>
    )
  }

  return (
    <>
      {/* Desktop Navigation */}
      <div className="hidden lg:block">
        <SideBarNav />
      </div>
      
      {/* Mobile Navigation */}
      <MobileNav currentPath={currentPath} />
      
      {/* Main content area */}
      <div className="lg:ml-64 pt-16 lg:pt-0">
        {/* Header section with search and user info [[memory:7694889]] */}
        <header className="flex items-center justify-between p-6 border-b border-border bg-background">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Welcome back! Here's your admin overview.
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          {/* Refresh button */}
          <Button 
            onClick={() => fetchDashboardData(true)} 
            variant="outline" 
            size="sm"
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            <Activity size={16} className={isLoading ? 'animate-spin' : ''} />
            {isLoading ? 'Loading...' : 'Refresh'}
          </Button>
          
          {/* Search functionality [[memory:7769986]] */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
            <Input 
              placeholder="Search..." 
              className="pl-10 w-64 bg-transparent border border-white text-white"
            />
          </div>
          
          {/* Notifications button [[memory:7694879]] */}
          <Button variant="ghost" size="sm" className="relative">
            <Bell size={18} />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-orange-500 rounded-full"></span>
          </Button>
          
          {/* User Avatar [[memory:7694889]] */}
          <Avatar>
            <AvatarImage src="/placeholder-avatar.jpg" />
            <AvatarFallback><User size={16} /></AvatarFallback>
          </Avatar>
        </div>
      </header>

      {/* Dashboard cards section [[memory:7694889]] */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 p-6">
        {(dashboardData.cards || []).map((card, index) => {
          const IconComponent = iconMap[card.icon] || DollarSign
          return (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {card.title}
                </CardTitle>
                <IconComponent className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{card.value}</div>
                <div className="flex items-center text-xs text-muted-foreground">
                  {card.change.startsWith('+') ? (
                    <TrendingUp className="mr-1 h-3 w-3 text-green-500" />
                  ) : card.change.startsWith('-') ? (
                    <TrendingDown className="mr-1 h-3 w-3 text-red-500" />
                  ) : (
                    <TrendingUp className="mr-1 h-3 w-3 text-gray-500" />
                  )}
                  <span className={`${
                    card.change.startsWith('+') ? 'text-green-500' :
                    card.change.startsWith('-') ? 'text-red-500' :
                    'text-gray-500'
                  }`}>
                    {card.change}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {card.subtitle}
                </p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Charts Section [[memory:7694889]] */}
      <div className="px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          

          {/* Monthly Sales Overview */}
      <Card className="bg-white border-gray-200">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-black">Monthly Sales Overview</CardTitle>
          <CardDescription className="text-gray-600">Sales performance for all months</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <Suspense fallback={
              <div className="flex items-center justify-center h-full">
                <Loader2 className="h-6 w-6 animate-spin text-black" />
                <span className="ml-2 text-gray-600">Loading chart...</span>
              </div>
            }>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={monthlyData}
                  margin={{
                    top: 10,
                    right: 30,
                    left: 10,
                    bottom: 10,
                  }}
                >
                  <CartesianGrid 
                    strokeDasharray="3 3" 
                    stroke="rgba(0,0,0,0.1)" 
                  />
                  <XAxis 
                    dataKey="name" 
                    stroke="rgba(0,0,0,0.7)" 
                    tick={{ fill: 'rgba(0,0,0,0.7)', fontSize: 12 }}
                  />
                  <YAxis 
                    stroke="rgba(0,0,0,0.7)" 
                    tick={{ fill: 'rgba(0,0,0,0.7)', fontSize: 12 }}
                  />
                  <Tooltip 
                    formatter={(value) => [`L.E ${Number(value).toLocaleString()}`, 'Sales']} 
                    contentStyle={{
                      backgroundColor: '#fff',
                      color: '#000',
                      border: '1px solid rgba(0,0,0,0.2)',
                      borderRadius: '8px',
                      padding: '12px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                    itemStyle={{
                      color: '#000',
                    }}
                    labelStyle={{
                      color: '#000',
                      fontWeight: 'bold'
                    }}
                  />
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#000000" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#000000" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                  <Area 
                    type="monotone" 
                    dataKey="sales" 
                    stroke="#000000"
                    strokeWidth={3}
                    fill="url(#colorSales)" 
                    fillOpacity={1}
                    connectNulls={true}
                    dot={{ fill: '#000000', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: '#000000', strokeWidth: 2, fill: '#ffffff' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Suspense>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-4 gap-2 text-xs">
              {monthlyData.map((month, index) => (
                <div key={index} className="flex flex-col items-center">
                  <span className="font-medium text-black">{month.name}</span>
                  <span className="text-gray-600">L.E {month.sales.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
        </div>

        
        {/* Recent Orders Table */}
      <Card className="bg-white border-gray-200">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-black">Recent Orders</CardTitle>
          <CardDescription className="text-gray-600">Latest orders across your store</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="px-4 py-2 text-left font-medium text-black">Order ID</th>
                  <th className="px-4 py-2 text-left font-medium text-black">Customer</th>
                  <th className="px-4 py-2 text-left font-medium text-black">Status</th>
                  <th className="px-4 py-2 text-left font-medium text-black">Date</th>
                  <th className="px-4 py-2 text-right font-medium text-black">Amount</th>
                  <th className="px-4 py-2 text-right font-medium text-black"></th>
                </tr>
              </thead>
              <tbody>
                {recentOrders && recentOrders.length > 0 ? (
                  recentOrders.map((order) => (
                    <tr key={order._id} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-4 py-2 text-black">{order._id && order._id.length > 6 ? order._id.slice(-6) : order._id}</td>
                      <td className="px-4 py-2 text-black">{order.customerName}</td>
                      <td className="px-4 py-2">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          order.status === 'pending' ? 'bg-yellow-600 text-black' :
                          order.status === 'confirmed' ? 'bg-blue-600 text-black' :
                          order.status === 'shipped' ? 'bg-purple-600 text-black' :
                          order.status === 'delivered' ? 'bg-green-600 text-black' :
                          'bg-red-600 text-black'
                        }`}>
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-gray-300">{order.createdAt}</td>
                      <td className="px-4 py-2 text-right font-medium text-black">L.E {order.total.toLocaleString()}</td>
                      <td className="px-4 py-2 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setActiveSection('orders')}
                            className="text-black hover:text-gray-600"
                          >
                            View
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-4 py-4 text-center text-gray-600">
                      No recent orders found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {recentOrders.length > 0 && (
            <div className="mt-4 text-center">
              <button
                onClick={() => setActiveSection('orders')}
                className="text-sm text-blue-600 hover:text-blue-500 inline-flex items-center"
              >
                View All Orders
                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                </svg>
              </button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Products Table */}
      <Card className="bg-white border-gray-200">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-black">Recent Products</CardTitle>
          <CardDescription className="text-gray-600">Latest products added to your store</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="px-4 py-2 text-left font-medium text-black">Product Name</th>
                  <th className="px-4 py-2 text-left font-medium text-black">Price</th>
                  <th className="px-4 py-2 text-left font-medium text-black">Featured</th>
                  <th className="px-4 py-2 text-left font-medium text-black">Date Added</th>
                  <th className="px-4 py-2 text-right font-medium text-black"></th>
                </tr>
              </thead>
              <tbody>
                {recentProducts && recentProducts.length > 0 ? (
                  recentProducts.map((product) => (
                    <tr key={product._id} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-4 py-2 text-black">{product.name}</td>
                      <td className="px-4 py-2 text-black">L.E {product.price?.toLocaleString()}</td>
                      <td className="px-4 py-2">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          product.isFeatured ? 'bg-green-600 text-black' : 'bg-gray-600 text-black'
                        }`}>
                          {product.isFeatured ? 'Featured' : 'Regular'}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-gray-600">{product.createdAt}</td>
                      <td className="px-4 py-2 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setActiveSection('products')}
                            className="text-black hover:text-gray-600"
                          >
                            View
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-4 py-4 text-center text-gray-600">
                      No recent products found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {recentProducts.length > 0 && (
            <div className="mt-4 text-center">
              <button
                onClick={() => setActiveSection('products')}
                className="text-sm text-blue-600 hover:text-blue-500 inline-flex items-center"
              >
                View All Products
                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                </svg>
              </button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Returns Table */}
      <Card className="bg-white border-gray-200">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-black">Recent Returns</CardTitle>
          <CardDescription className="text-gray-600">Latest return requests from customers</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="px-4 py-2 text-left font-medium text-black">Order #</th>
                  <th className="px-4 py-2 text-left font-medium text-black">Email</th>
                  <th className="px-4 py-2 text-right font-medium text-black"></th>
                </tr>
              </thead>
              <tbody>
                {recentReturns && recentReturns.length > 0 ? (
                  recentReturns.slice(0, 5).map((returnItem) => (
                    <tr key={returnItem._id} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-4 py-2 text-black">{returnItem.orderNumber}</td>
                      <td className="px-4 py-2 text-black">{returnItem.email}</td>
                      <td className="px-4 py-2 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setActiveSection('return')}
                            className="text-black hover:text-gray-600"
                          >
                            View
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="px-4 py-4 text-center text-gray-600">
                      No recent returns found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {recentReturns.length > 0 && (
            <div className="mt-4 text-center">
              <button
                onClick={() => setActiveSection('return')}
                className="text-sm text-blue-600 hover:text-blue-500 inline-flex items-center"
              >
                View All Returns
                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
                </svg>
              </button>
            </div>
          )}
        </CardContent>
      </Card>
      </div>
      </div> {/* Close main content area */}
    </>
  )
}

// Wrap Dashboard with authentication protection
export default function AdminPage() {
  return (
    <ProtectedAdminRoute>
      <Dashboard />
    </ProtectedAdminRoute>
  );
}
