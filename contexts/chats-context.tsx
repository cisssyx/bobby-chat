'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';

interface Chat {
  id: string;
  title: string;
  character_id: string;
  created_at: string;
  updated_at: string;
}

interface ChatsContextType {
  chats: Chat[];
  loading: boolean;
  addChat: (chat: Chat) => void;
  deleteChat: (chatId: string) => Promise<void>;
  updateChatTitle: (chatId: string, title: string) => void;
}

const ChatsContext = createContext<ChatsContextType | null>(null);

export function ChatsProvider({ children }: { children: ReactNode }) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchChats() {
      try {
        const res = await fetch('/api/chats');
        if (res.ok) {
          const data = await res.json();
          setChats(data);
        }
      } catch (error) {
        console.error('Failed to fetch chats:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchChats();
  }, []);

  const addChat = useCallback((chat: Chat) => {
    setChats((prev) => [chat, ...prev]);
  }, []);

  const deleteChat = useCallback(async (chatId: string) => {
    setChats((prev) => prev.filter((c) => c.id !== chatId));

    try {
      const res = await fetch(`/api/chats/${chatId}`, { method: 'DELETE' });
      if (!res.ok) {
        // Refetch if delete failed
        const refetchRes = await fetch('/api/chats');
        if (refetchRes.ok) {
          const data = await refetchRes.json();
          setChats(data);
        }
      }
    } catch (error) {
      console.error('Delete error:', error);
    }
  }, []);

  const updateChatTitle = useCallback((chatId: string, title: string) => {
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, title } : c))
    );
  }, []);

  return (
    <ChatsContext.Provider
      value={{ chats, loading, addChat, deleteChat, updateChatTitle }}
    >
      {children}
    </ChatsContext.Provider>
  );
}

export function useChatsContext() {
  const context = useContext(ChatsContext);
  if (!context) {
    throw new Error('useChatsContext must be used within ChatsProvider');
  }
  return context;
}
