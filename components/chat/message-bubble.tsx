'use client';

import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '@/lib/utils';
import { Message } from '@/types';
import { useState, useEffect, useRef } from 'react';

interface MessageBubbleProps {
  message: Message;
  index: number;
  isStreaming?: boolean;
}

function formatTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function BlinkingCursor() {
  return (
    <motion.span
      className="ml-1 inline-block h-2 w-2 rounded-full bg-white/70 align-middle"
      animate={{ opacity: [1, 0.3] }}
      transition={{ duration: 0.4, repeat: Infinity, repeatType: 'reverse' }}
    />
  );
}

function useTypewriter(content: string, isStreaming: boolean) {
  const [displayedContent, setDisplayedContent] = useState('');
  const bufferRef = useRef('');
  const displayedIndexRef = useRef(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    bufferRef.current = content;

    if (!isStreaming && content) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      const timeoutId = setTimeout(() => {
        setDisplayedContent(content);
        displayedIndexRef.current = content.length;
      }, 0);
      return () => clearTimeout(timeoutId);
    }

    if (!isStreaming) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    if (intervalRef.current) return;

    const tick = () => {
      const buffer = bufferRef.current;
      const currentIndex = displayedIndexRef.current;

      if (currentIndex < buffer.length) {
        const remaining = buffer.length - currentIndex;
        const charsToAdd = remaining > 50 ? 3 : remaining > 20 ? 2 : 1;
        const nextIndex = Math.min(currentIndex + charsToAdd, buffer.length);

        displayedIndexRef.current = nextIndex;
        setDisplayedContent(buffer.slice(0, nextIndex));
      }
    };

    intervalRef.current = setInterval(tick, 15);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isStreaming, content]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return displayedContent;
}

export function MessageBubble({
  message,
  index: _index,
  isStreaming = false,
}: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const displayedContent = useTypewriter(
    message.content,
    isStreaming && !isUser
  );
  const showCursor = isStreaming && !isUser;
  const contentToShow = isUser ? message.content : displayedContent;
  const timeLabel = formatTime(message.created_at);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        type: 'spring',
        stiffness: 500,
        damping: 40,
        mass: 1,
      }}
      className={cn('flex', isUser ? 'justify-end' : 'justify-start')}
    >
      <div
        className={cn(
          'flex max-w-[85%] items-end gap-2 px-4 py-2 shadow-sm md:max-w-[70%]',
          isUser
            ? 'bg-primary text-primary-foreground rounded-[15px] rounded-br-none'
            : 'bg-primary text-primary-foreground rounded-[15px] rounded-bl-none'
        )}
      >
        {isUser ? (
          <>
            <p className="text-[15px] leading-relaxed whitespace-pre-wrap">
              {message.content}
            </p>
            <span className="shrink-0 text-[11px] opacity-70">{timeLabel}</span>
          </>
        ) : (
          <>
            <div className="prose prose-sm prose-invert max-w-none">
              {contentToShow ? (
                <>
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      code({ className, children, ...props }) {
                        const isInline = !className;
                        return isInline ? (
                          <code
                            className="rounded bg-black/20 px-1.5 py-0.5 font-mono text-sm"
                            {...props}
                          >
                            {children}
                          </code>
                        ) : (
                          <code
                            className={cn(
                              'block overflow-x-auto rounded-lg bg-black/20 p-3 font-mono text-sm',
                              className
                            )}
                            {...props}
                          >
                            {children}
                          </code>
                        );
                      },
                      pre({ children }) {
                        return <pre className="not-prose my-2">{children}</pre>;
                      },
                      a({ href, children }) {
                        return (
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline underline-offset-2"
                          >
                            {children}
                          </a>
                        );
                      },
                      p({ children }) {
                        return (
                          <p className="mb-2 text-[15px] leading-relaxed last:mb-0">
                            {children}
                          </p>
                        );
                      },
                      ul({ children }) {
                        return (
                          <ul className="mb-2 list-disc pl-4">{children}</ul>
                        );
                      },
                      ol({ children }) {
                        return (
                          <ol className="mb-2 list-decimal pl-4">{children}</ol>
                        );
                      },
                    }}
                  >
                    {contentToShow}
                  </ReactMarkdown>
                  {showCursor && <BlinkingCursor />}
                </>
              ) : (
                showCursor && <BlinkingCursor />
              )}
            </div>
            <span className="shrink-0 text-[11px] opacity-70">{timeLabel}</span>
          </>
        )}
      </div>
    </motion.div>
  );
}
