'use client'

import Image from "next/image"
import headerImage from "@/public/images/header-image.jpg"
import Link from "next/link"

export default function HeaderSection() {
  return (
    <section className="relative w-full pt-20">
      {/* Container with balanced gutters for laptop */}
      <div className="max-w-[1400px] lg:mt-30 mx-auto px-8 lg:px-12 xl:px-16">
        <div className="relative h-[80vh] sm:h-[75vh] lg:h-[100vh]">
          {/* Header Image - Balanced with side spaces */}
          <Image
            src={headerImage}
            alt="Header Image"
            fill
            className="object-contain"
          />
        </div>
        
        {/* Text positioned right below image with same left alignment */}
        <div className="ml-4 sm:ml-6 lg:ml-22 -mt-20 sm:-mt-16 lg:mt-2 relative z-10">
          <Link
            href="/shop"
            className="inline-block group touch-manipulation min-h-[44px] py-3 px-2 -m-2 rounded"
            style={{ WebkitTapHighlightColor: 'transparent' }}
            onClick={(e) => {
              // Force navigation on mobile
              if (window.innerWidth < 1024) {
                e.preventDefault();
                window.location.href = '/shop';
              }
            }}
          >
            <h1 className="text-black !cursor-pointer text-xs sm:text-sm lg:text-xs font-extralight tracking-wide group-hover:opacity-70 group-active:opacity-50 transition-all duration-200 leading-relaxed hover:text-underline active:scale-95 select-none pointer-events-none">
              Shop the Fall 2025 Womenswear Collection
            </h1>
          </Link>
        </div>
      </div>
    </section>
  )
}
