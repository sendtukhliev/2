import { LiquidGlass, LiquidButton } from "@/components/ui/liquid-glass";
import { useTelegramContext } from "@/components/telegram/telegram-provider";
import { useState } from "react";
import { useLocation } from "wouter";

export default function Profile() {
  const { user, hapticFeedback } = useTelegramContext();
  const [, setLocation] = useLocation();
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [language, setLanguage] = useState<'ru' | 'uz' | 'uz-cyrl'>('ru');

  const handleThemeChange = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    hapticFeedback('selection');
    
    // Apply theme to document
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleLanguageChange = () => {
    const languages = ['ru', 'uz', 'uz-cyrl'] as const;
    const currentIndex = languages.indexOf(language);
    const nextIndex = (currentIndex + 1) % languages.length;
    setLanguage(languages[nextIndex]);
    hapticFeedback('selection');
  };

  const getLanguageLabel = () => {
    switch (language) {
      case 'ru': return 'Русский';
      case 'uz': return 'O\'zbek';
      case 'uz-cyrl': return 'Ўзбек';
      default: return 'Русский';
    }
  };

  const profileActions = [
    {
      icon: theme === 'light' ? "🌙" : "☀️",
      title: theme === 'light' ? "Темная тема" : "Светлая тема",
      subtitle: "Переключить оформление",
      action: handleThemeChange,
    },
    {
      icon: "🌐",
      title: "Язык интерфейса",
      subtitle: getLanguageLabel(),
      action: handleLanguageChange,
    },
    {
      icon: "📞",
      title: "Связаться с поддержкой",
      subtitle: "+998901513757",
      action: () => {
        hapticFeedback('light');
        window.open('tel:+998901513757', '_blank');
      },
    },
    {
      icon: "❓",
      title: "FAQ и Помощь",
      subtitle: "Частые вопросы",
      action: () => {
        hapticFeedback('light');
        window.postMessage({ type: 'NAVIGATE', page: 'faq' }, '*');
      },
    },
    {
      icon: "📧",
      title: "Электронная почта",
      subtitle: "howoparts@internet.ru",
      action: () => {
        hapticFeedback('light');
        window.open('mailto:howoparts@internet.ru', '_blank');
      },
    },
    {
      icon: "📋",
      title: "Правила и условия",
      subtitle: "Политика использования",
      action: () => {
        hapticFeedback('light');
        window.postMessage({ type: 'NAVIGATE', page: 'terms' }, '*');
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* User Profile Card */}
      <LiquidGlass className="rounded-2xl p-6">
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-orange-500 flex items-center justify-center text-white text-2xl font-bold">
            {user?.photo_url ? (
              <img
                src={user.photo_url}
                alt="User Avatar"
                className="w-16 h-16 rounded-full object-cover"
              />
            ) : (
              <span data-testid="user-avatar-placeholder">
                {user?.first_name?.[0] || "👤"}
              </span>
            )}
          </div>
          <div>
            <h2 className="text-xl font-bold text-tg-text" data-testid="user-full-name">
              {user ? `${user.first_name} ${user.last_name || ''}`.trim() : "Пользователь"}
            </h2>
            <p className="text-tg-hint" data-testid="user-username">
              @{user?.username || "username"}
            </p>
            <p className="text-xs text-tg-hint">
              ID: <span data-testid="user-id">{user?.id || "123456789"}</span>
            </p>
          </div>
        </div>

        {/* User Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center">
            <div className="text-lg font-bold text-primary" data-testid="user-orders-count">
              0
            </div>
            <div className="text-xs text-tg-hint">Заказов</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-green-600" data-testid="user-reviews-count">
              0
            </div>
            <div className="text-xs text-tg-hint">Отзывов</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-ios-blue" data-testid="user-favorites-count">
              0
            </div>
            <div className="text-xs text-tg-hint">Избранное</div>
          </div>
        </div>

        {/* Language Selector */}
        <div className="mb-4">
          <h3 className="text-sm font-medium text-tg-text mb-2">Язык / Til</h3>
          <div className="flex space-x-2">
            <LiquidButton
              variant="primary"
              className="px-4 py-2 text-sm"
              data-testid="language-ru"
            >
              🇷🇺 Русский
            </LiquidButton>
            <LiquidButton
              variant="secondary"
              className="px-4 py-2 text-sm"
              data-testid="language-uz-latin"
            >
              🇺🇿 O'zbek
            </LiquidButton>
            <LiquidButton
              variant="secondary"
              className="px-4 py-2 text-sm"
              data-testid="language-uz-cyrillic"
            >
              🇺🇿 Ўзбек
            </LiquidButton>
          </div>
        </div>
      </LiquidGlass>

      {/* Profile Actions */}
      <div className="space-y-3">
        {profileActions.map((action, index) => (
          <LiquidButton
            key={index}
            variant="secondary"
            onClick={action.action}
            className="w-full p-4 flex items-center space-x-3 text-left h-auto"
            data-testid={`profile-action-${index}`}
          >
            <span className="text-xl">{action.icon}</span>
            <div className="flex-1">
              <div className="font-medium text-tg-text">{action.title}</div>
              <div className="text-xs text-tg-hint">{action.subtitle}</div>
            </div>
            <span className="text-tg-hint">→</span>
          </LiquidButton>
        ))}
      </div>

      {/* Company Info */}
      <LiquidGlass className="rounded-2xl p-6">
        <h3 className="text-lg font-semibold text-tg-text mb-4 flex items-center">
          🚚 Howo Parts
          <span className="ml-2 text-xs bg-primary/20 text-primary px-2 py-1 rounded-full">
            Автозапчасти
          </span>
        </h3>
        
        <div className="space-y-3 text-sm">
          <div className="flex items-center space-x-3">
            <span className="text-lg">📧</span>
            <div>
              <div className="text-tg-text font-medium">Email</div>
              <div className="text-tg-hint">howoparts@internet.ru</div>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <span className="text-lg">📞</span>
            <div>
              <div className="text-tg-text font-medium">Телефон</div>
              <div className="text-tg-hint">+998 90 151 37 57</div>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <span className="text-lg">💬</span>
            <div>
              <div className="text-tg-text font-medium">Telegram</div>
              <div className="text-tg-hint">@howoparts_admin</div>
            </div>
          </div>
        </div>
      </LiquidGlass>
    </div>
  );
}
