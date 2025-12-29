'use client';

import { memo } from 'react';
import Image from 'next/image';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { getCharacterById } from '@/constants/character';

interface ChatItem {
  id: string;
  title: string;
  character_id: string;
  updated_at: string;
}

interface ChatSidebarProps {
  chats: ChatItem[];
  currentChatId?: string;
  onNewChat: () => void;
  onSelectChat: (chatId: string) => void;
  onDeleteChat?: (chatId: string) => void;
  className?: string;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffDays = Math.floor(
    (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays === 0) return '';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) {
    return date.toLocaleDateString('en-US', { weekday: 'long' });
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

const ChatItemButton = memo(function ChatItemButton({
  chat,
  isActive,
  onSelect,
  onDelete,
}: {
  chat: ChatItem;
  isActive: boolean;
  onSelect: () => void;
  onDelete?: () => void;
}) {
  const character = getCharacterById(chat.character_id);
  const dateLabel = formatDate(chat.updated_at);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      className={cn(
        'group flex w-full cursor-pointer items-center justify-between px-5 py-3 transition-colors',
        isActive
          ? 'border-primary bg-accent border-l-4 pl-4'
          : 'hover:bg-muted/50'
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full">
          {character?.avatar_url ? (
            <Image
              src={character.avatar_url}
              alt={character.name}
              fill
              className="object-cover"
            />
          ) : (
            <div className="bg-muted flex h-full w-full items-center justify-center">
              <span className="text-muted-foreground text-xs">?</span>
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-foreground truncate text-sm font-bold">
            {character?.name || 'Unknown'}
          </h3>
          <p className="text-muted-foreground truncate text-xs">{chat.title}</p>
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-end gap-1">
        {dateLabel && (
          <span className="text-muted-foreground text-xs">{dateLabel}</span>
        )}
        {onDelete && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className={cn(
              'text-muted-foreground hover:text-destructive opacity-0 transition-opacity group-hover:opacity-100'
            )}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
});

export const ChatSidebar = memo(function ChatSidebar({
  chats,
  currentChatId,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  className,
}: ChatSidebarProps) {
  return (
    <div className={cn('bg-background flex h-full flex-col', className)}>
      <div className="flex h-[76px] items-center justify-between border-b px-4">
        <h2 className="text-foreground text-xl font-bold">Chats</h2>
        <Button
          size="sm"
          onClick={onNewChat}
          className="bg-primary hover:bg-primary/90"
        >
          <Plus className="mr-1 h-4 w-4" />
          New
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="flex flex-col">
          {chats.length === 0 ? (
            <div className="text-muted-foreground px-4 py-8 text-center text-sm">
              No conversations yet
            </div>
          ) : (
            chats.map((chat, index) => (
              <div key={chat.id}>
                {index > 0 && <div className="bg-border mx-4 h-px" />}
                <ChatItemButton
                  chat={chat}
                  isActive={currentChatId === chat.id}
                  onSelect={() => onSelectChat(chat.id)}
                  onDelete={
                    onDeleteChat ? () => onDeleteChat(chat.id) : undefined
                  }
                />
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
});
