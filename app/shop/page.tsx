import { Product } from "@/models/product";
import Nav from "../sections/Nav";
import Footer from "../sections/Footer";
import { ShopWithControls } from "./ShopWithControls";

// Server-side data fetching
async function getProducts(): Promise<Product[]> {
  try {
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
    const response = await fetch(`${baseUrl}/api/products`, {
      cache: 'no-store', // Always fetch fresh data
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