'use client';

import { useState, useRef, useEffect, FormEvent, KeyboardEvent } from 'react';
import { Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [input, setInput] = useState('');
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = textAreaRef.current;
    if (textarea) {
      textarea.style.height = '48px';
      const scrollHeight = textarea.scrollHeight;
      if (scrollHeight > 48) {
        textarea.style.height = `${Math.min(scrollHeight, 200)}px`;
      }
    }
  }, [input]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (trimmed && !disabled) {
      onSend(trimmed);
      setInput('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="bg-background border-t p-4">
      <form onSubmit={handleSubmit} className="mx-auto max-w-2xl">
        <div className="relative flex items-end gap-2">
          <textarea
            ref={textAreaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            placeholder="Type a message..."
            rows={1}
            className={cn(
              'bg-background flex-1 resize-none rounded-2xl border px-4 py-[13px] pr-12',
              'focus:ring-primary focus:ring-2 focus:outline-none',
              'max-h-[200px] text-base leading-[22px]',
              'placeholder:text-muted-foreground',
              disabled && 'cursor-not-allowed opacity-50'
            )}
            style={{ height: '48px' }}
          />
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() || disabled}
            className="absolute right-2 bottom-2 h-8 w-8 rounded-full"
          >
            <Send className="h-4 w-4" />
            <span className="sr-only">Send message</span>
          </Button>
        </div>
        <p className="text-muted-foreground mt-2 text-center text-xs">
          Press Enter to send, Shift+Enter for new line
        </p>
      </form>
    </div>
  );
}
