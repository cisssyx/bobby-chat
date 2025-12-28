'use client';

import { ScrollArea } from '@/components/ui/scroll-area';
import type { Character, Message } from '@/types';
import { useEffect, useRef } from 'react';
import { MessageBubble } from './message.bubble';
import { EmptyState } from './empty-state';

interface ChatMessagesProps {
  messages: Message[];
  character?: Character;
  onSuggestionClick?: (suggestion: string) => void;
}

export function ChatMessages({
  messages,
  character,
  onSuggestionClick,
}: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  return (
    <ScrollArea className="flex-1 p-4">
      <div className="mx-auto max-w-2xl space-y-4">
        {messages.length === 0 && character && onSuggestionClick ? (
          <EmptyState
            character={character}
            onSuggestionClick={onSuggestionClick}
          />
        ) : (
          <>
            {messages.map((message, index) => (
              <MessageBubble key={message.id} message={message} index={index} />
            ))}
            <div ref={bottomRef} />
          </>
        )}
      </div>
    </ScrollArea>
  );
}
