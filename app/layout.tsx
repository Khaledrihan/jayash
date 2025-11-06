import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "../Contexts/CartContext";
import SessionWrapper from "../components/providers/session-provider";
import { TranslationProvider } from "../lib/TranslationContext";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "JAYASH - Premium Fashion & Womenswear Store in Egypt",
    template: "%s | JAYASH"
  },
  description: "Where fashion meets affordability. Shop the latest Fall 2025 Womenswear Collection with fast delivery across Egypt. Quality fashion, affordable prices.",
  keywords: ["fashion", "Egypt", "clothing", "womenswear", "lifestyle", "premium", "JAYASH", "online shopping", "Egyptian fashion"],
  authors: [{ name: "JAYASH Team" }],
  creator: "JAYASH",
  publisher: "JAYASH",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://ja-yash.com'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: "JAYASH - Premium Fashion & Womenswear Store in Egypt",
    description: "Where fashion meets affordability. Shop the latest Fall 2025 Womenswear Collection with fast delivery across Egypt. Quality fashion, affordable prices.",
    url: 'https://ja-yash.com',
    siteName: 'JAYASH',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'JAYASH - Premium Fashion Store',
      }
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: "JAYASH - Premium Fashion & Womenswear Store in Egypt",
    description: "Where fashion meets affordability. Shop the latest Fall 2025 Womenswear Collection with fast delivery across Egypt. Quality fashion, affordable prices.",
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  verification: {
    google: 'your-google-site-verification-code', // Replace with actual code from Google Search Console
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          href="/fonts/centurygothic.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/centurygothic_bold.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="anonymous"
        />
      </head>
      <body
        className={`${geistMono.variable} antialiased`}
        style={{ fontFamily: 'Century Gothic, Arial, Helvetica, sans-serif' }}
      >
        <SessionWrapper>
          <TranslationProvider>
            <CartProvider>
              {children}
            </CartProvider>
          </TranslationProvider>
        </SessionWrapper>
      </body>
    </html>
  );
}
