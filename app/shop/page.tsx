import { Product } from "@/models/product";
import Nav from "../sections/Nav";
import Footer from "../sections/Footer";
import { ShopWithControls } from "./ShopWithControls";

// Configure route for optimal performance
export const dynamic = 'force-dynamic';
export const revalidate = 60; // Revalidate every 60 seconds

// Server-side data fetching with optimized caching
async function getProducts(): Promise<Product[]> {
  try {
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
    const response = await fetch(`${baseUrl}/api/products`, {
      next: { revalidate: 60 }, // Cache for 60 seconds, then revalidate in background
    });

    if (!response.ok) {
      console.error('Failed to fetch products:', response.statusText);
      return [];
    }

    const data = await response.json();
    return data.products || [];
  } catch (error) {
    console.error('Error fetching products:', error);
    return [];
  }
}

export default async function Shop() {
  const products = await getProducts();

  return (
    <>
      <Nav />
      <div className="min-h-screen bg-white">
        {/* Header Section */}
        <div className="pt-24 pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* All shop content with controls */}
            <ShopWithControls initialProducts={products} />
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}