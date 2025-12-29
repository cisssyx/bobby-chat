'use client';

import { ScrollArea } from '@/components/ui/scroll-area';
import type { Character, Message } from '@/types';
import { useEffect, useRef, useCallback } from 'react';
import { AnimatePresence, LayoutGroup } from 'framer-motion';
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
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const prevMessagesLengthRef = useRef(0);
  const prevIsLoadingRef = useRef<boolean>(false);
  const hasInitialScrolled = useRef(false);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const viewport = scrollAreaRef.current?.querySelector(
      '[data-slot="scroll-area-viewport"]'
    );
    if (viewport) {
      viewport.scrollTo({
        top: viewport.scrollHeight,
        behavior,
      });
    }
  }, []);

  useEffect(() => {
    if (hasInitialScrolled.current) return;
    if (messages.length === 0) return;

    const timeoutId = setTimeout(() => {
      scrollToBottom('smooth');
      hasInitialScrolled.current = true;
    }, 50);

    return () => clearTimeout(timeoutId);
  }, [messages.length, scrollToBottom]);

  useEffect(() => {
    if (!hasInitialScrolled.current) return;

    const messagesAdded = messages.length > prevMessagesLengthRef.current;
    const lastMessage = messages[messages.length - 1];

    if (messagesAdded && lastMessage?.role === 'user') {
      requestAnimationFrame(() => {
        scrollToBottom('smooth');
      });
    }

    prevMessagesLengthRef.current = messages.length;
  }, [messages, scrollToBottom]);

  useEffect(() => {
    const wasLoading = prevIsLoadingRef.current;
    const isNowDone = wasLoading === true && isLoading === false;

    if (isNowDone) {
      setTimeout(() => {
        scrollToBottom('smooth');
      }, 100);
    }

    prevIsLoadingRef.current = isLoading ?? false;
  }, [isLoading, scrollToBottom]);

  return (
    <ScrollArea
      ref={scrollAreaRef}
      className="min-h-0 flex-1 bg-gradient-to-b from-white to-[var(--chat-bg)] dark:from-[var(--background)] dark:to-[var(--chat-bg)]"
    >
      <div className="mx-auto max-w-4xl px-4 pt-5 pb-2 md:px-10">
        {messages.length === 0 && character && onSuggestionClick ? (
          <EmptyState
            character={character}
            onSuggestionClick={onSuggestionClick}
          />
        ) : (
          <LayoutGroup>
            <div className="flex flex-col gap-4">
              <AnimatePresence mode="popLayout" initial={false}>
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
              </AnimatePresence>
            </div>
          </LayoutGroup>
        )}
      </div>
    </ScrollArea>
  );
}
