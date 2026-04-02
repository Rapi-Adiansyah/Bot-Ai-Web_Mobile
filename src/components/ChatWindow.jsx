import { useEffect, useRef, useState } from "react";
import MessageBubble from "./MessageBubble";
import MessageInput from "./MessageInput";
import useChatStore from "../store/useChatStore";
import { sendMessage, streamResponse } from "../services/api";

export default function ChatWindow({ onOpenSidebar }) {
  const {
    getActiveChat,
    activeChatId,
    addMessage,
    updateLastMessage,
    autoRename
  } = useChatStore();
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  const chat = getActiveChat();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat?.messages]);

  const handleSend = async (input) => {
    const content = typeof input === "string" ? input : input.text || "";
    const attachments =
      typeof input === "object" ? input.attachments || [] : [];

    if (
      (!content.trim() && attachments.length === 0) ||
      loading ||
      !activeChatId
    )
      return;
    setLoading(true);

    const userMsg = { role: "user", content, attachments, id: Date.now() };
    addMessage(activeChatId, userMsg);

    if (chat?.messages.length === 0)
      autoRename(activeChatId, content || "File attachment");

    const aiMsg = { role: "assistant", content: "", id: Date.now() + 1 };
    addMessage(activeChatId, aiMsg);

    let attempts = 0;
    while (attempts < 3) {
      try {
        const currentChat = useChatStore.getState().getActiveChat();
        const messages = [
          ...(currentChat?.messages.slice(0, -1) ?? []),
          userMsg
        ];
        const response = await sendMessage(messages);

        let fullText = "";
        for await (const chunk of streamResponse(response)) {
          fullText += chunk;
          updateLastMessage(activeChatId, fullText);
        }
        break;
      } catch (err) {
        attempts++;
        const isRateLimit = err.message.includes("429");
        const isNetwork =
          err.message.includes("network") || err.message.includes("fetch");

        if ((isRateLimit || isNetwork) && attempts < 3) {
          updateLastMessage(activeChatId, ` Mencoba lagi... (${attempts}/3)`);
          await new Promise((r) => setTimeout(r, 2000));
        } else {
          updateLastMessage(activeChatId, ` Error: ${err.message}`);
          break;
        }
      }
    }

    setLoading(false);
  };
  if (!chat)
    return (
      <div className="flex-1 flex flex-col min-w-0">
        <div className="px-4 py-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex items-center gap-3">
          <button
            onClick={onOpenSidebar}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500"
          >
            <svg
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M3 12h18M3 6h18M3 18h18" />
            </svg>
          </button>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            Pilih atau buat chat baru
          </span>
        </div>
        <div className="flex-1 flex items-center justify-center text-gray-400 dark:text-gray-500 text-sm">
          Pilih atau buat chat baru
        </div>
      </div>
    );

  return (
    <div className="flex-1 flex flex-col min-w-0 transition-colors duration-300 bg-white dark:bg-gray-950">
      {/* Header */}
      <div className="px-4 py-4 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex items-center gap-3">
        <button
          onClick={onOpenSidebar}
          className="md:hidden p-2 rounded-lg transition-colors
            hover:bg-gray-100 dark:hover:bg-gray-800
            text-gray-500 dark:text-gray-400"
        >
          <svg
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path d="M3 12h18M3 6h18M3 18h18" />
          </svg>
        </button>
        <h2 className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate flex-1">
          {chat.title}
        </h2>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4 bg-gray-50 dark:bg-gray-950">
        {chat.messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-gray-400 dark:text-gray-500">
            <div className="text-5xl">✦</div>
            <p className="text-sm font-medium">Mulai percakapan baru...</p>
            <p className="text-xs opacity-60">
              Tanyakan apa saja kepada ChatAI
            </p>
          </div>
        )}
        {chat.messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {loading && (
          <div className="flex gap-1 px-4 py-2">
            <span
              className="w-2 h-2 bg-violet-400 rounded-full animate-bounce"
              style={{ animationDelay: "0ms" }}
            />
            <span
              className="w-2 h-2 bg-violet-400 rounded-full animate-bounce"
              style={{ animationDelay: "150ms" }}
            />
            <span
              className="w-2 h-2 bg-violet-400 rounded-full animate-bounce"
              style={{ animationDelay: "300ms" }}
            />
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <MessageInput onSend={handleSend} disabled={loading} />
    </div>
  );
}
