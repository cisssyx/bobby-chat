'use client';

import { useSearchParams } from 'next/navigation';
import { useCallback, useState } from 'react';
import { getCharacterById } from '@/constants/character';
import { ChatContainer } from '@/components/chat/chat-container';
import { ChatHeader } from '@/components/chat/chat-header';
import { ChatMessages } from '@/components/chat/chat-messages';
import { Message } from '@/types';
import { ChatInput } from '@/components/chat/chat-input';

export default function NewChatPage() {
  const searchParams = useSearchParams();
  const characterId = searchParams.get('character') || 'bobby';
  const character = getCharacterById(characterId);

  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = useCallback(
    async (content: string) => {
      if (!character) return;

      const userMessage: Message = {
        id: crypto.randomUUID(),
        chat_id: 'new',
        role: 'user',
        content,
        created_at: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);

      //TODO: Will imp API
      //Testing
      setTimeout(() => {
        const aiMessage: Message = {
          id: `temp-ai-${Date.now()}`,
          chat_id: 'new',
          role: 'assistant',
          content: `This is a placeholder response from **${character.name}**. AI streaming will be implemented in the next commits!\n\n- Feature 1\n- Feature 2\n\n\`\`\`javascript\nconsole.log("Hello!");\n\`\`\``,
          created_at: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, aiMessage]);
        setIsLoading(false);
      }, 1000);
    },
    [character]
  );

  if (!character) {
    return <div>Character not found</div>;
  }

  return (
    <ChatContainer>
      <ChatHeader character={character} />
      <ChatMessages
        messages={messages}
        character={character}
        onSuggestionClick={handleSend}
      />
      <ChatInput onSend={handleSend} disabled={isLoading} />
    </ChatContainer>
  );
}
