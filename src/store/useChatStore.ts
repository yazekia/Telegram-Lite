import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Message, Chat, AuthStep } from "../types";

interface ChatState {
  // ===== Аутентификация =====
  authStep: AuthStep;
  phoneNumber: string;
  setAuthStep: (step: AuthStep) => void;
  setPhoneNumber: (phone: string) => void;
  logout: () => void;

  // ===== Чаты =====
  chats: Record<string, Chat>;
  messages: Record<string, Message[]>;
  activeChat: string | null;

  createChat: (peerId: string, displayName: string) => void;
  setActiveChat: (peerId: string) => void;
  addMessage: (peerId: string, message: Message) => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      // ===== Аутентификация =====
      authStep: "phone",
      phoneNumber: "",
      setAuthStep: (step) => set({ authStep: step }),
      setPhoneNumber: (phone) => set({ phoneNumber: phone }),

      logout: () => {
        localStorage.removeItem("telegram_session");
        set({
          authStep: "phone",
          phoneNumber: "",
          chats: {},
          messages: {},
          activeChat: null,
        });
      },

      // ===== Чаты =====
      chats: {},
      messages: {},
      activeChat: null,

      createChat: (peerId, displayName) => {
        const { chats } = get();
        if (chats[peerId]) return;

        set({
          chats: {
            ...chats,
            [peerId]: { peerId, displayName },
          },
          messages: {
            ...get().messages,
            [peerId]: get().messages[peerId] ?? [],
          },
          activeChat: peerId,
        });
      },

      setActiveChat: (peerId) => set({ activeChat: peerId }),

      addMessage: (peerId, message) => {
        const { messages, chats } = get();
        const existing = messages[peerId] ?? [];

        // Предотвращаем дублирование
        if (existing.some((m) => m.id === message.id)) return;

        const updatedMessages = {
          ...messages,
          [peerId]: [...existing, message],
        };

        const updatedChats = {
          ...chats,
          [peerId]: {
            ...(chats[peerId] ?? { peerId, displayName: peerId }),
            lastMessage: message.text,
            lastMessageTime: message.timestamp,
          },
        };

        set({ messages: updatedMessages, chats: updatedChats });
      },
    }),
    {
      name: "telegram-lite-storage",
      partialize: (state) => ({
        authStep:
          state.authStep === "authenticated" ? "authenticated" : state.authStep,
        phoneNumber: state.phoneNumber,
      }),
    },
  ),
);
