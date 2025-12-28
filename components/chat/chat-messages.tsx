'use client';

import { ScrollArea } from '@/components/ui/scroll-area';
import type { Character, Message } from '@/types';
import { useEffect, useRef } from 'react';
import { MessageBubble } from './message-bubble';
import { EmptyState } from './empty-state';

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
  const isScrollingRef = useRef(false);
  const pendingScrollRef = useRef(false);

  useEffect(() => {
    const scrollToBottom = () => {
      if (!bottomRef.current) return;

      if (isScrollingRef.current) {
        pendingScrollRef.current = true;
        return;
      }

      isScrollingRef.current = true;
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });

      setTimeout(() => {
        isScrollingRef.current = false;
        if (pendingScrollRef.current) {
          pendingScrollRef.current = false;
          scrollToBottom();
        }
      }, 200);
    };

    scrollToBottom();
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
            {messages.map((message, index) => {
              const isLastMessage = index === messages.length - 1;
              const isStreamingMessage =
                isLoading && isLastMessage && message.role === 'assistant';

              return (
                <MessageBubble
                  key={message.id}
                  message={message}
                  index={index}
                  isStreaming={isStreamingMessage}
                />
              );
            })}
            <div ref={bottomRef} />
          </div>
        )}
      </div>
    </ScrollArea>
  );
}
