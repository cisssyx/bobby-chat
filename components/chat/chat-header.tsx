'use client';

import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Character } from '@/types';

interface ChatHeaderProps {
  character: Character;
}

export function ChatHeader({ character }: ChatHeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    router.push('/chats');
  };

  return (
    <header className="chat-area-header bg-background z-10 flex h-[76px] shrink-0 items-center gap-2.5 border-b px-4 shadow-[0px_3px_15px_0px_#d4d4d4] md:px-10 dark:shadow-none">
      <Button
        variant="ghost"
        size="icon"
        onClick={handleBack}
        className="h-9 w-9 shrink-0 md:hidden"
      >
        <ArrowLeft className="h-4 w-4" />
      </Button>

      <div className="flex items-center gap-2.5">
        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full">
          <Image
            src={character.avatar_url}
            alt={character.name}
            fill
            className="object-cover"
          />
        </div>
        <span className="text-foreground text-base font-bold">
          {character.name}
        </span>
      </div>
    </header>
  );
}
