'use client'

import React from 'react'
import Link from 'next/link'
import Nav from '../sections/Nav'
import Footer from '../sections/Footer'

const ThankYouPage = () => {

  
  return (
    <>
      <Nav />
      <main className="min-h-screen bg-white pt-20 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h1 className="text-4xl md:text-5xl font-light mb-8 text-black transition-colors duration-300">LEGAL & POLICY</h1>
          
          <div className="max-w-2xl mx-auto space-y-6 text-black transition-colors duration-300">
            <p>
            Legal & Policy
            Jayash  respects your privacy and is committed to protecting the personal information you share with us. This Privacy Policy explains how we collect, use, store, and protect your data when you visit or interact with our website and services.
 
  <br />
<br />
1. Information We Collect
We may collect personal information including, but not limited to: name, email address, phone number, payment details, and other information necessary to provide our services or improve your experience.
  <br />
2. Use of Your Information
Your data is used solely to:

Process and fulfill your orders

Communicate with you regarding your account, orders, or inquiries

Improve our services and website functionality

Comply with legal obligations
<br />
3. Data Protection
Jayash implements strict security measures to protect your personal information from unauthorized access, disclosure, or alteration
<br />
4. Sharing of Information
We do not sell, trade, or rent your personal information to third parties. We may share data with trusted service providers strictly for operational purposes, under confidentiality agreements.
<br />
5. Your Rights
You have the right to access, correct, or request deletion of your personal information at any time by contacting us at <a href="mailto:JAYASH@gmail.com" className="text-blue-600 hover:text-blue-800 underline transition-colors duration-300">JAYASH@gmail.com</a>
<br />

6. Cookies and Tracking
Our website may use cookies and similar technologies to enhance your browsing experience. You can manage your cookie preferences in your browser settings.
<br/>
7. Changes to this Policy
We may update this policy periodically. Continued use of our services indicates your acceptance of any changes.
            </p>
            
         
       
            
            {/* Navigation buttons */}
           
            <p>
            You agree to use our website for lawful purposes only. Any misuse, including fraud, unauthorized access, or infringement of intellectual property, is strictly prohibited.            </p>
            <p className="text-sm">
              If you have any questions, feel free to contact us.
            </p>
          </div>

          <Link 
            href="/"
            className="inline-block mt-12 px-8 py-4 bg-black text-white dark:bg-white dark:text-black hover:bg-gray-900 dark:hover:bg-gray-200 transition-colors duration-300"
          >
            Back to Home
          </Link>
        </div>
        <Footer />
      </main>
    </>
  )
}

export default ThankYouPage 