import Image from "next/image";
import Footer from "./sections/Footer";
import Header from "./sections/Header";
import Nav from "./sections/Nav";
import { Metadata } from "next";
import Explore from "./sections/Explore";



export const metadata: Metadata = {
  title: "JAYASH - Premium Fashion & Womenswear Store in Egypt",
  description: "Where fashion meets affordability. Shop the latest Fall 2025 Womenswear Collection with fast delivery across Egypt. Quality fashion, affordable prices.",
  openGraph: {
    title: "JAYASH - Premium Fashion & Womenswear Store in Egypt",
    description: "Where fashion meets affordability. Shop the latest Fall 2025 Womenswear Collection with fast delivery across Egypt. Quality fashion, affordable prices.",
    images: ['/og-image.jpg'],
  },
};

export default function Home() {
  // Structured data for Google
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "JAYASH",
    "url": "https://ja-yash.com",
    "logo": "https://ja-yash.com/logo.png",
    "description": "Where fashion meets affordability. Shop the latest Fall 2025 Womenswear Collection with fast delivery across Egypt. Quality fashion, affordable prices.",
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "Egypt"
    },
    "sameAs": [
      "https://ja-yash.com"
    ],
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://ja-yash.com/shop?search={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  };

  return (
   <>
   <script
     type="application/ld+json"
     dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
   />
   <Nav />
   <Header />
   <Explore />
   <Footer />
   
   </>
  );
}
