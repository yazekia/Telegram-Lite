import { useState } from "react";
import { sendMessage } from "../../services/telegramClient";
import { useChatStore } from "../../store/useChatStore";

interface MessageInputProps {
  peerId: string;
}

export function MessageInput({ peerId }: MessageInputProps) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const addMessage = useChatStore((s) => s.addMessage);

  async function handleSend() {
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      await sendMessage(peerId, text.trim());
      addMessage(peerId, {
        id: Date.now().toString(),
        peerId: peerId,
        text: text.trim(),
        isOutgoing: true,
        timestamp: Date.now(),
      });
      setText("");
    } catch (e) {
      console.error("Не удалось отправить сообщение:", e);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex gap-2 border-t border-slate-700 p-4">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
          }
        }}
        placeholder="Введите сообщение..."
        className="flex-1 resize-none rounded-lg bg-slate-700 p-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        rows={1}
      />
      <button
        onClick={handleSend}
        disabled={!text.trim() || sending}
        className="rounded-lg bg-emerald-600 px-6 font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
      >
        {sending ? "Отправка..." : "Отправить"}
      </button>
    </div>
  );
}
