'use client';

import { useState, useRef, useEffect, FormEvent, KeyboardEvent } from 'react';
import { Send } from 'lucide-react';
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
    <div className="bg-[var(--chat-bg)] px-4 py-3 md:px-6 md:py-4">
      <form onSubmit={handleSubmit} className="mx-auto max-w-4xl">
        <div className="flex items-end gap-4">
          <div className="relative flex-1">
            <textarea
              ref={textAreaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={disabled}
              placeholder="Type a message..."
              rows={1}
              className={cn(
                'w-full resize-none rounded-full px-6 py-3',
                'bg-[var(--chat-input-bg)] text-white placeholder:text-gray-400',
                'focus:ring-primary focus:ring-2 focus:outline-none',
                'max-h-[200px] text-[15px] leading-[22px]',
                'shadow-sm',
                disabled && 'cursor-not-allowed opacity-50'
              )}
              style={{ height: '48px' }}
            />
          </div>
          <button
            type="submit"
            disabled={!input.trim() || disabled}
            className={cn(
              'bg-primary flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow-sm transition-colors',
              'hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50'
            )}
          >
            <Send className="h-5 w-5 text-white" />
            <span className="sr-only">Send message</span>
          </button>
        </div>
      </form>
    </div>
  );
}
