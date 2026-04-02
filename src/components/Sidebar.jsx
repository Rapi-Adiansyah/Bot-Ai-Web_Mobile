import { useState, useRef } from "react";
import {
  Plus,
  Trash2,
  Pencil,
  Check,
  X,
  Download,
  Trash,
  Moon,
  Sun,
  MessageSquare
} from "lucide-react";
import useChatStore from "../store/useChatStore";

export default function Sidebar({ onClose }) {
  const {
    chats,
    activeChatId,
    darkMode,
    newChat,
    setActiveChat,
    deleteChat,
    renameChat,
    clearAllChats,
    toggleDarkMode
  } = useChatStore();

  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");

  // Swipe gesture
  const touchStartX = useRef(null);
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e) => {
    if (!touchStartX.current) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 60) onClose(); // swipe kiri = tutup
    touchStartX.current = null;
  };

  const startEdit = (chat) => {
    setEditingId(chat.id);
    setEditTitle(chat.title);
  };
  const saveEdit = (id) => {
    if (editTitle.trim()) renameChat(id, editTitle.trim());
    setEditingId(null);
  };

  const exportChat = (chat) => {
    const text = chat.messages
      .map((m) => `[${m.role.toUpperCase()}]\n${m.content}`)
      .join("\n\n---\n\n");
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${chat.title}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleNewChat = () => {
    newChat();
    onClose();
  };
  const handleSelectChat = (id) => {
    setActiveChat(id);
    onClose();
  };

  return (
    <aside
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="w-72 md:w-64 h-full flex flex-col transition-colors duration-300
        bg-gray-100 dark:bg-gray-900
        border-r border-gray-200 dark:border-gray-800"
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-violet-600 flex items-center justify-center">
            <span className="text-white text-xs font-bold">✦</span>
          </div>
          <span className="font-bold text-sm text-gray-800 dark:text-gray-100">
            ChatAI
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={toggleDarkMode}
            className="p-1.5 rounded-lg transition-colors
              hover:bg-gray-200 dark:hover:bg-gray-700
              text-gray-500 dark:text-gray-400"
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          {/* Tombol close hanya di mobile */}
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg md:hidden transition-colors
              hover:bg-gray-200 dark:hover:bg-gray-700
              text-gray-500 dark:text-gray-400"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* New Chat */}
      <div className="p-3">
        <button
          onClick={handleNewChat}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl
            bg-violet-600 hover:bg-violet-500
            text-white text-sm font-medium
            transition-all active:scale-95 shadow-sm"
        >
          <Plus size={16} /> New Chat
        </button>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto px-2 space-y-0.5">
        {chats.length === 0 && (
          <div className="text-center text-xs text-gray-400 dark:text-gray-600 py-8">
            Belum ada chat
          </div>
        )}
        {chats.map((chat) => (
          <div
            key={chat.id}
            className={`group flex items-center gap-1 px-2 py-2 rounded-lg cursor-pointer text-sm transition-colors
              ${
                activeChatId === chat.id
                  ? "bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800"
              }`}
            onClick={() => handleSelectChat(chat.id)}
          >
            <MessageSquare size={13} className="shrink-0 opacity-50" />
            {editingId === chat.id ? (
              <>
                <input
                  autoFocus
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && saveEdit(chat.id)}
                  className="flex-1 bg-gray-200 dark:bg-gray-600 rounded px-2 py-0.5 text-xs outline-none text-gray-900 dark:text-gray-100"
                  onClick={(e) => e.stopPropagation()}
                />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    saveEdit(chat.id);
                  }}
                  className="hover:text-green-500 shrink-0"
                >
                  <Check size={13} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingId(null);
                  }}
                  className="hover:text-red-500 shrink-0"
                >
                  <X size={13} />
                </button>
              </>
            ) : (
              <>
                <span className="flex-1 truncate text-xs">{chat.title}</span>
                <div className="hidden group-hover:flex items-center gap-0.5 shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      exportChat(chat);
                    }}
                    className="p-1 rounded hover:text-blue-500"
                  >
                    <Download size={11} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      startEdit(chat);
                    }}
                    className="p-1 rounded hover:text-yellow-500"
                  >
                    <Pencil size={11} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteChat(chat.id);
                    }}
                    className="p-1 rounded hover:text-red-500"
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-gray-200 dark:border-gray-800">
        <button
          onClick={() => confirm("Hapus semua chat?") && clearAllChats()}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg
            text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20
            text-xs transition-colors"
        >
          <Trash size={13} /> Clear All Chats
        </button>
      </div>
    </aside>
  );
}
