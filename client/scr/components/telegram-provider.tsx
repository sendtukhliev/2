import { createContext, useContext, ReactNode } from "react";
import { useTelegram } from "@/hooks/use-telegram";
import type { TelegramUser } from "@/types/telegram";

interface TelegramContextType {
  user: TelegramUser | null;
  isLoaded: boolean;
  colorScheme: 'light' | 'dark';
  isAvailable: boolean;
  hapticFeedback: (type: 'light' | 'medium' | 'heavy' | 'success' | 'error' | 'warning' | 'selection') => void;
  showMainButton: (text: string, onClick: () => void) => void;
  hideMainButton: () => void;
  showBackButton: (onClick: () => void) => void;
  hideBackButton: () => void;
  close: () => void;
  sendData: (data: any) => void;
  getUserId: () => string | null;
  getInitData: () => string;
}

const TelegramContext = createContext<TelegramContextType | null>(null);

export function TelegramProvider({ children }: { children: ReactNode }) {
  const telegram = useTelegram();

  return (
    <TelegramContext.Provider value={telegram}>
      {children}
    </TelegramContext.Provider>
  );
}

export function useTelegramContext() {
  const context = useContext(TelegramContext);
  if (!context) {
    throw new Error("useTelegramContext must be used within a TelegramProvider");
  }
  return context;
}
