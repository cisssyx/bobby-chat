'use client';

import { ScrollArea } from '@/components/ui/scroll-area';
import type { Character, Message } from '@/types';
import { useEffect, useRef } from 'react';
import { MessageBubble } from './message.bubble';
import { EmptyState } from './empty-state';
import { TypingIndicator } from './typing-indicator';

interface ChatMessagesProps {
  messages: Message[];
  character?: Character;
  onSuggestionClick?: (suggestion: string) => void;
  isLoading?: boolean;
}

export function ChatMessages({
  messages,
  character,
  onSuggestionClick,
  isLoading,
}: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  return (
    <ScrollArea className="flex-1 p-4">
      <div className="mx-auto max-w-2xl space-y-4">
        {messages.length === 0 && character && onSuggestionClick ? (
          <EmptyState
            character={character}
            onSuggestionClick={onSuggestionClick}
          />
        ) : (
          <div className="space-y-4">
            {messages.map((message, index) => (
              <MessageBubble key={message.id} message={message} index={index} />
            ))}
            {isLoading && <TypingIndicator />}
            <div ref={bottomRef} />
          </div>
        )}
      </div>
    </ScrollArea>
  );
}
