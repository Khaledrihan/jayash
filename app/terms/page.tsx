'use client'

import React from 'react'
import Link from 'next/link'
import Nav from '../sections/Nav'
import Footer from '../sections/Footer'

const ThankYouPage = () => {

  
  return (
    <>
      <Nav />
      <main className="min-h-screen bg-white  pt-20 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h1 className="text-4xl md:text-5xl font-light mb-8 text-black transition-colors duration-300">TERMS OF SERVICE</h1>
          
          <div className="max-w-2xl mx-auto space-y-6 text-black  transition-colors duration-300">
            <p>
            Effective Date: October 2025 <br/>
<br />
Welcome to ja-yash.com. The Site is owned and operated by Jayash. By accessing or using this Site,
you agree to the following terms and conditions. Please read them carefully before using or making a
purchase. <br/>
<br/>
1. General Terms <br/>

By using our Site, you agree to these Terms of Use and all applicable laws. If you do not agree, please do
not use the site. We may update or modify these Terms at any time without prior notice. Continued use of
the Site after changes means you accept those revisions. <br/>

    <br />
2. Eligibility <br/>

You must be at least 16 years old to make a purchase on our site. By placing an order, you confirm that
all information provided is accurate and complete. <br/>
    <br />
3.  Products and Availability <br/>

All products on ja-yash.com are subject to availability. We reserve the right to modify, limit, or discontinue
items at any time without notice. Prices are displayed in the currency indicated on the Site and may
change without notice. <br/>
<br />
4. Orders and Payments <br/>
When you place an order, you agree to provide accurate billing, shipping, and payment details. Orders
are subject to confirmation and acceptance. Jayash reserves the right to cancel or refuse any order at our
discretion, including for suspected fraud or unauthorized activity. <br/>
<br />
5.  Shipping and Returns<br/>
We offer international shipping. Delivery times and costs vary by region and are displayed during
checkout.
For information on returns, please refer to our Return Policy available on the Site. <br/>

<br />
6. Intellectual Property<br/>
All content on this Site—including designs, images, logos, text, graphics, and photography—is the
property of Jayash and protected under international copyright and trademark laws. You may not
reproduce, distribute, or use any material from the Site without our prior written consent. <br/>
<br />

<br />
7. User Account<br/>
If you create an account on ja-yash.com, you are responsible for maintaining its confidentiality and for all
activity under your credentials. We reserve the right to suspend or terminate accounts that violate these
Terms or involve fraudulent behavior.<br/>

<br />
8. Limitation of Liability<br/>
While we strive to ensure accuracy and reliability, Jayash is not responsible for any indirect, incidental, or
consequential damages arising from the use or inability to use our Site or products.<br/>
<br />
9. Govering Law<br/>
These Terms are governed by and construed in accordance with the laws of Egypt, without regard to
conflict of law principles.<br/>
<br />
10.Contact<br/>
For any questions about these Terms, please contact our customer care team at:
support@ja-yash.com.<br/>
            </p>
            
         
       
            
            {/* Navigation buttons */}
           
            <p>
              You will pay on delivery. Please have the exact amount ready.
            </p>
            <p className="text-sm">
              If you have any questions, feel free to contact us.
            </p>
          </div>

          <Link 
            href="/"
            className="inline-block mt-12 px-8 py-4 bg-black text-white hover:bg-gray-900 transition-colors duration-300"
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