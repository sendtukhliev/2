import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ProductCard } from "@/components/product/product-card";
import { ProductModal } from "@/components/product/product-modal";
import { LiquidGlass, LiquidButton } from "@/components/ui/liquid-glass";
import { Input } from "@/components/ui/input";
import { useTelegramContext } from "@/components/telegram/telegram-provider";
import type { Product, Category } from "@shared/schema";

export default function Catalog() {
  const { hapticFeedback } = useTelegramContext();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [currency, setCurrency] = useState<"usd" | "uzs">("usd");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");

  // Fetch categories
  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  // Fetch products with filters
  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products", selectedCategory, searchQuery, priceMin, priceMax, currency],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCategory !== "all") params.set("categoryId", selectedCategory);
      if (searchQuery) params.set("search", searchQuery);
      if (priceMin) params.set("minPrice", priceMin);
      if (priceMax) params.set("maxPrice", priceMax);
      params.set("currency", currency);

      const response = await fetch(`/api/products?${params.toString()}`);
      if (!response.ok) throw new Error('Failed to fetch products');
      return response.json();
    },
  });

  const handleCategoryChange = (categoryId: string) => {
    hapticFeedback('selection');
    setSelectedCategory(categoryId);
  };

  const handleCurrencyChange = (newCurrency: "usd" | "uzs") => {
    hapticFeedback('light');
    setCurrency(newCurrency);
  };

  const handleProductClick = (product: Product) => {
    hapticFeedback('light');
    setSelectedProduct(product);
  };

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <LiquidGlass className="rounded-2xl p-4">
        {/* Search Bar */}
        <div className="relative mb-4">
          <Input
            type="text"
            placeholder="🔍 Поиск по номеру или названию..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="glass-effect border-0 focus:ring-2 focus:ring-primary/50"
            data-testid="search-input"
          />
        </div>

        {/* Category Filters */}
        <div className="flex space-x-2 overflow-x-auto pb-2 mb-4">
          <LiquidButton
            variant={selectedCategory === "all" ? "primary" : "secondary"}
            onClick={() => handleCategoryChange("all")}
            className="whitespace-nowrap"
            data-testid="category-all"
          >
            Все товары
          </LiquidButton>
          {categories.map((category) => (
            <LiquidButton
              key={category.id}
              variant={selectedCategory === category.id ? "primary" : "secondary"}
              onClick={() => handleCategoryChange(category.id)}
              className="whitespace-nowrap"
              data-testid={`category-${category.id}`}
            >
              {category.icon} {category.name}
            </LiquidButton>
          ))}
        </div>

        {/* Price Filters */}
        <div className="flex items-center space-x-4 pt-4 border-t border-white/20">
          <div className="flex-1">
            <label className="text-xs text-tg-hint mb-1 block">Цена от</label>
            <Input
              type="number"
              placeholder="0"
              value={priceMin}
              onChange={(e) => setPriceMin(e.target.value)}
              className="glass-effect border-0 focus:ring-1 focus:ring-primary/50 text-sm"
              data-testid="price-min-input"
            />
          </div>
          <div className="flex-1">
            <label className="text-xs text-tg-hint mb-1 block">Цена до</label>
            <Input
              type="number"
              placeholder="∞"
              value={priceMax}
              onChange={(e) => setPriceMax(e.target.value)}
              className="glass-effect border-0 focus:ring-1 focus:ring-primary/50 text-sm"
              data-testid="price-max-input"
            />
          </div>
          <div className="flex space-x-1">
            <button
              onClick={() => handleCurrencyChange("usd")}
              className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${
                currency === "usd" 
                  ? "liquid-button text-white" 
                  : "glass-effect text-tg-hint hover:bg-white/20"
              }`}
              data-testid="currency-usd"
            >
              $
            </button>
            <button
              onClick={() => handleCurrencyChange("uzs")}
              className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${
                currency === "uzs" 
                  ? "liquid-button text-white" 
                  : "glass-effect text-tg-hint hover:bg-white/20"
              }`}
              data-testid="currency-uzs"
            >
              ₩
            </button>
          </div>
        </div>
      </LiquidGlass>

      {/* Products Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass-effect rounded-2xl p-4 animate-pulse">
              <div className="w-full h-32 bg-gray-200 rounded-xl mb-3"></div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 mb-6">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              currency={currency}
              onClick={() => handleProductClick(product)}
            />
          ))}
        </div>
      ) : (
        <LiquidGlass className="rounded-2xl p-8 text-center">
          <div className="text-4xl mb-4">🔍</div>
          <h3 className="text-lg font-medium text-tg-text mb-2">Товары не найдены</h3>
          <p className="text-tg-hint text-sm">
            Попробуйте изменить параметры поиска или выбрать другую категорию
          </p>
        </LiquidGlass>
      )}

      {/* Product Modal */}
      <ProductModal
        product={selectedProduct}
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        currency={currency}
      />
    </div>
  );
}
