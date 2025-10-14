"use client";
import { FC, useState } from "react";
import { AnimatePresence, motion  } from "motion/react";
import { twMerge } from "tailwind-merge";
import Footer from "../sections/Footer";
import Nav from "../sections/Nav";


const faqs = [
  {
    question: "What is JAYASH?",
    answer:
      " Jayash is a luxury fashion house redefining contemporary modestwear through a bold,avant-garde lens. Founded by Jana Yamani Shehstawi, the brand stands at the intersection of art and design—where form, texture, and restraint meet to create timeless expression.",
  },
  {
    question: "Where do you ship?",
    answer:
      "We currently ship  within the Arab Republic of Egypt and abroad. Deliveries are handled via our trusted courier service, and orders typically arrive within 3-7 business days from confirmation. We're working on expanding our shipping coverage to serve more regions in the future.", 
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "We accept Cash on Delivery (COD) and InstaPay and Credit Card payments. For COD, you'll pay when your order arrives at your doorstep. For InstaPay, you can make secure digital payments through our integrated payment system. For Credit Card, you can make secure digital payments through our integrated payment system. Additional payment methods will be available soon."
  },
  {
    question: "What is your return policy?",
    answer:
      "We want you to love your JAYASH purchase! If you're not completely satisfied, please contact us within 7 days of receiving your order. We'll work with you to resolve any issues. For items damaged during shipping, we'll replace them at no extra cost."
  },
  {
    question: "How can I track my order?",
    answer:
      "Once your order is confirmed, you'll receive tracking information. For updates or questions about your order status, you can contact us via Phone/WhatsApp: 01024491885 or Email: JAYASH@gmail.com. Our customer service team is here to help!"
  },
  {
    question: "Do you offer size guides?",
    answer:
      "Yes! Each product page includes detailed size information to help you find the perfect fit. If you're unsure about sizing or need additional assistance, please don't hesitate to contact our customer service team before placing your order."
  },
];

const FAQs: FC = () => {
  const [selectedIndex, setSelectedIndex]= useState<number|null>(null);
  return (
    <>
    <Nav />
    <section className="min-h-screen bg-white pt-26 pb-16" id="faqs"> 
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
<div className="text-center mb-16">
  <h1 className="text-4xl md:text-6xl lg:text-7xl font-light text-black mb-4">Frequently Asked Questions</h1>
  <div className="w-24 h-1 bg-black mx-auto mb-8"></div>
  <p className="text-lg text-gray-600 max-w-2xl mx-auto">Find answers to common questions about JAYASH, our products, shipping, and policies.</p>
</div>

<div className="space-y-4">
  {faqs.map(({question, answer},faqIndex ) => (
    <div key={question} className="bg-white rounded-lg border border-black/20 overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-gray-300" onClick={() => {
      if(faqIndex === selectedIndex){
        setSelectedIndex(null);
      } else{
        setSelectedIndex(faqIndex)}}
      }
      >
<div className={twMerge("absolute h-0 w-full bottom-0 left-0 bg-black -z-10 transition-all duration-500", faqIndex === selectedIndex && 'h-full')}></div>
<div className={twMerge("flex items-center justify-between gap-4 p-6 cursor-pointer transition-all duration-300 relative z-10", faqIndex === selectedIndex && 'text-black')}>
<div className="text-lg md:text-xl lg:text-2xl font-medium">{question}</div>
<div className={twMerge("inline-flex items-center justify-center w-8 h-8 rounded-full shrink-0 transition-all duration-300 border-2", faqIndex === selectedIndex ? 'bg-white text-black border-white rotate-45' : 'bg-transparent text-black border-gray-400 hover:border-black')}>
<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" className="w-4 h-4">
  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
</svg>
</div>
  </div>
  <AnimatePresence>
  {faqIndex === selectedIndex && (
 <motion.div
 className="overflow-hidden px-6 pb-6 relative z-10"
 initial={{
  height:0,
  opacity: 0
 }}
 animate={{
  height: 'auto',
  opacity: 1
 }}
 exit={{height:0, opacity: 0}}
transition={{duration:0.5, ease:'easeOut'}} 
 >
  <div className="border-t border-black/20 pt-4">
    <p className="text-base md:text-lg leading-relaxed text-black">{answer}</p>
  </div>
  </motion.div>
  )}
  </AnimatePresence>
  </div>
  ))}
</div>
</div>
  </section>
  <Footer />
  </>
  );
};

export default FAQs;
