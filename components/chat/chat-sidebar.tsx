'use client';

import { memo } from 'react';
import { Plus, MessageSquare, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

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
        'group flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors',
        isActive ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'
      )}
    >
      <MessageSquare className="h-4 w-4 shrink-0" />
      <span className="flex-1 truncate">{chat.title}</span>
      {onDelete && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className={cn(
            'opacity-0 transition-opacity group-hover:opacity-100',
            isActive
              ? 'text-primary-foreground/70 hover:text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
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
    <div className={cn('bg-muted/30 flex h-full flex-col', className)}>
      <div className="flex h-14 items-center justify-between border-b px-4">
        <h2 className="text-lg font-semibold">Chats</h2>
        <Button size="sm" onClick={onNewChat}>
          <Plus className="mr-1 h-4 w-4" />
          New
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="space-y-1 p-2">
          {chats.length === 0 ? (
            <div className="text-muted-foreground px-4 py-8 text-center text-sm">
              No conversations yet
            </div>
          ) : (
            chats.map((chat) => (
              <div key={chat.id}>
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
