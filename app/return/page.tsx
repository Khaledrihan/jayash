'use client'

import React from 'react'
import Link from 'next/link'
import Nav from '../sections/Nav'
import Footer from '../sections/Footer'

const ReturnPage = () => {
  return (
    <>
      <Nav />
      <main className="min-h-screen bg-white pt-20 transition-colors duration-300">
        <div className="px-4 py-16 text-left">
          <h1 className="text-4xl md:text-5xl font-light mb-10 text-black text-center">
            Returns & Exchanges
          </h1>
          
          <div className="px-10 space-y-4 text-gray-600 text-left">
            <h2 className="text-xl font-normal text-black underline">Returns & Exchanges</h2>
            <p>
              Each Jayash piece is made to order and hand-tailored with care. For this reason, returns are not accepted, except in the rare case of a fault or damage upon arrival.
            </p>
            <ul className="list-disc list-inside space-y-2">
              <li>If you believe your item is faulty, please complete the Return Form within 3 days of receiving your order.</li>
              <li>Our Customer Care team will review your request and contact you within 1 business day with a Return Authorization (RA) and next steps.</li>
              <li>Only items with an approved RA can be returned.</li>
              <li>To be eligible for return, the item must be in its original condition, with all tags and packaging intact.</li>
              <li>Once received and inspected, please allow up to 10 business days for processing.</li>
              <li>If the item does not meet these conditions, it will be sent back to you and the return denied.</li>
              <li>Shipping fees are non-refundable.</li>
            </ul>

            <h2 className="text-xl font-normal pt-4 text-black underline">Size Exchanges</h2>
            <ul className="list-disc list-inside space-y-2">
              <li>Exchanges for sizing are accepted.</li>
              <li>Please contact <a href="mailto:Support@ja-yash.com" className="text-blue-600 hover:text-blue-800 underline">Support@ja-yash.com</a> within 7 days of delivery to request an exchange.</li>
              <li>The piece must be unworn, unused, and returned in its original packaging.</li>
              <li>Shipping costs for exchanges are the responsibility of the client.</li>
            </ul>

            <h2 className="text-xl font-normal pt-4 text-black underline">Regional Returns</h2>
            <ul className="list-disc list-inside space-y-2">
              <li>Jayash will provide a prepaid return label for approved returns originating from Egypt.</li>
              <li>For all other regions, the client is responsible for arranging and covering the cost of return shipping once the Return Authorization has been issued.</li>
            </ul>
            
            <p className="pt-4">
              For further information or assistance, please contact Customer Care at <a href="mailto:Support@ja-yash.com" className="text-blue-600 hover:text-blue-800 underline">Support@ja-yash.com</a>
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

export default ReturnPage