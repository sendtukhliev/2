import type { TelegramWebApp, TelegramUser } from "@/types/telegram";

class TelegramService {
  private tg: TelegramWebApp | null = null;

  constructor() {
    if (typeof window !== 'undefined' && window.Telegram?.WebApp) {
      this.tg = window.Telegram.WebApp;
      this.init();
    }
  }

  private init() {
    if (this.tg) {
      this.tg.ready();
      this.tg.expand();
      
      // Apply theme
      this.applyTheme();
      
      // Listen for theme changes
      this.tg.onEvent('themeChanged', () => {
        this.applyTheme();
      });
    }
  }

  private applyTheme() {
    if (!this.tg) return;
    
    const root = document.documentElement;
    const params = this.tg.themeParams;
    
    if (params.bg_color) {
      root.style.setProperty('--tg-bg', params.bg_color);
    }
    if (params.text_color) {
      root.style.setProperty('--tg-text', params.text_color);
    }
    if (params.hint_color) {
      root.style.setProperty('--tg-hint', params.hint_color);
    }
    if (params.button_color) {
      root.style.setProperty('--tg-button', params.button_color);
    }
    if (params.button_text_color) {
      root.style.setProperty('--tg-button-text', params.button_text_color);
    }
    
    // Apply dark mode class based on color scheme
    if (this.tg.colorScheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }

  getUser(): TelegramUser | null {
    return this.tg?.initDataUnsafe?.user || null;
  }

  getUserId(): string | null {
    const user = this.getUser();
    return user ? user.id.toString() : null;
  }

  getInitData(): string {
    return this.tg?.initData || '';
  }

  hapticFeedback(type: 'light' | 'medium' | 'heavy' | 'success' | 'error' | 'warning' | 'selection') {
    if (!this.tg) return;
    
    if (type === 'success' || type === 'error' || type === 'warning') {
      this.tg.HapticFeedback.notificationOccurred(type);
    } else if (type === 'selection') {
      this.tg.HapticFeedback.selectionChanged();
    } else {
      this.tg.HapticFeedback.impactOccurred(type);
    }
  }

  showMainButton(text: string, onClick: () => void) {
    if (!this.tg) return;
    
    this.tg.MainButton.setText(text);
    this.tg.MainButton.onClick(onClick);
    this.tg.MainButton.show();
  }

  hideMainButton() {
    if (!this.tg) return;
    this.tg.MainButton.hide();
  }

  showBackButton(onClick: () => void) {
    if (!this.tg) return;
    
    this.tg.BackButton.onClick(onClick);
    this.tg.BackButton.show();
  }

  hideBackButton() {
    if (!this.tg) return;
    this.tg.BackButton.hide();
  }

  close() {
    if (!this.tg) return;
    this.tg.close();
  }

  sendData(data: any) {
    if (!this.tg) return;
    this.tg.sendData(JSON.stringify(data));
  }

  isAvailable(): boolean {
    return this.tg !== null;
  }

  getColorScheme(): 'light' | 'dark' {
    return this.tg?.colorScheme || 'light';
  }

  getVersion(): string {
    return this.tg?.version || '1.0';
  }

  getPlatform(): string {
    return this.tg?.platform || 'unknown';
  }
}

export const telegramService = new TelegramService();
