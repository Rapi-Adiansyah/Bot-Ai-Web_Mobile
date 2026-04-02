import { create } from "zustand";
import { persist } from "zustand/middleware";
import { nanoid } from "nanoid";

const useChatStore = create(
  persist(
    (set, get) => ({
      chats: [],
      activeChatId: null,
      darkMode: true,

      // Buat chat baru
      newChat: () => {
        const id = nanoid();
        const chat = {
          id,
          title: "New Chat",
          messages: [],
          createdAt: Date.now()
        };
        set((s) => ({ chats: [chat, ...s.chats], activeChatId: id }));
        return id;
      },

      // Set chat aktif
      setActiveChat: (id) => set({ activeChatId: id }),

      // Hapus chat
      deleteChat: (id) =>
        set((s) => ({
          chats: s.chats.filter((c) => c.id !== id),
          activeChatId:
            s.activeChatId === id
              ? ((s.chats[0]?.id !== id ? s.chats[0]?.id : s.chats[1]?.id) ??
                null)
              : s.activeChatId
        })),

      // Rename chat
      renameChat: (id, title) =>
        set((s) => ({
          chats: s.chats.map((c) => (c.id === id ? { ...c, title } : c))
        })),

      // Tambah pesan
      addMessage: (chatId, message) =>
        set((s) => ({
          chats: s.chats.map((c) =>
            c.id === chatId ? { ...c, messages: [...c.messages, message] } : c
          )
        })),

      // Update pesan terakhir (streaming)
      updateLastMessage: (chatId, content) =>
        set((s) => ({
          chats: s.chats.map((c) => {
            if (c.id !== chatId) return c;
            const msgs = [...c.messages];
            msgs[msgs.length - 1] = { ...msgs[msgs.length - 1], content };
            return { ...c, messages: msgs };
          })
        })),

      // Auto-rename dari pesan pertama
      autoRename: (chatId, firstMsg) => {
        const title = firstMsg.slice(0, 40) + (firstMsg.length > 40 ? "…" : "");
        set((s) => ({
          chats: s.chats.map((c) => (c.id === chatId ? { ...c, title } : c))
        }));
      },

      // Hapus semua chat
      clearAllChats: () => set({ chats: [], activeChatId: null }),

      // Toggle dark mode
      toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),

      // Getter chat aktif
      getActiveChat: () => {
        const { chats, activeChatId } = get();
        return chats.find((c) => c.id === activeChatId) ?? null;
      }
    }),
    { name: "ai-chat-storage" }
  )
);

export default useChatStore;
