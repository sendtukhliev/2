import { useState, useEffect } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { TelegramProvider } from "@/components/telegram/telegram-provider";
import { BottomNav } from "@/components/navigation/bottom-nav";
import { LiquidGlass } from "@/components/ui/liquid-glass";
import Catalog from "@/pages/catalog";
import Admin from "@/pages/admin";
import Profile from "@/pages/profile";
import Support from "@/pages/support";
import FAQ from "@/pages/faq";
import Terms from "@/pages/terms";

function App() {
  const [activeTab, setActiveTab] = useState("catalog");
  
  const handlePageNavigation = (page: string) => {
    setActiveTab(page);
  };

  // Listen for navigation messages
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'NAVIGATE') {
        setActiveTab(event.data.page);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case "catalog":
        return <Catalog />;
      case "admin":
        return <Admin />;
      case "profile":
        return <Profile />;
      case "support":
        return <Support />;
      case "faq":
        return <FAQ />;
      case "terms":
        return <Terms />;
      default:
        return <Catalog />;
    }
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TelegramProvider>
        <TooltipProvider>
          <div className="relative min-h-screen pb-20 bg-gradient-to-br from-ios-light-bg via-background to-white dark:from-ios-dark-bg dark:via-background dark:to-ios-dark-secondary">
            {/* Header */}
            <header className="glass-effect sticky top-0 z-40 px-4 py-3 mb-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-orange-500 flex items-center justify-center text-white font-semibold">
                    <span data-testid="header-logo">🚚</span>
                  </div>
                  <div>
                    <h1 className="text-lg font-semibold text-tg-text" data-testid="header-title">
                      Howo Parts
                    </h1>
                    <p className="text-xs text-tg-hint">Автозапчасти премиум качества</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {/* Language Switcher */}
                  <div className="flex glass-effect rounded-xl p-1">
                    <button 
                      onClick={() => console.log('Switch to Russian')}
                      className="px-3 py-1 rounded-lg text-xs font-medium liquid-button text-white transition-all" 
                      data-testid="lang-ru"
                    >
                      RUS
                    </button>
                    <button 
                      onClick={() => console.log('Switch to Uzbek Latin')}
                      className="px-3 py-1 rounded-lg text-xs font-medium text-tg-hint hover:bg-white/20 transition-all" 
                      data-testid="lang-uz"
                    >
                      UZB
                    </button>
                    <button 
                      onClick={() => console.log('Switch to Uzbek Cyrillic')}
                      className="px-3 py-1 rounded-lg text-xs font-medium text-tg-hint hover:bg-white/20 transition-all" 
                      data-testid="lang-uz-cyrl"
                    >
                      УЗБ
                    </button>
                  </div>
                  
                  {/* Theme indicator */}
                  <button 
                    onClick={() => {
                      const isDark = document.documentElement.classList.contains('dark');
                      if (isDark) {
                        document.documentElement.classList.remove('dark');
                      } else {
                        document.documentElement.classList.add('dark');
                      }
                    }}
                    className="w-10 h-10 glass-effect rounded-xl flex items-center justify-center hover:bg-white/20 transition-colors" 
                    data-testid="theme-button"
                  >
                    🌓
                  </button>
                </div>
              </div>
            </header>

            {/* Main Content */}
            <main className="px-4 animate-fade-in" id="mainContent">
              {renderContent()}
            </main>

            {/* Bottom Navigation */}
            <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
            
            <Toaster />
          </div>
        </TooltipProvider>
      </TelegramProvider>
    </QueryClientProvider>
  );
}

export default App;
