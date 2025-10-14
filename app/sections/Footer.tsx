'use client'

import { useState, useRef } from 'react'
import { ChevronRight, Instagram } from 'lucide-react'


export default function Footer() {
  const inputRef =useRef <HTMLInputElement>(null);
  const [email, setEmail] = useState('')
  const [agreedToPrivacy, setAgreedToPrivacy] = useState(false)
  // Loading state for form submission
  const [isSubmitting, setIsSubmitting] = useState(false)
  // Success/error messages
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if(inputRef.current){
      inputRef.current.focus();
    }
    // Check if email and privacy agreement are provided
    if (!email || !agreedToPrivacy) {
      setMessage('Please fill in your email and agree to the privacy policy')
      setMessageType('error')
      return
    }


    // Set loading state
    setIsSubmitting(true)
    setMessage('')
    setMessageType('')

    try {
      // Make API call to subscribe to newsletter
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })

      const result = await response.json()

      if (result.success) {
        // Success - clear form and show success message
        setEmail('')
        setAgreedToPrivacy(false)
        setMessage('Successfully subscribed to newsletter!')
        setMessageType('success')
        console.log('✅ Newsletter subscription successful:', result)
      } else {
        // Error from API
        setMessage(result.error || 'Failed to subscribe to newsletter')
        setMessageType('error')
        console.error('❌ Newsletter subscription failed:', result.error)
      }
    } catch (error) {
      // Network or other error
      console.error('❌ Newsletter subscription error:', error)
      setMessage('Something went wrong. Please try again.')
      setMessageType('error')
    } finally {
      // Reset loading state
      setIsSubmitting(false)
    }
  }

  return (
    <footer id="footer" className="bg-white border-t border-gray-100">
      {/* Newsletter Section */}
      <div className="max-w-6xl mx-auto px-6 py-16 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-normal text-black mb-8 tracking-wide">
            Subscribe to our Newsletter
          </h2>

          <form onSubmit={handleSubmit} className="max-w-md mx-auto">
            <div className="flex">
              <input
                type="email"
                value={email}
                ref={inputRef}
                autoFocus
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="flex-1 px-0 py-3 text-sm border-0 border-b border-gray-300 focus:border-black focus:outline-none bg-transparent placeholder-gray-500"
                required
                suppressHydrationWarning
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="ml-4 p-3 hover:opacity-70 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Subscribe"
                suppressHydrationWarning
              >
                {isSubmitting ? (
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-black" strokeWidth={1} />
                )}
              </button>
            </div>

            <div className="flex items-start mt-6 text-xs text-gray-600">
              <input
                type="checkbox"
                id="privacy"
                checked={agreedToPrivacy}
                onChange={(e) => setAgreedToPrivacy(e.target.checked)}
                className="mt-1 mr-2 w-3 h-3"
                required
              />
              <label htmlFor="privacy" className="text-left leading-relaxed">
                I have read and understood the{' '}
                <a href="/privacy" className="underline hover:no-underline">
                  Privacy Policy
                </a>
              </label>
            </div>

            {/* Message display for success/error feedback */}
            {message && (
              <div className={`mt-4 text-center text-sm ${
                messageType === 'success' ? 'text-green-600' : 'text-red-600'
              }`}>
                {message}
              </div>
            )}
          </form>
        </div>

        {/* Footer Links */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pt-12 border-t border-gray-100">
          {/* Column 1 */}
          <div>
            <ul className="space-y-4 text-sm text-gray-600">
              <li>
                <a href="/about" className="hover:text-black transition-colors">
                  About the Brand
                </a>
              </li>
              
              <li>
                <a href="mailto:info@jayash.com" className="hover:text-black transition-colors">
                  Contact Us
                </a>
              </li>
              <li>
                <a href="https://instagram.com/jayash.official" target="_blank" rel="noopener noreferrer" className="hover:text-black transition-colors flex items-center">
                  <Instagram className="w-4 h-4 mr-2" strokeWidth={1} />
                  Instagram
                </a>
              </li>
            </ul>
          </div>

          {/* Column 2 */}
          <div>
            <ul className="space-y-4 text-sm text-gray-600">
              <li>
                <a href="/shipping" className="hover:text-black transition-colors">
                  Shipping
                </a>
              </li>
              <li>
                <a href="/refund" className="hover:text-black transition-colors">
                  Return Policy
                </a>
              </li>
              <li>
                <a href="/return" className="hover:text-black transition-colors">
                  Start a Return
                </a>
              </li>
             
            </ul>
          </div>

          {/* Column 3 */}
          <div>
            <ul className="space-y-4 text-sm text-gray-600">
              <li>
                <a href="/privacy" className="hover:text-black transition-colors">
                  Legal & Privacy
                </a>
              </li>
              <li>
                <a href="/terms" className="hover:text-black transition-colors">
                 Terms
                </a>
              </li>
              <li>
                <a href="/faq" className="hover:text-black transition-colors">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4 - Multi-Currency/Country Selection */}
          <div>
            <div className="space-y-4">
              <div>
                <label className="text-xs text-gray-500 uppercase tracking-wider block mb-2">
                  Multi-Currency Support:
                </label>
                <div className="text-sm text-gray-400 py-2 border-b border-gray-300">
                  Coming Soon
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  USD & EGP currency options will be available soon
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="flex flex-col md:flex-row justify-between items-center pt-12 mt-12 border-t border-gray-100">
          {/* <div className="flex items-center space-x-8 mb-4 md:mb-0">
            <Image
              src={logoImage}
              alt="JAYASH"
              className="h-60"
              width={100}
              height={100}
            />
          </div> */}

          <div className="text-xs text-gray-500">
            JAYASH © 2025 All Right Reserved 
          </div>
          {/* <div className="text-xs text-gray-500">
            Site Credit: <a href="https:///" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 underline transition-colors duration-300">Ahmed Ibrahim</a>
          </div> */}
        </div>
      </div>
    </footer>
  )
}
