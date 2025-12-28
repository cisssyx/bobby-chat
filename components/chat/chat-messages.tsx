'use client';

import { ScrollArea } from '@/components/ui/scroll-area';
import { Message } from '@/types';
import { useEffect, useRef } from 'react';
import { MessageBubble } from './message.bubble';

interface ChatMessagesProps {
  messages: Message[];
}

export function ChatMessages({ messages }: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  return (
    <ScrollArea className="flex-1 p-4">
      <div className="mx-auto max-w-2xl space-y-4">
        {messages.length === 0 ? (
          <div className="text-muted-foreground flex h-full items-center justify-center">
            Start a conversation...
          </div>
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
