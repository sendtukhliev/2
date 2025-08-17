import { cn } from "@/lib/utils";
import { useTelegramContext } from "@/components/telegram/telegram-provider";

interface BottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const { hapticFeedback } = useTelegramContext();

  const tabs = [
    { id: "catalog", icon: "🛒", label: "Каталог" },
    { id: "support", icon: "💬", label: "Поддержка" },
    { id: "admin", icon: "⚙️", label: "Админ" },
    { id: "profile", icon: "👤", label: "Профиль" },
  ];

  const handleTabClick = (tabId: string) => {
    hapticFeedback('selection');
    onTabChange(tabId);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 glass-effect border-t border-white/20 px-4 py-2 safe-area-inset-bottom z-50">
      <div className="flex justify-around items-center max-w-lg mx-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleTabClick(tab.id)}
            className={cn(
              "nav-item flex flex-col items-center p-2 rounded-xl transition-all",
              activeTab === tab.id && "active"
            )}
            data-testid={`nav-${tab.id}`}
          >
            <span className="text-xl mb-1 nav-icon">{tab.icon}</span>
            <span className={cn(
              "text-xs font-medium nav-label transition-colors",
              activeTab === tab.id ? "text-primary" : "text-tg-hint"
            )}>
              {tab.label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}
