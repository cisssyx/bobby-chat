'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Character } from '@/types';
import { MobileSidebar } from './mobile-sidebar';

interface ChatHeaderProps {
  character: Character;
  chats?: Array<{
    id: string;
    title: string;
    character_id: string;
    updated_at: string;
  }>;
  currentChatId?: string;
}

export function ChatHeader({
  character,
  chats,
  currentChatId,
}: ChatHeaderProps) {
  const router = useRouter();

  return (
    <header className="bg-background/95 supports-backdrop-filter:bg-background/60 sticky top-0 z-50 flex h-14 items-center justify-between border-b px-4 backdrop-blur">
      <div className="flex items-center gap-3">
        {/* Mobile: Sidebar trigger, Desktop: Back button */}
        <div className="md:hidden">
          <MobileSidebar
            chats={chats || []}
            currentChatId={currentChatId}
            onNewChat={() => router.push('/')}
            onSelectChat={(id) => router.push(`/chat/${id}`)}
          />
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.push('/')}
          className="hidden md:flex"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <Avatar className="h-8 w-8">
          <AvatarImage src={character.avatar_url} alt={character.name} />
          <AvatarFallback>
            {character.name.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-sm font-semibold">{character.name}</h1>
          <p className="text-muted-foreground text-xs">Online</p>
        </div>
      </div>
      <Button variant="ghost" size="icon">
        <MoreVertical className="h-5 w-5" />
      </Button>
    </header>
  );
}
