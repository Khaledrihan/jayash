'use client';

import { Badge } from "@/components/ui/badge";
import { Product } from "@/models/product";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/lib/TranslationContext";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const { convertPrice } = useTranslation();

  // Format price using currency converter
  const formatPrice = (price: number) => {
    return convertPrice(price);
  };

  // Get status based on stock and admin settings
  const getProductStatus = () => {
    // Check if product has variants, then check their stock; otherwise check main stock
    const hasStock = product.variants && product.variants.length > 0 
      ? product.variants.some((variant: any) => variant.stock > 0)
      : product.stock > 0;

    if (!hasStock) {
      if (product.showPreorderBadge) return "pre-order";
      if (product.showOutOfStockBadge) return "sold-out";
      return "sold-out"; // Default for out of stock
    }
    return null;
  };

  const getStatusLabel = (status?: string | null) => {
    switch (status) {
      case "pre-order":
        return "Pre-order";
      case "sold-out":
        return "Sold Out";
      case "in-store-only":
        return "In Store Only";
      default:
        return null;
    }
  };

  const handleProductClick = () => {
    router.push(`/product/${product._id}`);
  };

  const status = getProductStatus();

  return (
    <div className="group cursor-pointer" onClick={handleProductClick}>
      <div className="relative mb-4 bg-white aspect-[3/4] overflow-hidden flex items-center justify-center">
        {status && (
          <div className="absolute top-3 left-3 z-10">
            <Badge
              variant="secondary"
              className="bg-neutral-200 text-neutral-700 text-xs px-2 py-1"
            >
              {getStatusLabel(status)}
            </Badge>
          </div>
        )}

        <Image
          src={product.mainImage}
          alt={product.name}
          fill
          className="object-contain group-hover:scale-105 transition-transform duration-300"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
        />
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-normal text-neutral-900 line-clamp-2">
          {product.name}
        </h3>

        <div className="flex items-center gap-2">
          {product.originalPrice && product.originalPrice > product.price ? (
            <>
              <p className="text-sm text-neutral-900 font-medium">
                {formatPrice(product.price)}
              </p>
              <p className="text-xs text-neutral-500 line-through">
                {formatPrice(product.originalPrice)}
              </p>
              {product.discount && (
                <Badge variant="destructive" className="text-xs px-1 py-0">
                  -{product.discount}%
                </Badge>
              )}
            </>
          ) : (
            <p className="text-sm text-neutral-900 font-medium">
              {formatPrice(product.price)}
            </p>
          )}
        </div>

        {/* Color variants from product variants */}
        {product.variants && product.variants.length > 0 && (
          <div className="flex gap-1 mt-2">
            {product.variants.slice(0, 6).map((variant, index) => (
              <button
                key={index}
                className="w-4 h-4 border border-neutral-300 hover:border-neutral-400 transition-colors"
                style={{ 
                  backgroundColor: variant.colorHex || '#ccc' // Use admin's chosen color or default gray
                }}
                aria-label={`Variant: ${variant.name}`}
                title={variant.name}
              />
            ))}
            {product.variants.length > 6 && (
              <span className="text-xs text-neutral-500 ml-1">
                +{product.variants.length - 6}
              </span>
            )}
          </div>
        )}

        {/* Stock indicator */}
        {product.stock > 0 && product.stock <= 5 && (
          <p className="text-xs text-amber-600">
            Only {product.stock} left in stock
          </p>
        )}
      </div>
    </div>
  );
}
