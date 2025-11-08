// Loading skeleton for product detail page
export default function Loading() {
  return (
    <div className="min-h-screen bg-white">
      <div className="pt-20">
        <div className="max-w-[1100px] mx-auto px-6 lg:px-0 py-8">
          <div className="animate-pulse">
            {/* Grid layout matching product page */}
            <div className="grid grid-cols-1 lg:grid-cols-[100px_minmax(400px,600px)_420px] gap-4 lg:gap-34 mb-8 lg:mb-16">
              
              {/* Left thumbnails skeleton - Desktop */}
              <div className="hidden lg:block">
                <div className="flex flex-col gap-3">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="w-full aspect-square bg-gray-200 rounded"></div>
                  ))}
                </div>
              </div>

              {/* Center main image skeleton */}
              <div className="aspect-square bg-gray-200 rounded"></div>

              {/* Right details skeleton */}
              <div className="space-y-4">
                <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                <div className="h-12 bg-gray-200 rounded w-full"></div>
                <div className="h-12 bg-gray-200 rounded w-full"></div>
                <div className="h-12 bg-gray-200 rounded w-full"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}








