'use client';

import React from 'react';

const AnalyticsPage = () => {
  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Analytics Dashboard</h1>
          <p className="text-gray-400">Monitor your store performance and insights</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Stats Cards */}
          <div className="bg-gray-900 p-6 rounded-lg border border-gray-800">
            <h3 className="text-sm font-medium text-gray-400 mb-2">Total Sales</h3>
            <p className="text-2xl font-bold">$0</p>
            <p className="text-sm text-green-400 mt-1">+0% from last month</p>
          </div>

          <div className="bg-gray-900 p-6 rounded-lg border border-gray-800">
            <h3 className="text-sm font-medium text-gray-400 mb-2">Orders</h3>
            <p className="text-2xl font-bold">0</p>
            <p className="text-sm text-green-400 mt-1">+0% from last month</p>
          </div>

          <div className="bg-gray-900 p-6 rounded-lg border border-gray-800">
            <h3 className="text-sm font-medium text-gray-400 mb-2">Products</h3>
            <p className="text-2xl font-bold">0</p>
            <p className="text-sm text-blue-400 mt-1">Active products</p>
          </div>

          <div className="bg-gray-900 p-6 rounded-lg border border-gray-800">
            <h3 className="text-sm font-medium text-gray-400 mb-2">Customers</h3>
            <p className="text-2xl font-bold">0</p>
            <p className="text-sm text-purple-400 mt-1">Total customers</p>
          </div>
        </div>

        <div className="bg-gray-900 p-6 rounded-lg border border-gray-800">
          <h2 className="text-xl font-semibold mb-4">Analytics Coming Soon</h2>
          <p className="text-gray-400">
            Advanced analytics and reporting features will be available soon. 
            This will include sales trends, customer insights, and performance metrics.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;























