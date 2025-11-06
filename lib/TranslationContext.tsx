"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Import translations
import enMessages from '../messages/en.json';
import arMessages from '../messages/ar.json';
import esMessages from '../messages/es.json';

export type Locale = 'en' | 'ar' | 'es';

// Currency configuration
export const currencyConfig = {
  en: { code: 'USD', symbol: '$', name: 'US Dollar', rate: 1 },
  ar: { code: 'EGP', symbol: 'E£', name: 'Egyptian Pound', rate: 30.9 },
  es: { code: 'EUR', symbol: '€', name: 'Euro', rate: 0.93 }
} as const;

type Messages = typeof enMessages;

interface TranslationContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
  messages: Messages;
  currency: typeof currencyConfig[Locale];
  convertPrice: (price: number) => string;
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

const messages: Record<Locale, Messages> = {
  en: enMessages,
  ar: arMessages,
  es: esMessages
};

export function TranslationProvider({ children }: { children: ReactNode }) {
  // Initialize locale from localStorage or default to 'en'
  const [locale, setLocaleState] = useState<Locale>('en');
  const [mounted, setMounted] = useState(false);

  // Load locale from localStorage on mount
  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined') {
      const savedLocale = localStorage.getItem('locale') as Locale;
      if (savedLocale && ['en', 'ar', 'es'].includes(savedLocale)) {
        setLocaleState(savedLocale);
        // Set document direction for Arabic
        document.documentElement.dir = savedLocale === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = savedLocale;
      }
    }
  }, []);

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
    if (typeof window !== 'undefined') {
      localStorage.setItem('locale', newLocale);
      // Set document direction for Arabic
      document.documentElement.dir = newLocale === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = newLocale;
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

  // Get currency for current locale
  const currency = currencyConfig[locale];

  // Convert price based on currency rate
  const convertPrice = (price: number): string => {
    const converted = price * currency.rate;
    return `${currency.symbol}${converted.toFixed(2)}`;
  };

  // Always provide the context, even during SSR
  return (
    <TranslationContext.Provider value={{ locale, setLocale, t, messages: messages[locale], currency, convertPrice }}>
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

