'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Nav from '../sections/Nav'
import Footer from '../sections/Footer'
import { motion } from 'framer-motion'

const ThankYouPage = () => {
  const [formData, setFormData] = useState({
    email: '',
    orderNumber: ''
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setErrorMessage('');

    try {
      const res = await fetch('/api/return', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Something went wrong');

      setStatus('success');
      setFormData({ email: '', orderNumber: '' });
    } catch (error) {
      setStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'Failed to submit');
    }
  };

  if (status === 'success') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <h2 className="text-2xl mb-4 font-light">Request Submitted</h2>
          <p className="text-neutral-600 mb-8">
            Thank you. You will receive an email confirming your request shortly with further instructions.
          </p>
          <button 
            onClick={() => setStatus('idle')}
            className="text-sm underline underline-offset-4 hover:text-neutral-500 transition-colors"
          >
            Submit another request
          </button>
        </motion.div>
      </div>
    );
  }

  
  return (
    <>
      <Nav />
      <main className="min-h-screen bg-white  pt-20 transition-colors duration-300">
        <div className="px-4 py-16 text-left">
          
          <div className="px-10 space-y-6 text-black transition-colors duration-300 text-center">
            <h2 className=" pt-4 mb-4 text-black font-bold text-center">Return Window Form</h2>
            
            <ul className="space-y-4 list-disc list-inside text-center">
              <li>
              To submit your return request, please complete the form on the following page. You will receive an email confirming your request, and a member of our Customer Care team will sent you a unique authorization number together with return instructions.
              </li>
             </ul>

            <section>
              <motion.div
                initial={{opacity: 0, y: 10}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.5}}
              >
                <div className="space-y-6 text-sm md:text-[15px] leading-relaxed text-neutral-600 font-light mb-20">
                 
                </div>

                <form onSubmit={handleSubmit} className="max-w-xl mx-auto space-y-12">
                  <div className="text-center text-neutral-900 text-base md:text-lg font-light mb-12">
                    Please enter your email and order number:
                  </div>

                  <div className="space-y-8">
                    <div className="relative">
                      <input
                        type="email"
                        id="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="peer w-full py-3 bg-transparent border-b border-neutral-200 text-neutral-900 placeholder-transparent focus:outline-none focus:border-neutral-900 transition-colors rounded-none"
                        placeholder="Email"
                      />
                      <label 
                        htmlFor="email"
                        className="absolute left-0 -top-3.5 text-neutral-500 text-xs transition-all peer-placeholder-shown:text-base peer-placeholder-shown:text-neutral-400 peer-placeholder-shown:top-3 peer-focus:-top-3.5 peer-focus:text-neutral-500 peer-focus:text-xs"
                      >
                        Email:
                      </label>
                    </div>

                    <div className="relative">
                      <input
                        type="text"
                        id="orderNumber"
                        required
                        value={formData.orderNumber}
                        onChange={(e) => setFormData({ ...formData, orderNumber: e.target.value })}
                        className="peer w-full py-3 bg-transparent border-b border-neutral-200 text-neutral-900 placeholder-transparent focus:outline-none focus:border-neutral-900 transition-colors rounded-none"
                        placeholder="Order Number"
                      />
                      <label 
                        htmlFor="orderNumber"
                        className="absolute left-0 -top-3.5 text-neutral-500 text-xs transition-all peer-placeholder-shown:text-base peer-placeholder-shown:text-neutral-400 peer-placeholder-shown:top-3 peer-focus:-top-3.5 peer-focus:text-neutral-500 peer-focus:text-xs"
                      >
                        Order Number:
                      </label>
                    </div>
                  </div>

                  {status === 'error' && (
                    <p className="text-red-600 text-center text-sm">{errorMessage}</p>
                  )}

                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="w-full bg-[#222] text-white py-4 px-8 text-xs uppercase tracking-[0.2em] hover:bg-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {status === 'loading' ? 'Submitting...' : 'Submit'}
                  </button>
                </form>

              </motion.div>

            </section>
           
          </div>
        <div className="text-center mt-12">
          <Link 
            href="/"
            className="inline-block mt-12 w-full max-w-xs mx-auto bg-[#222] text-white py-4 px-8 text-xs uppercase tracking-[0.2em] hover:bg-black transition-colors"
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