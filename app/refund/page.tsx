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
          <h1 className="text-4xl md:text-5xl font-light mb-8 text-black transition-colors duration-300">RETURNS - REFUND POLICY</h1>
          
          <div className="max-w-2xl mx-auto space-y-6 text-black  transition-colors duration-300">
            <p>
            Return Window - <br />

            Fill out the Return Form. This will enable you to initiate your return request which will be
reviewed by our Customer Care team. Within 1 business day of submitting a request you
will receive your Return Authorization by email, which is required for us to process your
return. <br />

         <br />
            Once you have received your Return Authorization please make sure the item(s) you
wish to return is in its original condition, tags and packaging included, otherwise we will
be unable to approve your return and issue a refund. <br/>


<br />
Our Customer Care team will provide additional instructions in the Return Authorization
email to help you complete your return. <br/>
<br />
Once your return shipment reaches our warehouse, please allow up to 10 business days for
your return to be processed. If your return does not meet the conditions detailed above, the
item(s) will be sent back to you and your return request will be denied. Once your return has
been approved and processed you will be issued a refund to the original form of payment and a
Refund Confirmation email will be sent to you. Please note that shipping fees are
non-refundable. <br/>

 <br /> JAYASH takes full responsibility for the return label and associated shipping costs for orders
returning from the following regions: Egypt. <br/>

<br/>
Please note that for regions not included in the above list, it is the customer’s full responsibility
to arrange the return of their unwanted item(s), upon receiving their RA and return instructions
from JAYAH Customer Care.

<br />If you have any questions or concerns regarding our returns process please contact Customer
Care.

            </p>
            
         
       
            
            {/* Navigation buttons */}
           
            <p>
            For further information on the conditions for exercising your right to return, please see the Legal
            Area.
            </p>
           
          </div>

          <Link 
            href="/"
            className="inline-block mt-12 px-8 py-4 bg-black text-white  hover:bg-gray-900  transition-colors duration-300"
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