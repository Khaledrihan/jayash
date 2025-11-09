'use client'
// Admin page to control visibility of all products at once
import { useState, useEffect } from 'react'
import Image from 'next/image'
import { Loader2, Eye, EyeOff } from 'lucide-react'
import { SideBarNav } from '../sections/SideBarNav'

export default function ProductVisibilityPage() {
  // State for managing product visibility
  const [allVisible, setAllVisible] = useState(true)
  // State for tracking loading during API calls
  const [isLoading, setIsLoading] = useState(true)
  // State for tracking toggling action
  const [isToggling, setIsToggling] = useState(false)
  // State for product statistics
  const [stats, setStats] = useState({
    totalProducts: 0,
    activeProducts: 0,
    hiddenProducts: 0
  })

  // Fetch current visibility status on component mount
  useEffect(() => {
    fetchVisibilityStatus()
  }, [])

  // Function to fetch current visibility status from API
  const fetchVisibilityStatus = async () => {
    try {
      setIsLoading(true)
      // Call the API to get current visibility status
      const response = await fetch('/api/admin/products/visibility')
      const data = await response.json()
      
      if (data.success) {
        // Update state with fetched data
        setAllVisible(data.data.allVisible)
        setStats({
          totalProducts: data.data.totalProducts,
          activeProducts: data.data.activeProducts,
          hiddenProducts: data.data.hiddenProducts
        })
      }
    } catch (error) {
      console.error('Error fetching visibility status:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Function to toggle visibility of all products
  const handleToggleVisibility = async () => {
    try {
      setIsToggling(true)
      // New visibility state (opposite of current)
      const newVisibility = !allVisible
      
      // Call API to update all products
      const response = await fetch('/api/admin/products/visibility', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ visible: newVisibility })
      })
      
      const data = await response.json()
      
      if (data.success) {
        // Update local state
        setAllVisible(newVisibility)
        // Refresh statistics
        await fetchVisibilityStatus()
      } else {
        alert('Failed to toggle visibility')
      }
    } catch (error) {
      console.error('Error toggling visibility:', error)
      alert('An error occurred while toggling visibility')
    } finally {
      setIsToggling(false)
    }
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <SideBarNav />
        <div className="flex-1 p-8 lg:ml-64">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-3xl font-light text-gray-900">Product Visibility</h1>
            </div>
            <div className="space-y-4">
              <div className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm animate-pulse">
                <div className="h-5 bg-gray-200 rounded w-3/4 mb-3"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <SideBarNav />
      
      <div className="flex-1 p-4 lg:p-8 lg:ml-64">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${allVisible ? 'bg-green-100' : 'bg-gray-100'}`}>
                {allVisible ? (
                  <Eye className="h-6 w-6 text-green-600" />
                ) : (
                  <EyeOff className="h-6 w-6 text-gray-600" />
                )}
              </div>
              <div>
                <h1 className="text-2xl lg:text-3xl font-light text-gray-900">Product Visibility</h1>
                <p className="text-sm text-gray-500 mt-0.5">
                  Control all products visibility at once
                </p>
              </div>
            </div>
            
            {/* Action button */}
            <button
              onClick={handleToggleVisibility}
              disabled={isToggling}
              className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 w-full sm:w-auto justify-center ${
                allVisible
                  ? 'bg-orange-500 hover:bg-orange-600 text-white'
                  : 'bg-green-500 hover:bg-green-600 text-white'
              } ${isToggling ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isToggling ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : allVisible ? (
                <>
                  <EyeOff className="h-4 w-4" />
                  Hide All Products
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4" />
                  Show All Products
                </>
              )}
            </button>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            {/* Total products */}
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 font-medium">Total Products</p>
                  <p className="text-3xl font-light text-gray-900 mt-2">{stats.totalProducts}</p>
                </div>
                <div className="p-3 bg-gray-100 rounded-lg">
                  <Eye className="h-6 w-6 text-gray-600" />
                </div>
              </div>
            </div>
            
            {/* Visible products */}
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 font-medium">Visible</p>
                  <p className="text-3xl font-light text-green-600 mt-2">{stats.activeProducts}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-lg">
                  <Eye className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </div>
            
            {/* Hidden products */}
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500 font-medium">Hidden</p>
                  <p className="text-3xl font-light text-orange-600 mt-2">{stats.hiddenProducts}</p>
                </div>
                <div className="p-3 bg-orange-100 rounded-lg">
                  <EyeOff className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Main Control Card */}
          <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
            <div className="p-6 lg:p-8">
              {/* Logo and Status */}
              <div className="flex flex-col items-center text-center mb-8">
                <div className="relative w-32 h-32 lg:w-40 lg:h-40 mb-6">
                  <Image
                    src="/images/logo-image.png"
                    alt="JAYASH Logo"
                    fill
                    className="object-contain"
                    priority
                  />
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-center gap-3">
                    <button
                      onClick={handleToggleVisibility}
                      disabled={isToggling}
                      className={`relative w-14 h-14 rounded-lg border-2 transition-all duration-300 flex items-center justify-center ${
                        allVisible
                          ? 'bg-green-500 border-green-500 hover:bg-green-600 hover:border-green-600'
                          : 'bg-gray-200 border-gray-300 hover:bg-gray-300 hover:border-gray-400'
                      } ${isToggling ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                      {isToggling ? (
                        <Loader2 className="w-6 h-6 animate-spin text-white" />
                      ) : allVisible ? (
                        <Eye className="w-6 h-6 text-white" />
                      ) : (
                        <EyeOff className="w-6 h-6 text-gray-600" />
                      )}
                    </button>
                    
                    <div className="text-left">
                      <p className="text-xl font-semibold text-gray-900">
                        {allVisible ? 'All Products Visible' : 'All Products Hidden'}
                      </p>
                      <p className="text-sm text-gray-500">
                        {allVisible
                          ? 'Customers can see all products'
                          : 'Products are hidden from customers'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Info box */}
              <div className="bg-white border border-black-200 rounded-lg p-4">
                <p className="text-sm text-black">
                  <strong>💡 Tip:</strong> bs eh ra2yek? hope u all success ya gamed
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

