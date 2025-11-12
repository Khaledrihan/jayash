"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Import translations
import enMessages from '../messages/en.json';
import arMessages from '../messages/ar.json';
import esMessages from '../messages/es.json';

export type Locale = 'en' | 'ar' | 'es';
export type CurrencyCode = 'EGP' | 'USD' | 'EUR';

// Currency configuration - BASE IS EGP (Egyptian Pound)
// Admin sets all prices in EGP, we convert to other currencies
export const currencyConfig = {
  EGP: { 
    code: 'EGP', 
    symbol: 'E£', 
    name: 'Egyptian Pound', 
    rate: 1, // Base currency
    country: 'Egypt'
  },
  USD: { 
    code: 'USD', 
    symbol: '$', 
    name: 'US Dollar', 
    rate: 1 / 47.25, // 1 USD = 47.25 EGP, so to convert EGP to USD we divide by 47.25
    country: 'United States'
  },
  EUR: { 
    code: 'EUR', 
    symbol: '€', 
    name: 'Euro', 
    rate: 1 / 54.56, // 1 EUR = 54.56 EGP, so to convert EGP to EUR we divide by 54.56
    country: 'Spain'
  }
} as const;

type Messages = typeof enMessages;

interface TranslationContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  currencyCode: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  t: (key: string) => string;
  messages: Messages;
  currency: typeof currencyConfig[CurrencyCode];
  convertPrice: (price: number) => string;
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

const messages: Record<Locale, Messages> = {
  en: enMessages,
  ar: arMessages,
  es: esMessages
};

export function TranslationProvider({ children }: { children: ReactNode }) {
  // Initialize locale and currency from localStorage
  // Default currency is EUR (Euro) until user selects Egypt or USD
  const [locale, setLocaleState] = useState<Locale>('en');
  const [currencyCode, setCurrencyState] = useState<CurrencyCode>('EUR');
  const [mounted, setMounted] = useState(false);

  // Load locale and currency from localStorage on mount
  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined') {
      // Load language
      const savedLocale = localStorage.getItem('locale') as Locale;
      if (savedLocale && ['en', 'ar', 'es'].includes(savedLocale)) {
        setLocaleState(savedLocale);
        // Set document direction for Arabic
        document.documentElement.dir = savedLocale === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = savedLocale;
      }
      
      // Load currency (separate from language)
      const savedCurrency = localStorage.getItem('currency') as CurrencyCode;
      if (savedCurrency && ['EGP', 'USD', 'EUR'].includes(savedCurrency)) {
        setCurrencyState(savedCurrency);
      }
    }
  }, []);

  // Set language only
  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
    if (typeof window !== 'undefined') {
      localStorage.setItem('locale', newLocale);
      // Set document direction for Arabic
      document.documentElement.dir = newLocale === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = newLocale;
    }
  };

  // Set currency only (independent from language)
  const setCurrency = (newCurrency: CurrencyCode) => {
    setCurrencyState(newCurrency);
    if (typeof window !== 'undefined') {
      localStorage.setItem('currency', newCurrency);
    }
  };

  // Translation function - supports nested keys like "nav.about"
  const t = (key: string): string => {
    const keys = key.split('.');
    let value: any = messages[locale];
    
    for (const k of keys) {
      value = value?.[k];
    }
    
    return value || key;
  };

  // Get currency configuration
  const currency = currencyConfig[currencyCode];

  // Convert price from EGP (base) to selected currency
  const convertPrice = (priceInEGP: number): string => {
    const converted = priceInEGP * currency.rate;
    return `${currency.symbol}${converted.toFixed(2)}`;
  };

  // Always provide the context, even during SSR
  return (
    <TranslationContext.Provider value={{ 
      locale, 
      setLocale, 
      currencyCode, 
      setCurrency, 
      t, 
      messages: messages[locale], 
      currency, 
      convertPrice 
    }}>
      {children}
    </TranslationContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(TranslationContext);
  if (context === undefined) {
    throw new Error('useTranslation must be used within a TranslationProvider');
  }
  return context;
}

