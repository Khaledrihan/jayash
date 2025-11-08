'use client'

import React from 'react'
import Link from 'next/link'
import Nav from '../sections/Nav'
import Footer from '../sections/Footer'

const ShippingPage = () => {
  return (
    <>
      <Nav />
      <main className="min-h-screen bg-white pt-20 transition-colors duration-300 text-left">
        <div className=" px-4 py-16 text-left">
          <h1 className="text-4xl md:text-5xl font-light mb-8 text-black px-10">
            Shipping & Delivery
          </h1>
          
          <div className="px-10 space-y-4 text-gray-600 text-left">
            <p>
              All Jayash pieces are made to order. Each garment is individually hand-tailored and prepared
              with care before dispatch.
            </p>
            <p>
              Please allow 10–14 business days for production and processing before shipment.
            </p>
            <p>
              Once your order is ready, you will receive a confirmation email with tracking details.
            </p>

            <h2 className="text-xl font-normal pt-4 text-black underline">Domestic Orders (Egypt)</h2>
            <p>
              Orders within Egypt are shipped via trusted local couriers.
              Estimated delivery time: 1–3 business days after dispatch.
            </p>

            <h2 className="text-xl font-normal pt-4 text-black underline">International Orders</h2>
            <p>
              International shipping is available worldwide.
              Estimated delivery time: 5–10 business days, depending on destination and customs
              procedures.
            </p>
            <p>
              Please note that international customers are responsible for any duties, taxes, or import fees
              that may apply upon arrival in their country.
            </p>

            <h2 className="text-xl font-normal pt-4 text-black underline">Packaging</h2>
            <p>
              Each piece is wrapped in signature Jayash packaging, designed for both protection and
              presentation.
            </p>

            <h2 className="text-xl font-normal pt-4 text-black underline">Made to Order</h2>
            <p>
              Because every garment is created specifically for you, returns are not accepted unless the item
              is faulty or damaged upon arrival.
            </p>
            
            <p className="pt-4">
              For any inquiries, please contact <a href="mailto:Info@ja-yash.com" className="text-blue-600 hover:text-blue-800 underline">Info@ja-yash.com</a>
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

export default ShippingPage 