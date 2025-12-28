'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { getCharacterById } from '@/constants/character';
import { ChatContainer } from '@/components/chat/chat-container';
import { ChatHeader } from '@/components/chat/chat-header';
import { ChatMessages } from '@/components/chat/chat-messages';
import { Message } from '@/types';

export default function NewChatPage() {
  const searchParams = useSearchParams();
  const characterId = searchParams.get('character') || 'bobby';
  const character = getCharacterById(characterId);

  const [messages] = useState<Message[]>([]);

  if (!character) {
    return <div>Character not found</div>;
  }

  return (
    <ChatContainer>
      <ChatHeader character={character} />
      <ChatMessages messages={messages} />

      <div className="border-t p-4">
        <div className="mx-auto max-w-2xl">
          <input
            type="text"
            placeholder="Type a message..."
            className="bg-background focus:ring-primary w-full rounded-full border px-4 py-2 focus:ring-2 focus:outline-none"
            disabled
          />
        </div>
      </div>
    </ChatContainer>
  );
}
