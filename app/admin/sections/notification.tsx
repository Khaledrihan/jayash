"use client";

import React, { useState, useEffect } from 'react';
import { Bell, Check, X, Package, AlertCircle, Info } from 'lucide-react';
import { SideBarNav } from './SideBarNav';

interface Notification {
  _id: string;
  type: 'order' | 'stock' | 'system';
  title: string;
  message: string;
  data?: any;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

const Notifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingAsRead, setMarkingAsRead] = useState<string[]>([]);

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/notifications?limit=100');
      const data = await response.json();
      
      if (data.success) {
        setNotifications(data.notifications);
      } else {
        console.error('Failed to fetch notifications:', data.error);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  // Mark notification as read
  const markAsRead = async (notificationId: string) => {
    try {
      setMarkingAsRead(prev => [...prev, notificationId]);
      
      const response = await fetch('/api/admin/notifications', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          notificationIds: [notificationId]
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        setNotifications(prev => 
          prev.map(notif => 
            notif._id === notificationId 
              ? { ...notif, isRead: true }
              : notif
          )
        );
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    } finally {
      setMarkingAsRead(prev => prev.filter(id => id !== notificationId));
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    const unreadIds = notifications
      .filter(notif => !notif.isRead)
      .map(notif => notif._id);
    
    if (unreadIds.length === 0) return;
    
    try {
      const response = await fetch('/api/admin/notifications', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          notificationIds: unreadIds
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        setNotifications(prev => 
          prev.map(notif => ({ ...notif, isRead: true }))
        );
      }
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  // Get notification icon
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'order':
        return <Package className="h-5 w-5 text-green-500" />;
      case 'stock':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      case 'system':
        return <Info className="h-5 w-5 text-blue-500" />;
      default:
        return <Bell className="h-5 w-5 text-gray-500" />;
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  // Render stock levels
  const renderStockLevels = (stockLevels: any[]) => {
    if (!stockLevels || stockLevels.length === 0) return null;
    
    return (
      <div className="mt-3 p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm">
        <div className="font-semibold text-gray-700 mb-2 text-xs uppercase tracking-wide">Stock Levels:</div>
        <div className="space-y-1.5">
          {stockLevels.map((stock, index) => (
            <div key={index} className="flex items-center justify-between text-sm">
              <span className="text-gray-900 font-medium">
                {stock.productName}
                {stock.variantName && <span className="text-gray-500 ml-1">({stock.variantName})</span>}
              </span>
              <div className="flex items-center gap-2">
                <span className={`font-semibold ${stock.remainingStock < 5 ? 'text-orange-600' : 'text-green-600'}`}>
                  {stock.remainingStock} left
                </span>
                {stock.totalStock && (
                  <span className="text-gray-400 text-xs">
                    / {stock.totalStock}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  useEffect(() => {
    fetchNotifications();
    
    // Refresh notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const unreadCount = notifications.filter(notif => !notif.isRead).length;

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <SideBarNav />
        <div className="flex-1 p-8 lg:ml-64">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-3xl font-light text-gray-900">Notifications</h1>
            </div>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="bg-white border border-gray-200 p-6 rounded-lg shadow-sm animate-pulse">
                  <div className="h-5 bg-gray-200 rounded w-3/4 mb-3"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <SideBarNav />
      
      <div className="flex-1 p-4 lg:p-8 lg:ml-64">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Bell className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl lg:text-3xl font-light text-gray-900">Notifications</h1>
                {unreadCount > 0 && (
                  <p className="text-sm text-gray-500 mt-0.5">
                    {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
                  </p>
                )}
              </div>
            </div>
            
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="bg-black hover:bg-gray-800 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 w-full sm:w-auto justify-center"
              >
                <Check className="h-4 w-4" />
                Mark All as Read
              </button>
            )}
          </div>

          {/* Notifications List */}
          {notifications.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-lg shadow-sm text-center py-16 px-6">
              <div className="flex justify-center mb-4">
                <div className="p-4 bg-gray-100 rounded-full">
                  <Bell className="h-12 w-12 text-gray-400" />
                </div>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications yet</h3>
              <p className="text-gray-500 text-sm">When you receive notifications, they'll appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`bg-white border rounded-lg shadow-sm transition-all hover:shadow-md ${
                    notification.isRead
                      ? 'border-gray-200'
                      : 'border-blue-200 bg-blue-50/30'
                  }`}
                >
                  <div className="p-4 lg:p-6">
                    <div className="flex items-start justify-between gap-4">
                      {/* Left Side - Icon & Content */}
                      <div className="flex items-start gap-3 lg:gap-4 flex-1 min-w-0">
                        {/* Icon */}
                        <div className={`flex-shrink-0 p-2 rounded-lg ${
                          notification.type === 'order' ? 'bg-green-100' :
                          notification.type === 'stock' ? 'bg-yellow-100' :
                          'bg-blue-100'
                        }`}>
                          {getNotificationIcon(notification.type)}
                        </div>
                        
                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start gap-2 mb-1">
                            <h3 className={`font-semibold text-base ${
                              notification.isRead ? 'text-gray-500' : 'text-gray-900'
                            }`}>
                              {notification.title}
                            </h3>
                            {!notification.isRead && (
                              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                            )}
                          </div>
                          
                          <p className={`text-sm leading-relaxed ${
                            notification.isRead ? 'text-gray-400' : 'text-gray-700'
                          }`}>
                            {notification.message}
                          </p>
                          
                          {/* Stock Levels */}
                          {notification.type === 'order' && notification.data?.stockLevels && 
                            renderStockLevels(notification.data.stockLevels)
                          }
                          
                          {/* Timestamp */}
                          <div className="flex items-center gap-2 mt-3">
                            <span className="text-xs text-gray-400 font-medium">
                              {formatDate(notification.createdAt)}
                            </span>
                            {notification.type === 'order' && notification.data?.orderId && (
                              <>
                                <span className="text-gray-300">•</span>
                                <span className="text-xs text-gray-400">
                                  Order #{notification.data.orderId.slice(-6)}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      {/* Right Side - Mark as Read Button */}
                      {!notification.isRead && (
                        <button
                          onClick={() => markAsRead(notification._id)}
                          disabled={markingAsRead.includes(notification._id)}
                          className="flex-shrink-0 p-2 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 group"
                          title="Mark as read"
                        >
                          <Check className="h-5 w-5 text-gray-400 group-hover:text-green-600" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notifications;



