interface TelegramWebApp {
  ready: () => void;
  expand: () => void;
  sendData?: (data: string) => void;
  viewportHeight?: number;
  safeAreaInset?: { top?: number; bottom?: number };
  themeParams?: { bg_color?: string };
  BackButton?: { show: () => void; hide: () => void; onClick: (callback: () => void) => void; offClick: (callback: () => void) => void };
  MainButton?: { show: () => void; hide: () => void; setText: (text: string) => void };
  HapticFeedback?: { impactOccurred: (style: "light" | "medium" | "heavy") => void };
}

declare global {
  interface Window {
    Telegram?: { WebApp: TelegramWebApp };
  }
}

export {};
