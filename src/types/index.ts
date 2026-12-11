// Тип собеседника в Telegram
export interface TelegramPeer {
  id: string; // ID пользователя/чата Telegram (в виде строки)
  displayName: string; // Отображаемое имя (имя пользователя или номер телефона)
  username?: string; // @username (если доступен)
  phoneNumber?: string; // Номер телефона (если доступен)
}

// Структура одного сообщения
export interface Message {
  id: string; // Уникальный ID сообщения
  peerId: string; // К какому чату относится
  text: string; // Текст сообщения
  timestamp: number; // Unix-время в мс
  isOutgoing: boolean; // true → отправлено нами, false → получено
}

// Структура метаданных чата
export interface Chat {
  peerId: string; // ID пользователя/чата Telegram
  displayName: string; // Отображаемое имя
  lastMessage?: string; // Текст последнего сообщения для превью
  lastMessageTime?: number; // Временная метка для сортировки превью
}

// Этапы аутентификации в Telegram
export type AuthStep = "phone" | "code" | "password" | "authenticated";
