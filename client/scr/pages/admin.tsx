import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { LiquidGlass, LiquidButton } from "@/components/ui/liquid-glass";
import { ProductForm } from "@/components/admin/product-form";
import { useTelegramContext } from "@/components/telegram/telegram-provider";
import type { Product, Category } from "@shared/schema";

export default function Admin() {
  const { hapticFeedback, user } = useTelegramContext();
  const [activeSection, setActiveSection] = useState<"overview" | "products" | "users" | "analytics">("overview");
  const [showProductForm, setShowProductForm] = useState(false);

  // Check if user is admin
  const isAdmin = user && user.username === "howoparts_admin"; // This would normally be checked via backend

  const { data: analyticsStats } = useQuery({
    queryKey: ["/api/analytics/stats"],
    enabled: !!isAdmin,
  });

  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ["/api/products"],
    enabled: !!isAdmin,
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
    enabled: !!isAdmin,
  });

  if (!isAdmin) {
    return (
      <LiquidGlass className="rounded-2xl p-8 text-center">
        <div className="text-4xl mb-4">🔒</div>
        <h3 className="text-lg font-medium text-tg-text mb-2">Доступ запрещен</h3>
        <p className="text-tg-hint text-sm">
          У вас нет прав администратора для доступа к этой странице
        </p>
      </LiquidGlass>
    );
  }

  const handleSectionChange = (section: typeof activeSection) => {
    hapticFeedback('selection');
    setActiveSection(section);
  };

  const stats = {
    totalProducts: (products as Product[]).length,
    totalValue: (products as Product[]).reduce((sum: number, p: Product) => sum + Number(p.priceUsd), 0),
    todaySales: 0,
    activeUsers: 0,
    ...(analyticsStats || {})
  };

  return (
    <div className="space-y-6">
      {/* Admin Header */}
      <LiquidGlass className="rounded-2xl p-6">
        <h2 className="text-xl font-bold mb-4 text-tg-text flex items-center">
          📊 Панель администратора
          <span className="ml-2 text-sm bg-primary/20 text-primary px-2 py-1 rounded-full">
            Admin
          </span>
        </h2>

        {/* Navigation */}
        <div className="flex space-x-2 overflow-x-auto pb-2">
          {[
            { id: "overview", label: "Обзор", icon: "📊" },
            { id: "products", label: "Товары", icon: "📦" },
            { id: "users", label: "Пользователи", icon: "👥" },
            { id: "analytics", label: "Аналитика", icon: "📈" },
          ].map((section) => (
            <LiquidButton
              key={section.id}
              variant={activeSection === section.id ? "primary" : "secondary"}
              onClick={() => handleSectionChange(section.id as typeof activeSection)}
              className="whitespace-nowrap"
              data-testid={`admin-nav-${section.id}`}
            >
              {section.icon} {section.label}
            </LiquidButton>
          ))}
        </div>
      </LiquidGlass>

      {/* Overview Section */}
      {activeSection === "overview" && (
        <div className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-4">
            <LiquidGlass className="rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-primary" data-testid="stat-total-products">
                {stats.totalProducts}
              </div>
              <div className="text-xs text-tg-hint">Товаров в каталоге</div>
            </LiquidGlass>
            
            <LiquidGlass className="rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-green-600" data-testid="stat-total-value">
                ${stats.totalValue.toLocaleString()}
              </div>
              <div className="text-xs text-tg-hint">Общая стоимость</div>
            </LiquidGlass>
            
            <LiquidGlass className="rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-ios-blue" data-testid="stat-today-sales">
                ${stats.todaySales.toLocaleString()}
              </div>
              <div className="text-xs text-tg-hint">Продажи сегодня</div>
            </LiquidGlass>
            
            <LiquidGlass className="rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-orange-500" data-testid="stat-active-users">
                {stats.activeUsers}
              </div>
              <div className="text-xs text-tg-hint">Активных пользователей</div>
            </LiquidGlass>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: "📦", title: "Управление товарами", desc: "Добавить, редактировать, удалить", action: () => setActiveSection("products") },
              { icon: "👥", title: "Пользователи", desc: "Управление аккаунтами", action: () => setActiveSection("users") },
              { icon: "📊", title: "Аналитика", desc: "Графики и отчеты", action: () => setActiveSection("analytics") },
              { icon: "⭐", title: "Модерация отзывов", desc: "Управление комментариями", action: () => {} },
            ].map((item, index) => (
              <LiquidButton
                key={index}
                variant="secondary"
                onClick={item.action}
                className="p-4 text-left h-auto"
                data-testid={`quick-action-${index}`}
              >
                <div className="text-lg mb-1">{item.icon}</div>
                <div className="text-sm font-medium text-tg-text">{item.title}</div>
                <div className="text-xs text-tg-hint">{item.desc}</div>
              </LiquidButton>
            ))}
          </div>
        </div>
      )}

      {/* Products Section */}
      {activeSection === "products" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-tg-text">Управление товарами</h3>
            <LiquidButton onClick={() => setShowProductForm(true)} data-testid="button-add-product">
              ➕ Добавить товар
            </LiquidButton>
          </div>

          {/* Products List */}
          <div className="space-y-3">
            {(products as Product[]).map((product: Product) => (
              <LiquidGlass key={product.id} className="rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium text-tg-text" data-testid={`admin-product-name-${product.id}`}>
                      {product.name}
                    </h4>
                    <p className="text-sm text-tg-hint">
                      {product.code} • ${product.priceUsd} • {product.quantity} шт
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <button className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                      Редактировать
                    </button>
                    <button className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">
                      Удалить
                    </button>
                  </div>
                </div>
              </LiquidGlass>
            ))}
          </div>
        </div>
      )}

      {/* Users Section */}
      {activeSection === "users" && (
        <LiquidGlass className="rounded-2xl p-6 text-center">
          <div className="text-4xl mb-4">👥</div>
          <h3 className="text-lg font-medium text-tg-text mb-2">Управление пользователями</h3>
          <p className="text-tg-hint text-sm">
            Функция в разработке
          </p>
        </LiquidGlass>
      )}

      {/* Analytics Section */}
      {activeSection === "analytics" && (
        <LiquidGlass className="rounded-2xl p-6 text-center">
          <div className="text-4xl mb-4">📈</div>
          <h3 className="text-lg font-medium text-tg-text mb-2">Аналитика и отчеты</h3>
          <p className="text-tg-hint text-sm">
            Функция в разработке
          </p>
        </LiquidGlass>
      )}

      {/* Product Form Modal */}
      {showProductForm && (
        <ProductForm
          isOpen={showProductForm}
          onClose={() => setShowProductForm(false)}
          categories={categories as Category[]}
        />
      )}
    </div>
  );
}
