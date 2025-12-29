'use client';

import { useSearchParams } from 'next/navigation';
import { useChat } from '@ai-sdk/react';
import { useRef, useMemo, useState, useCallback, useEffect } from 'react';
import { getCharacterById } from '@/constants/character';
import { ChatContainer } from '@/components/chat/chat-container';
import { ChatHeader } from '@/components/chat/chat-header';
import { ChatMessages } from '@/components/chat/chat-messages';
import { ChatInput } from '@/components/chat/chat-input';
import { Message } from '@/types';
import { DefaultChatTransport } from 'ai';
import { useChatsContext } from '@/contexts/chats-context';

export default function NewChatPage() {
  const searchParams = useSearchParams();
  const { addChat } = useChatsContext();

  const [initialCharacterId] = useState(
    () => searchParams.get('character') || 'bobby'
  );
  const character = useMemo(
    () => getCharacterById(initialCharacterId),
    [initialCharacterId]
  );

  const [displayChatId, setDisplayChatId] = useState<string>('new');
  const [optimisticMessages, setOptimisticMessages] = useState<Message[]>([]);
  const stateRef = useRef({
    chatId: null as string | null,
    character: character,
    isCreatingChat: false,
  });

  useEffect(() => {
    stateRef.current.character = character;
  }, [character]);

  /* eslint-disable react-hooks/refs */
  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: '/api/chat',
        body: () => ({
          systemPrompt: stateRef.current.character?.system_prompt,
          chatId: stateRef.current.chatId,
        }),
      }),
    []
  );
  /* eslint-enable react-hooks/refs */

  const { messages, status, sendMessage } = useChat({
    id: `new-chat-${initialCharacterId}`,
    transport,
  });

  const isLoading = status === 'streaming' || status === 'submitted';

  const getMessageContent = useCallback((msg: (typeof messages)[0]): string => {
    return msg.parts
      .filter(
        (part): part is { type: 'text'; text: string } => part.type === 'text'
      )
      .map((part) => part.text)
      .join('');
  }, []);

  const formattedMessages: Message[] = useMemo(() => {
    const aiMessages = messages.map((msg) => ({
      id: msg.id,
      chat_id: displayChatId,
      role: msg.role as 'user' | 'assistant',
      content: getMessageContent(msg),
      created_at: new Date().toISOString(),
    }));

    const aiMessageIds = new Set(aiMessages.map((m) => m.id));
    const pendingOptimistic = optimisticMessages.filter(
      (m) => !aiMessageIds.has(m.id)
    );

    return [...aiMessages, ...pendingOptimistic];
  }, [messages, displayChatId, getMessageContent, optimisticMessages]);

  const handleSend = useCallback(
    async (content: string) => {
      if (!character) return;

      const optimisticId = `optimistic-${Date.now()}`;
      const optimisticUserMessage: Message = {
        id: optimisticId,
        chat_id: displayChatId,
        role: 'user',
        content,
        created_at: new Date().toISOString(),
      };

      setOptimisticMessages((prev) => [...prev, optimisticUserMessage]);

      let currentChatId = stateRef.current.chatId;

      if (!currentChatId && !stateRef.current.isCreatingChat) {
        stateRef.current.isCreatingChat = true;

        try {
          const res = await fetch('/api/chats', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              characterId: character.id,
              title: content.slice(0, 50) + (content.length > 50 ? '...' : ''),
            }),
          });

          if (res.ok) {
            const data = await res.json();
            currentChatId = data.id;
            stateRef.current.chatId = data.id;
            setDisplayChatId(data.id);

            addChat({
              id: data.id,
              title: content.slice(0, 50) + (content.length > 50 ? '...' : ''),
              character_id: character.id,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            });

            window.history.replaceState(null, '', `/chat/${data.id}`);
          }
        } catch (error) {
          console.error('Failed to create chat:', error);
          stateRef.current.isCreatingChat = false;
          setOptimisticMessages((prev) =>
            prev.filter((m) => m.id !== optimisticId)
          );
          return;
        }
      }

      setOptimisticMessages((prev) =>
        prev.filter((m) => m.id !== optimisticId)
      );

      sendMessage({ text: content });
    },
    [character, displayChatId, addChat, sendMessage]
  );

  if (!character) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-muted-foreground">Character not found</p>
      </div>
    );
  }

  return (
    <ChatContainer>
      <ChatHeader character={character} />
      <ChatMessages
        messages={formattedMessages}
        character={character}
        onSuggestionClick={handleSend}
        isLoading={isLoading}
      />
      <ChatInput onSend={handleSend} disabled={isLoading} />
    </ChatContainer>
  );
}
