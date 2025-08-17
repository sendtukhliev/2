import { useState } from "react";
import { LiquidGlass, LiquidButton } from "@/components/ui/liquid-glass";
import { useTelegramContext } from "@/components/telegram/telegram-provider";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Product } from "@shared/schema";

interface ProductModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  currency: "usd" | "uzs";
}

export function ProductModal({ product, isOpen, onClose, currency }: ProductModalProps) {
  const { hapticFeedback, user } = useTelegramContext();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [contactMethod, setContactMethod] = useState<"phone" | "telegram">("telegram");

  const createOrderMutation = useMutation({
    mutationFn: (orderData: any) => apiRequest("POST", "/api/orders", orderData),
    onSuccess: () => {
      toast({
        title: "Заказ оформлен",
        description: "Наш менеджер скоро свяжется с вами",
      });
      hapticFeedback('success');
      onClose();
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось оформить заказ",
        variant: "destructive",
      });
      hapticFeedback('error');
    },
  });

  if (!isOpen || !product) return null;

  const getPrice = () => {
    if (currency === "usd") {
      return {
        primary: `$${product.priceUsd}`,
        secondary: product.priceUzs ? `${Number(product.priceUzs).toLocaleString()}₩` : null,
      };
    } else {
      return {
        primary: product.priceUzs ? `${Number(product.priceUzs).toLocaleString()}₩` : `$${product.priceUsd}`,
        secondary: `$${product.priceUsd}`,
      };
    }
  };

  const price = getPrice();
  const image = product.images?.[0] || "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=400&h=300&fit=crop";

  const handleOrder = () => {
    if (!user) {
      toast({
        title: "Ошибка",
        description: "Необходимо авторизоваться через Telegram",
        variant: "destructive",
      });
      return;
    }

    createOrderMutation.mutate({
      userId: user.id.toString(),
      productId: product.id,
      quantity: 1,
      totalUsd: product.priceUsd,
      totalUzs: product.priceUzs,
      contactMethod,
      notes: `Заказ через WebApp. Контакт: ${contactMethod === 'phone' ? '+998901513757' : '@howoparts_admin'}`,
    });
  };

  const handleContactPhone = () => {
    hapticFeedback('light');
    window.open('tel:+998901513757', '_blank');
  };

  const handleContactTelegram = () => {
    hapticFeedback('light');
    window.open('https://t.me/howoparts_admin', '_blank');
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end justify-center p-4">
      <div className="w-full max-w-lg animate-slide-up">
        <LiquidGlass className="rounded-t-3xl">
          <div className="p-6">
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-tg-text">Детали товара</h2>
              <button
                onClick={onClose}
                className="w-8 h-8 glass-effect rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                data-testid="close-product-modal"
              >
                ✕
              </button>
            </div>

            {/* Product Image */}
            <img 
              src={image} 
              alt={product.name}
              className="w-full h-48 object-cover rounded-2xl mb-4"
            />

            {/* Product Info */}
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-tg-text" data-testid="modal-product-name">
                  {product.name}
                </h3>
                <p className="text-tg-hint" data-testid="modal-product-code">
                  Код товара: {product.code}
                </p>
                {product.brand && (
                  <p className="text-tg-hint">Бренд: {product.brand}</p>
                )}
              </div>

              {/* Price Info */}
              <LiquidGlass className="rounded-xl p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-tg-text">Цена:</span>
                  <div>
                    <span className="currency-highlight text-2xl" data-testid="modal-product-price">
                      {price.primary}
                    </span>
                    {price.secondary && (
                      <span className="text-sm text-tg-hint ml-2">
                        {price.secondary}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-tg-text">Наличие:</span>
                  <span className={`font-medium ${(product.quantity || 0) > 0 ? 'text-green-600' : 'text-orange-600'}`}>
                    {(product.quantity || 0) > 0 ? '✅ В наличии' : '⏳ Под заказ'}
                  </span>
                </div>
              </LiquidGlass>

              {/* Description */}
              {product.description && (
                <div>
                  <h4 className="font-medium mb-2 text-tg-text">Описание:</h4>
                  <p className="text-sm text-tg-hint leading-relaxed">
                    {product.description}
                  </p>
                </div>
              )}

              {/* Contact Method Selection */}
              <div>
                <h4 className="font-medium mb-2 text-tg-text">Способ связи:</h4>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setContactMethod("telegram")}
                    className={`flex-1 p-3 rounded-xl border transition-all ${
                      contactMethod === "telegram" 
                        ? "liquid-button text-white" 
                        : "glass-effect text-tg-text hover:bg-white/20"
                    }`}
                    data-testid="contact-method-telegram"
                  >
                    💬 Telegram
                  </button>
                  <button
                    onClick={() => setContactMethod("phone")}
                    className={`flex-1 p-3 rounded-xl border transition-all ${
                      contactMethod === "phone" 
                        ? "liquid-button text-white" 
                        : "glass-effect text-tg-text hover:bg-white/20"
                    }`}
                    data-testid="contact-method-phone"
                  >
                    📞 Телефон
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-4">
                <LiquidButton
                  onClick={handleOrder}
                  disabled={createOrderMutation.isPending}
                  className="w-full py-3"
                  data-testid="button-order"
                >
                  {createOrderMutation.isPending ? "Оформление..." : "🛒 Заказать товар"}
                </LiquidButton>
                
                <div className="flex space-x-3">
                  <LiquidButton
                    variant="secondary"
                    onClick={handleContactTelegram}
                    className="flex-1 py-3"
                    data-testid="button-contact-telegram"
                  >
                    💬 Написать
                  </LiquidButton>
                  <LiquidButton
                    variant="secondary"
                    onClick={handleContactPhone}
                    className="flex-1 py-3"
                    data-testid="button-contact-phone"
                  >
                    📞 Позвонить
                  </LiquidButton>
                </div>
              </div>
            </div>
          </div>
        </LiquidGlass>
      </div>
    </div>
  );
}
