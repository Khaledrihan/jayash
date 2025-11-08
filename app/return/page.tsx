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
          {/* <h1 className=" font-normal pt-4 text-black underline px-10">
            Returns & Exchanges
          </h1> */}
          
          <div className="px-10 space-y-6 text-gray-600 text-left max-w-4xl">
            <div className="space-y-4">
              <h1 className="font-bold text-black text-2xl">Returns & Exchanges</h1>
              <h2 className="font-normal text-black underline text-lg">Returns & Exchanges</h2>
              <p className="leading-relaxed">
                Each Jayash piece is made to order and hand-tailored with care. For this reason, returns are not accepted, except in the rare case of a fault or damage upon arrival.
              </p>
            </div>

            <div className="space-y-4">
              <ul className="list-disc list-inside space-y-3 leading-relaxed">
                <li>If you believe your item is faulty, please complete the Return Form within 3 days of receiving your order.</li>
                <li>Our Customer Care team will review your request and contact you within 1 business day with a Return Authorization (RA) and next steps.</li>
                <li>Only items with an approved RA can be returned.</li>
                <li>To be eligible for return, the item must be in its original condition, with all tags and packaging intact.</li>
                <li>Once received and inspected, please allow up to 10 business days for processing.</li>
                <li>If the item does not meet these conditions, it will be sent back to you and the return denied.</li>
                <li>Shipping fees are non-refundable.</li>
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="font-normal pt-6 text-black underline text-lg">Size Exchanges</h2>
              <ul className="list-disc list-inside space-y-3 leading-relaxed">
                <li>Exchanges for sizing are accepted.</li>
                <li>Please contact <a href="mailto:Support@ja-yash.com" className="text-blue-600 hover:text-blue-800 underline">Support@ja-yash.com</a> within 7 days of delivery to request an exchange.</li>
                <li>The piece must be unworn, unused, and returned in its original packaging.</li>
                <li>Shipping costs for exchanges are the responsibility of the client.</li>
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="font-normal pt-6 text-black underline text-lg">Regional Returns</h2>
              <ul className="list-disc list-inside space-y-3 leading-relaxed">
                <li>Jayash will provide a prepaid return label for approved returns originating from Egypt.</li>
                <li>For all other regions, the client is responsible for arranging and covering the cost of return shipping once the Return Authorization has been issued.</li>
              </ul>
            </div>
            
            <div className="pt-6 border-t border-gray-200">
              <p className="leading-relaxed">
                For further information or assistance, please contact Customer Care at <a href="mailto:Support@ja-yash.com" className="text-blue-600 hover:text-blue-800 underline font-medium">Support@ja-yash.com</a>
              </p>
            </div>
          </div>

          <div className="text-center mt-12">
            <Link 
              href="/"
              className="inline-block w-full max-w-xs mx-auto bg-[#222] text-white py-4 px-8 text-xs uppercase tracking-[0.2em] hover:bg-black transition-colors"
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