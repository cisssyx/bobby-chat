'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Character } from '@/types';

interface ChatHeaderProps {
  character: Character;
}

export function ChatHeader({ character }: ChatHeaderProps) {
  const router = useRouter();

  return (
    <div className="flex h-12 items-center gap-3 border-b px-4">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => router.push('/')}
        className="h-8 w-8"
      >
        <ArrowLeft className="h-4 w-4" />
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
  );
}
