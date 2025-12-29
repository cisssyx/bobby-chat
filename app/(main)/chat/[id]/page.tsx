'use client';

import { useParams, useRouter } from 'next/navigation';
import { useChat } from '@ai-sdk/react';
import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { getCharacterById } from '@/constants/character';
import { ChatContainer } from '@/components/chat/chat-container';
import { ChatHeader } from '@/components/chat/chat-header';
import { ChatMessages } from '@/components/chat/chat-messages';
import { ChatInput } from '@/components/chat/chat-input';
import { Message, Character } from '@/types';
import { DefaultChatTransport } from 'ai';
import { Skeleton } from '@/components/ui/skeleton';

interface ApiMessage {
  id: string;
  chat_id: string;
  role: string;
  content: string;
  created_at: string;
}

export default function ChatPage() {
  const params = useParams();
  const router = useRouter();
  const chatId = params.id as string;

  const [character, setCharacter] = useState<Character | null>(null);
  const [historicMessages, setHistoricMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  const characterRef = useRef<Character | null>(null);

  useEffect(() => {
    async function loadChat() {
      try {
        const res = await fetch(`/api/chats/${chatId}`);
        if (!res.ok) {
          router.push('/');
          return;
        }

        const { chat, messages } = await res.json();
        const char = getCharacterById(chat.character_id);

        if (!char) {
          router.push('/');
          return;
        }

        characterRef.current = char;
        setCharacter(char);
        setHistoricMessages(
          messages.map((msg: ApiMessage) => ({
            id: msg.id,
            chat_id: msg.chat_id,
            role: msg.role as 'user' | 'assistant',
            content: msg.content,
            created_at: msg.created_at,
          }))
        );
      } catch (error) {
        console.error('Failed to load chat:', error);
        router.push('/');
      } finally {
        setLoading(false);
      }
    }

    loadChat();
  }, [chatId, router]);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: '/api/chat',
        body: () => ({
          systemPrompt: characterRef.current?.system_prompt,
          chatId: chatId,
        }),
      }),
    [chatId]
  );

  const {
    messages: newMessages,
    status,
    sendMessage,
  } = useChat({
    id: chatId,
    transport,
  });

  const isLoading = status === 'streaming' || status === 'submitted';

  const getMessageContent = useCallback(
    (msg: (typeof newMessages)[0]): string => {
      return msg.parts
        .filter(
          (part): part is { type: 'text'; text: string } => part.type === 'text'
        )
        .map((part) => part.text)
        .join('');
    },
    []
  );

  const allMessages: Message[] = useMemo(() => {
    const formattedNewMessages: Message[] = newMessages.map((msg) => ({
      id: msg.id,
      chat_id: chatId,
      role: msg.role as 'user' | 'assistant',
      content: getMessageContent(msg),
      created_at: new Date().toISOString(),
    }));

    return [...historicMessages, ...formattedNewMessages];
  }, [historicMessages, newMessages, chatId, getMessageContent]);

  const handleSend = useCallback(
    (content: string) => {
      sendMessage({ text: content });
    },
    [sendMessage]
  );

  if (loading) {
    return (
      <ChatContainer>
        <div className="bg-background flex h-[76px] shrink-0 items-center gap-2.5 border-b px-4 shadow-[0px_3px_15px_0px_#d4d4d4] md:px-10 dark:shadow-none">
          <Skeleton className="h-12 w-12 rounded-full" />
          <Skeleton className="h-5 w-32" />
        </div>
        <div className="flex-1 p-4 md:px-10">
          <div className="mx-auto max-w-4xl space-y-4">
            <Skeleton className="h-16 w-3/4" />
            <Skeleton className="ml-auto h-12 w-1/2" />
            <Skeleton className="h-20 w-4/5" />
          </div>
        </div>
      </ChatContainer>
    );
  }

  if (!character) {
    return null;
  }

  return (
    <ChatContainer>
      <ChatHeader character={character} />
      <ChatMessages
        messages={allMessages}
        character={character}
        onSuggestionClick={handleSend}
        isLoading={isLoading}
      />
      <ChatInput onSend={handleSend} disabled={isLoading} />
    </ChatContainer>
  );
}
