'use client'

import Image from "next/image"
import MainPictureImage from "@/public/images/MainPicture-image.jpg"
import Link from "next/link"

export default function anotherSection() {
  return (
    <section className="relative w-full pt-16 sm:pt-20 lg:pt-0">
      {/* Container with balanced gutters for laptop */}
      <div className="max-w-[1400px] lg:mt-30 mx-auto px-8 lg:px-12 xl:px-16">
        <div className="relative h-[60vh] sm:h-[65vh] lg:h-[100vh]">
          {/* another Image - Balanced with side spaces */}
          <Image
            src={MainPictureImage}
            alt="another Image"
            fill
            className="object-contain"
          />
          
          {/* iPhone Text - Inside image container */}
          <div className="block sm:hidden absolute bottom-4 left-4 z-10">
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
              Autumn / Winter 2025 — Made to Order. Limited to Fifty.
              </h1>
            </Link>
          </div>
          
          {/* Tablet Text + iPhone SE - Inside image container */}
          <div className="hidden sm:block lg:hidden absolute bottom-4 left-4 z-10">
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
              <h1 className="text-black !cursor-pointer text-sm font-extralight tracking-wide group-hover:opacity-70 group-active:opacity-50 transition-all duration-200 leading-relaxed hover:text-underline active:scale-95 select-none pointer-events-none">
              Autumn / Winter 2025 — Made to Order. Limited to Fifty.
              </h1>
            </Link>
          </div>
          
          {/* Desktop Text - Inside image container */}
          <div className="hidden lg:block absolute -bottom-10 left-22 z-10">
            <Link
              href="/shop"
              className="inline-block group touch-manipulation min-h-[44px] py-3 px-2 -m-2 rounded"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              <h1 className="text-black !cursor-pointer  font-light tracking-wide group-hover:opacity-70 group-active:opacity-50 transition-all duration-200 leading-relaxed hover:text-underline active:scale-95 select-none pointer-events-none">
              Autumn / Winter 2025 — Made to Order. Limited to Fifty.
              </h1>
            </Link>
          </div>
        </div>
        
      </div>
    </section>
  )
}
