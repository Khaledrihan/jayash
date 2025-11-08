'use client';

import React from 'react';

const HelpPage = () => {
  const faqItems = [
    {
      question: "How do I add a new product?",
      answer: "Navigate to the Products section and click 'Add Product'. Fill in all required fields including name, price, description, and upload images."
    },
    {
      question: "How do I manage orders?",
      answer: "Go to the Orders section to view all customer orders. You can update order status, view customer details, and manage fulfillment."
    },
    {
      question: "How do I create promo codes?",
      answer: "Visit the Promo Codes section to create discount codes. Set the discount percentage, expiration date, and usage limits."
    },
    {
      question: "How do I update product inventory?",
      answer: "In the Products section, click 'Edit' on any product to update stock levels, variants, and availability."
    },
    {
      question: "How do I view sales analytics?",
      answer: "Check the Analytics section for sales reports, customer insights, and performance metrics."
    }
  ];

  return (
    <div className="min-h-screen bg-black text-white p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Help & Support</h1>
          <p className="text-gray-400">Find answers to common questions and get support</p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gray-900 p-6 rounded-lg border border-gray-800 text-center">
            <div className="w-12 h-12 bg-blue-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
              <span className="text-xl">📚</span>
            </div>
            <h3 className="font-semibold mb-2">Documentation</h3>
            <p className="text-sm text-gray-400 mb-4">Complete guide to using the admin panel</p>
            <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">
              View Docs
            </button>
          </div>

          <div className="bg-gray-900 p-6 rounded-lg border border-gray-800 text-center">
            <div className="w-12 h-12 bg-green-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
              <span className="text-xl">💬</span>
            </div>
            <h3 className="font-semibold mb-2">Live Support</h3>
            <p className="text-sm text-gray-400 mb-4">Chat with our support team</p>
            <button className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors">
              Start Chat
            </button>
          </div>

          <div className="bg-gray-900 p-6 rounded-lg border border-gray-800 text-center">
            <div className="w-12 h-12 bg-purple-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
              <span className="text-xl">🎥</span>
            </div>
            <h3 className="font-semibold mb-2">Video Tutorials</h3>
            <p className="text-sm text-gray-400 mb-4">Step-by-step video guides</p>
            <button className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors">
              Watch Videos
            </button>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="bg-gray-900 p-6 rounded-lg border border-gray-800">
          <h2 className="text-xl font-semibold mb-6">Frequently Asked Questions</h2>
          <div className="space-y-6">
            {faqItems.map((item, index) => (
              <div key={index} className="border-b border-gray-800 pb-4">
                <h3 className="font-medium mb-2 text-blue-400">{item.question}</h3>
                <p className="text-gray-300 text-sm leading-relaxed">{item.answer}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Contact Support */}
        <div className="mt-8 bg-gray-900 p-6 rounded-lg border border-gray-800">
          <h2 className="text-xl font-semibold mb-4">Need More Help?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium mb-2">Email Support</h3>
              <p className="text-gray-400 text-sm mb-2">Get help via email within 24 hours</p>
              <a 
                href="mailto:support@jayash.com" 
                className="text-blue-400 hover:text-blue-300 text-sm"
              >
                support@jayash.com
              </a>
            </div>
            <div>
              <h3 className="font-medium mb-2">System Status</h3>
              <p className="text-gray-400 text-sm mb-2">Check if all systems are operational</p>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-green-400 text-sm">All systems operational</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpPage;























