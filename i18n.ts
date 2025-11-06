import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';

// List of supported locales
export const locales = ['en', 'ar', 'es'] as const;
export type Locale = (typeof locales)[number];

// Default locale
export const defaultLocale: Locale = 'en';

// Currency configuration for each locale
export const currencyConfig = {
  en: { code: 'USD', symbol: '$', name: 'US Dollar' },
  ar: { code: 'EGP', symbol: 'E£', name: 'Egyptian Pound' },
  es: { code: 'EUR', symbol: '€', name: 'Euro' }
} as const;

export default getRequestConfig(async ({ locale }) => {
  // Validate that the incoming `locale` parameter is valid
  if (!locales.includes(locale as Locale)) notFound();

  return {
    messages: (await import(`./messages/${locale}.json`)).default
  };
});

