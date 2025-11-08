// Loading skeleton for about page
export default function Loading() {
  return (
    <div className="min-h-screen bg-white">
      <div className="pt-20">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="animate-pulse">
            {/* Title skeleton */}
            <div className="text-center mb-8">
              <div className="h-16 bg-gray-200 rounded w-3/4 mx-auto mb-8"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3 mx-auto mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3 mx-auto"></div>
            </div>

            {/* Video skeleton */}
            <div className="aspect-video bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    </div>
  );
}








