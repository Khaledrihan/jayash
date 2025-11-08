'use client';

import React from 'react';

const FinancialPage = () => {
  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Financial Management</h1>
          <p className="text-gray-400">Manage your store's financial settings and reports</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Payment Settings */}
          <div className="bg-gray-900 p-6 rounded-lg border border-gray-800">
            <h2 className="text-xl font-semibold mb-4">Payment Settings</h2>
            <div className="space-y-4">
              <div className="p-4 bg-gray-800 rounded border">
                <h3 className="font-medium mb-2">Payment Methods</h3>
                <p className="text-sm text-gray-400">Configure accepted payment methods</p>
                <button className="mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">
                  Configure
                </button>
              </div>
              
              <div className="p-4 bg-gray-800 rounded border">
                <h3 className="font-medium mb-2">Currency Settings</h3>
                <p className="text-sm text-gray-400">Set default currency and exchange rates</p>
                <button className="mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">
                  Configure
                </button>
              </div>
            </div>
          </div>

          {/* Financial Reports */}
          <div className="bg-gray-900 p-6 rounded-lg border border-gray-800">
            <h2 className="text-xl font-semibold mb-4">Financial Reports</h2>
            <div className="space-y-4">
              <div className="p-4 bg-gray-800 rounded border">
                <h3 className="font-medium mb-2">Revenue Report</h3>
                <p className="text-sm text-gray-400">View detailed revenue analytics</p>
                <button className="mt-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors">
                  Generate Report
                </button>
              </div>
              
              <div className="p-4 bg-gray-800 rounded border">
                <h3 className="font-medium mb-2">Tax Reports</h3>
                <p className="text-sm text-gray-400">Export tax reports for accounting</p>
                <button className="mt-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors">
                  Generate Report
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-gray-900 p-6 rounded-lg border border-gray-800">
          <h2 className="text-xl font-semibold mb-4">Financial Overview</h2>
          <p className="text-gray-400">
            Advanced financial management features are being developed. 
            This will include detailed reporting, tax management, and payment processing controls.
          </p>
        </div>
      </div>
    </div>
  );
};

export default FinancialPage;























