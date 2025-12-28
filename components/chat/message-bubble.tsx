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

function BlinkingCursor() {
  return (
    <motion.span
      className="bg-foreground/70 ml-1 inline-block h-2 w-2 rounded-full align-middle"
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
      // Clear any running interval
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      // Show full content - use timeout to avoid sync setState in effect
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

    // Streaming mode - typewriter effect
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
  index,
  isStreaming = false,
}: MessageBubbleProps) {
  const isUser = message.role === 'user';
  const displayedContent = useTypewriter(
    message.content,
    isStreaming && !isUser
  );
  const showCursor = isStreaming && !isUser;
  const contentToShow = isUser ? message.content : displayedContent;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={cn('flex', isUser ? 'justify-end' : 'justify-start')}
    >
      <div
        className={cn(
          'max-w-[85%] rounded-2xl px-4 py-2 md:max-w-[75%]',
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted text-foreground'
        )}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{message.content}</p>
        ) : (
          <div className="prose prose-sm dark:prose-invert max-w-none">
            {contentToShow ? (
              <>
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code({ className, children, ...props }) {
                      const isInline = !className;
                      return isInline ? (
                        <code
                          className="bg-background/50 rounded px-1.5 py-0.5 font-mono text-sm"
                          {...props}
                        >
                          {children}
                        </code>
                      ) : (
                        <code
                          className={cn(
                            'bg-background/50 block overflow-x-auto rounded-lg p-3 font-mono text-sm',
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
                          className="text-primary underline underline-offset-2"
                        >
                          {children}
                        </a>
                      );
                    },
                    p({ children }) {
                      return <p className="mb-2 last:mb-0">{children}</p>;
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
        )}
      </div>
    </motion.div>
  );
}
