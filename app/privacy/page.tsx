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
        <div className="px-4 py-16">
          <h1 className="text-4xl md:text-5xl font-light mb-8 text-black transition-colors duration-300 text-center">LEGAL & POLICY</h1>
          
          <div className="px-10 space-y-6 text-black transition-colors duration-300">
            {/* Intro paragraph - centered */}
            <p className='text-left'>
            
              <br />
              Jayash values your privacy and is committed to protecting your personal information. This Privacy Policy
              explains how we collect, use, and safeguard information when you visit our website ja-yash.com (the
              "Site") or interact with us online
            </p>
            
            {/* Section 1 */}
            <div className="space-y-2">
              <h3 className="text-xl font-normal pt-4 text-black underline">1. Information We Collect:</h3>
              <p className="text-left">
              We collect information you provide directly to us, such as when you:<br/> - Create an account
<br/>- Place an order
<br/>- Subscribe to our newsletter
<br/>- Contact our customer care team 
<br/> This may include your name, email address, shipping and billing details, and payment information.
We also collect certain technical information automatically, including your IP address, browser type, and
usage data, to help us improve our Site’s performance and user experience.
              </p>
            </div>
             {/* Section 2 */}
             <div className="space-y-2">
              <h3 className="text-xl font-normal pt-4 text-black underline">2. How We Use Your Information
              </h3>
              <p className="text-left">
              Your information is used to:
              <br/> - Process and fulfill orders

<br/>- Communicate with you about purchases and updates
<br/>- Improve our website and services
<br/>- Send marketing communications (only with your consent)
<br />-  Comply with legal obligations and prevent fraud
 
<br/> 
              </p>
            </div>
            
           
            
            {/* Section 3 */}
            <div className="space-y-2">
              <h3 className="text-xl font-normal pt-4 text-black underline">3.  Sharing Your Information
              </h3>
              <p className="text-left">
              We do not sell your personal data. We only share information with trusted service providers who help us
operate our website, process payments, and deliver orders—always under strict confidentiality
agreements.
              </p>
            </div>
            
            {/* Section 4 */}
            <div className="space-y-2">
              <h3 className="text-xl font-normal pt-4 text-black underline">4. International Access
              </h3>
              <p className="text-left">
              As Jayash serves a global audience, your information may be processed in different countries.
Regardless of location, we apply the same level of care and protection to your data.
              </p>
            </div>
            
            {/* Section 5 */}
            <div className="space-y-2">
              <h3 className="text-xl font-normal pt-4 text-black underline">5.Data Security</h3>
              <p className="text-left">
              We use industry-standard measures to protect your information from unauthorized access, misuse, or
              disclosure. However, no system is entirely secure, and you share your information at your own risk.              </p>
            </div>
            
            {/* Section 6 */}
            <div className="space-y-2">
              <h3 className="text-xl font-normal pt-4 text-black underline">6. Your Rights</h3>
              <p className="text-left">
              You have the right to access, correct, or delete your personal data at any time. To make a request or
update your preferences, contact us at customercar@ja-yash.com. You may also unsubscribe from our
communications at any time.
              </p>
            </div>
            
            {/* Section 7 */}
            <div className="space-y-2">
              <h3 className="text-xl font-normal pt-4 text-black underline">7. Changes to this Policy</h3>
              <p className="text-left">
                We may update this policy periodically. Continued use of our services indicates your acceptance of any changes.
              </p>
            </div>
            
            {/* Additional paragraphs - centered */}
            <p className="text-left">
              You agree to use our website for lawful purposes only. Any misuse, including fraud, unauthorized access, or infringement of intellectual property, is strictly prohibited.
            </p>
            
            <p className="text-sm text-left">
              If you have any questions, feel free to contact us.
            </p>
          </div>

          <div className="text-center mt-12">
            <Link 
              href="/"
              className="inline-block px-8 py-4 bg-black text-white hover:bg-gray-900 transition-colors duration-300"
            >
              Back to Home
            </Link>
          </div>
        </div>
        <Footer />
      </main>
    </>
  )
}

export default ThankYouPage 