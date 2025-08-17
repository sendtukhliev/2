import { useState, useEffect } from "react";
import { telegramService } from "@/lib/telegram";
import type { TelegramUser } from "@/types/telegram";

export function useTelegram() {
  const [user, setUser] = useState<TelegramUser | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [colorScheme, setColorScheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    if (telegramService.isAvailable()) {
      const telegramUser = telegramService.getUser();
      setUser(telegramUser);
      setColorScheme(telegramService.getColorScheme());
    }
    setIsLoaded(true);
  }, []);

  const hapticFeedback = (type: 'light' | 'medium' | 'heavy' | 'success' | 'error' | 'warning' | 'selection') => {
    telegramService.hapticFeedback(type);
  };

  const showMainButton = (text: string, onClick: () => void) => {
    telegramService.showMainButton(text, onClick);
  };

  const hideMainButton = () => {
    telegramService.hideMainButton();
  };

  const showBackButton = (onClick: () => void) => {
    telegramService.showBackButton(onClick);
  };

  const hideBackButton = () => {
    telegramService.hideBackButton();
  };

  const close = () => {
    telegramService.close();
  };

  const sendData = (data: any) => {
    telegramService.sendData(data);
  };

  return {
    user,
    isLoaded,
    colorScheme,
    isAvailable: telegramService.isAvailable(),
    hapticFeedback,
    showMainButton,
    hideMainButton,
    showBackButton,
    hideBackButton,
    close,
    sendData,
    getUserId: () => telegramService.getUserId(),
    getInitData: () => telegramService.getInitData(),
  };
}
