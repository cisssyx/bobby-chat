'use client';

import { useSearchParams } from 'next/navigation';
import { useChat } from '@ai-sdk/react';
import { useRef, useMemo, useState, useCallback } from 'react';
import { getCharacterById } from '@/constants/character';
import { ChatContainer } from '@/components/chat/chat-container';
import { ChatMessages } from '@/components/chat/chat-messages';
import { ChatInput } from '@/components/chat/chat-input';
import { Message } from '@/types';
import { DefaultChatTransport } from 'ai';
import { useChatsContext } from '@/contexts/chats-context';

export default function NewChatPage() {
  const searchParams = useSearchParams();
  const characterId = searchParams.get('character') || 'bobby';
  const character = getCharacterById(characterId);
  const { addChat } = useChatsContext();

  const [displayChatId, setDisplayChatId] = useState<string>('new');
  const chatIdRef = useRef<string | null>(null);
  const isCreatingChat = useRef(false);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: '/api/chat',
        body: {
          systemPrompt: character?.system_prompt,
        },
      }),
    [character?.system_prompt]
  );

  const { messages, status, sendMessage } = useChat({
    id: `new-chat-${characterId}`,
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

  const formattedMessages: Message[] = useMemo(
    () =>
      messages.map((msg) => ({
        id: msg.id,
        chat_id: displayChatId,
        role: msg.role as 'user' | 'assistant',
        content: getMessageContent(msg),
        created_at: new Date().toISOString(),
      })),
    [messages, displayChatId, getMessageContent]
  );

  const handleSend = async (content: string) => {
    if (!character) return;

    let currentChatId = chatIdRef.current;

    if (!currentChatId && !isCreatingChat.current) {
      isCreatingChat.current = true;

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
          chatIdRef.current = data.id;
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
        isCreatingChat.current = false;
        return;
      }
    }

    await sendMessage({
      text: content,
      body: {
        chatId: currentChatId,
        systemPrompt: character?.system_prompt,
      },
    });
  };

  if (!character) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-muted-foreground">Character not found</p>
      </div>
    );
  }

  return (
    <ChatContainer>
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
