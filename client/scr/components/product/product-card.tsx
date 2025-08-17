import { LiquidCard } from "@/components/ui/liquid-glass";
import { cn } from "@/lib/utils";
import type { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
  onClick: () => void;
  currency: "usd" | "uzs";
}

export function ProductCard({ product, onClick, currency }: ProductCardProps) {
  const getStatusBadge = () => {
    const quantity = product.quantity || 0;
    if (quantity === 0) {
      return <span className="text-xs status-out-of-stock px-2 py-1 rounded-full">Под заказ</span>;
    } else if (quantity <= 5) {
      return <span className="text-xs status-low-stock px-2 py-1 rounded-full">{quantity} шт</span>;
    } else {
      return <span className="text-xs status-in-stock px-2 py-1 rounded-full">В наличии</span>;
    }
  };

  const getPrice = () => {
    if (currency === "usd") {
      return {
        primary: `$${product.priceUsd}`,
        secondary: product.priceUzs ? `${Number(product.priceUzs).toLocaleString()}₩` : undefined,
      };
    } else {
      return {
        primary: product.priceUzs ? `${Number(product.priceUzs).toLocaleString()}₩` : `$${product.priceUsd}`,
        secondary: `$${product.priceUsd}`,
      };
    }
  };

  const price = getPrice();
  const image = product.images?.[0] || getPlaceholderImage(product.categoryId);

  return (
    <LiquidCard onClick={onClick} className="cursor-pointer" data-testid={`product-card-${product.id}`}>
      <img 
        src={image} 
        alt={product.name}
        className="w-full h-32 object-cover rounded-xl mb-3"
        onError={(e) => {
          e.currentTarget.src = getPlaceholderImage(product.categoryId);
        }}
      />
      <div className="space-y-2">
        <h3 className="font-semibold text-sm text-tg-text line-clamp-2" data-testid={`product-name-${product.id}`}>
          {product.name}
        </h3>
        <p className="text-xs text-tg-hint" data-testid={`product-code-${product.id}`}>
          Код: {product.code}
        </p>
        <div className="flex items-center justify-between">
          <div>
            <span className="currency-highlight text-lg" data-testid={`product-price-${product.id}`}>
              {price.primary}
            </span>
            {price.secondary && (
              <span className="text-xs text-tg-hint ml-1">
                / {price.secondary}
              </span>
            )}
          </div>
          {getStatusBadge()}
        </div>
      </div>
    </LiquidCard>
  );
}

function getPlaceholderImage(categoryId?: string): string {
  // Return category-specific placeholder images
  const placeholders = {
    engine: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=400&h=300&fit=crop",
    transmission: "https://images.unsplash.com/photo-1563436532-56d9ad225e12?w=400&h=300&fit=crop",
    tires: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop",
    electrical: "https://images.unsplash.com/photo-1621839673705-6617adf9e890?w=400&h=300&fit=crop",
    default: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=400&h=300&fit=crop",
  };

  return placeholders[categoryId as keyof typeof placeholders] || placeholders.default;
}
