'use client';

import { ReactNode } from 'react';

interface ChatContainerProps {
  children: ReactNode;
}

export function ChatContainer({ children }: ChatContainerProps) {
  return <div className="flex h-full flex-col">{children}</div>;
}
