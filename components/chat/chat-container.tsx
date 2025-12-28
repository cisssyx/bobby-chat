'use client';

import { ReactNode } from 'react';

interface ChatContainerProps {
  children: ReactNode;
}

export function ChatContainer({ children }: ChatContainerProps) {
  return <div className="bg-background flex h-screen flex-col">{children}</div>;
}
