'use client';

import { useSearchParams } from 'next/navigation';
import { useChat } from '@ai-sdk/react';
import { getCharacterById } from '@/constants/character';
import { ChatContainer } from '@/components/chat/chat-container';
import { ChatHeader } from '@/components/chat/chat-header';
import { ChatMessages } from '@/components/chat/chat-messages';
import { Message } from '@/types';
import { ChatInput } from '@/components/chat/chat-input';
import { DefaultChatTransport } from 'ai';

export default function NewChatPage() {
  const searchParams = useSearchParams();
  const characterId = searchParams.get('character') || 'bobby';
  const character = getCharacterById(characterId);

  const { messages, status, sendMessage } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
      body: {
        systemPrompt: character?.system_prompt,
      },
    }),
  });

  const isLoading = status === 'streaming' || status === 'submitted';

  const getMessageContent = (msg: (typeof messages)[0]): string => {
    return msg.parts
      .filter(
        (part): part is { type: 'text'; text: string } => part.type === 'text'
      )
      .map((part) => part.text)
      .join('');
  };

  const formattedMessages: Message[] = messages.map((msg) => ({
    id: msg.id,
    chat_id: 'new',
    role: msg.role as 'user' | 'assistant',
    content: getMessageContent(msg),
    created_at: new Date().toISOString(),
  }));

  const handleSend = async (content: string) => {
    if (!character) return;

    await sendMessage({
      text: content,
    });
  };

  if (!character) {
    return <div>Character not found</div>;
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
