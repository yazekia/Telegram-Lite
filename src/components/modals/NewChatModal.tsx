import { useState, useEffect, useRef } from "react";
import { useChatStore } from "../../store/useChatStore";
import { cleanPhone, isValidPhone } from "../../utils/phoneFormat";

interface NewChatModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NewChatModal = ({ isOpen, onClose }: NewChatModalProps) => {
  const [peerId, setPeerId] = useState("");
  const [error, setError] = useState<string | null>(null);

  const createChat = useChatStore((s) => s.createChat);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setPeerId("");
      setError(null);
      const timer = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Закрытие по клавише ESC
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmed = peerId.trim();
    if (!trimmed) {
      setError("Пожалуйста, введите имя пользователя или номер телефона");
      return;
    }

    // Базовая проверка (пока предполагаем, что это номер телефона)
    if (trimmed.startsWith("+") || /^\d+$/.test(trimmed)) {
      if (!isValidPhone(trimmed)) {
        setError("Неверный номер телефона.");
        return;
      }
    }

    const cleanId = cleanPhone(trimmed) || trimmed;
    createChat(cleanId, trimmed);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-slate-800 rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700">
          <h2 className="text-white font-semibold text-lg">Новый чат</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white transition text-xl leading-none"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">
              Номер телефона или имя пользователя
            </label>
            <input
              ref={inputRef}
              type="text"
              value={peerId}
              onChange={(e) => {
                setPeerId(e.target.value);
                if (error) setError(null);
              }}
              placeholder="+90 5XX XXX XX XX"
              className="w-full px-4 py-2.5 bg-slate-700 text-white rounded-lg border border-slate-600 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition"
            />
            {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg transition"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg transition"
            >
              Создать
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
