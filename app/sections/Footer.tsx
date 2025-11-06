'use client'

import { useState, useRef } from 'react'
import { ChevronRight, Instagram } from 'lucide-react'
import { useTranslation, type Locale, currencyConfig } from '../../lib/TranslationContext'


export default function Footer() {
  const [email, setEmail] = useState('')
  const [agreedToPrivacy, setAgreedToPrivacy] = useState(false)
  // Loading state for form submission
  const [isSubmitting, setIsSubmitting] = useState(false)
  // Success/error messages
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('')
  const { t, locale, setLocale, currency } = useTranslation()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    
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
    <footer id="footer" className="bg-white border-t border-gray-100 mt-20">
      {/* Footer Links */}
      <div className="max-w-6xl mx-auto px-6 py-16 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Column 1 */}
          <div>
            <ul className="space-y-4 text-sm text-gray-600">
              <li>
                <a href="/about" className="hover:text-black transition-colors">
                  {t('footer.about')}
                </a>
              </li>
              
              <li>
                <a href="mailto:info@jayash.com" className="hover:text-black transition-colors">
                  {t('footer.contactUs')}
                </a>
              </li>
              <li>
                <a href="https://instagram.com/ja.ya.sh" target="_blank" rel="noopener noreferrer" className="hover:text-black transition-colors flex items-center">
                  <Instagram className="w-4 h-4 mr-2" strokeWidth={1} />
                 {t('footer.social')}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 2 */}
          <div>
            <ul className="space-y-4 text-sm text-gray-600">
              <li>
                <a href="/shipping" className="hover:text-black transition-colors">
                  {t('footer.shipping')}
                </a>
              </li>
              <li>
                <a href="/refund" className="hover:text-black transition-colors">
                  {t('footer.returnPolicy')}
                </a>
              </li>
              <li>
                <a href="/return" className="hover:text-black transition-colors">
                  {t('footer.startReturn')}
                </a>
              </li>
             
            </ul>
          </div>

          {/* Column 3 */}
          <div>
            <ul className="space-y-4 text-sm text-gray-600">
              <li>
                <a href="/privacy" className="hover:text-black transition-colors">
                  {t('footer.legalPrivacy')}
                </a>
              </li>
              <li>
                <a href="/terms" className="hover:text-black transition-colors">
                 {t('footer.terms')}
                </a>
              </li>
              <li>
                <a href="/faq" className="hover:text-black transition-colors">
                  {t('footer.faq')}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4 - Newsletter */}
          <div>
            <h3 className="text-sm font-medium text-black mb-4">{t('footer.newsletter')}</h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('footer.emailPlaceholder')}
                  className="flex-1 px-0 py-2 text-xs border-0 border-b border-gray-300 focus:border-black focus:outline-none bg-transparent placeholder-gray-500"
                  required
                  suppressHydrationWarning
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="ml-2 p-2 hover:opacity-70 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="Subscribe"
                  suppressHydrationWarning
                >
                  {isSubmitting ? (
                    <div className="w-3 h-3 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <ChevronRight className="w-3 h-3 text-black" strokeWidth={1} />
                  )}
                </button>
              </div>

              <div className="flex items-start text-xs text-gray-600">
                <input
                  type="checkbox"
                  id="privacy"
                  checked={agreedToPrivacy}
                  onChange={(e) => setAgreedToPrivacy(e.target.checked)}
                  className="mt-1 mr-2 w-3 h-3"
                  required
                />
                <label htmlFor="privacy" className="text-left leading-relaxed">
                  {t('footer.privacyAgree').split('Privacy Policy')[0]}
                  <a href="/privacy" className="underline hover:no-underline">
                    Privacy Policy
                  </a>
                </label>
              </div>

              {/* Message display for success/error feedback */}
              {message && (
                <div className={`text-xs ${
                  messageType === 'success' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {message}
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Language & Country Selector */}
        <div className="pt-12 mt-12 border-t border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-md">
            {/* Language Selector */}
            <div>
              <label htmlFor="language" className="block text-xs font-medium text-gray-700 mb-2">
                {t('footer.chooseLanguage')}
              </label>
              <select
                id="language"
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-black focus:border-black bg-white"
              >
                <option value="en">English</option>
                <option value="ar">العربية (Arabic)</option>
                <option value="es">Español (Spanish)</option>
              </select>
            </div>

            {/* Country Selector (reflects currency) */}
            <div>
              <label htmlFor="country" className="block text-xs font-medium text-gray-700 mb-2">
                {t('footer.selectCountry')}
              </label>
              <select
                id="country"
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-black focus:border-black bg-white"
              >
                <option value="en">United States ({currencyConfig.en.code})</option>
                <option value="ar">Egypt ({currencyConfig.ar.code})</option>
                <option value="es">Spain ({currencyConfig.es.code})</option>
              </select>
            </div>
          </div>
          
          {/* Current Currency Display */}
          <div className="mt-4 text-xs text-gray-600">
            {locale === 'en' && 'Currency: US Dollar ($)'}
            {locale === 'ar' && 'العملة: الجنيه المصري (E£)'}
            {locale === 'es' && 'Moneda: Euro (€)'}
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="flex flex-col md:flex-row justify-between items-center pt-8 mt-8">
          <div className="text-xs text-gray-500">
            {t('footer.copyright')}
          </div>
        </div>
      </div>
    </footer>
  )
}
