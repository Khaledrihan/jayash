import { Product } from "@/models/product";
import Nav from "../sections/Nav";
import Footer from "../sections/Footer";
import { ShopWithControls } from "./ShopWithControls";

// ✅ Enable smart caching
export const dynamic = 'auto';
export const revalidate = 300;

async function getProducts(): Promise<Product[]> {
  try {
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
    
    // ✅ Force fresh data on FIRST deploy, then cache normally
    const response = await fetch(`${baseUrl}/api/products`, {
      next: { 
        revalidate: 300,
        tags: ['products']
      },
      headers: {
        'Cache-Control': 'no-cache' // Force fresh on server restart
      }
    });

    if (!response.ok) {
      console.error('Failed to fetch products:', response.statusText);
      return [];
    }

    const data = await response.json();
    
    console.log(`📦 Loaded ${data.products?.length || 0} products from ${data.cached ? 'cache' : 'database'}`);
    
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
        <div className="pt-24 pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ShopWithControls initialProducts={products} />
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}