'use client';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Image from 'next/image';
import {
  Menu,
  X,
  Plus,
  Globe,
  MessageCircle,
  Trash2,
  Monitor,
  Sun,
  Moon,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { getCharacterById } from '@/constants/character';

interface ChatItem {
  id: string;
  title: string;
  character_id: string;
  updated_at: string;
}

interface MobileSidebarProps {
  chats: ChatItem[];
  currentChatId?: string;
  onNewChat: () => void;
  onSelectChat: (chatId: string) => void;
  onDeleteChat?: (chatId: string) => void;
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

export function MobileSidebar({
  chats,
  currentChatId,
  onNewChat,
  onSelectChat,
  onDeleteChat,
}: MobileSidebarProps) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();

  const isHomePage = pathname === '/';
  const isChatsPage = pathname === '/chats' || pathname.startsWith('/chat/');

  const handleNewChat = () => {
    setOpen(false);
    onNewChat();
  };

  const handleSelectChat = (chatId: string) => {
    setOpen(false);
    onSelectChat(chatId);
  };

  const handleNavigate = (path: string) => {
    setOpen(false);
    router.push(path);
  };

  const handleDeleteChat = (chatId: string) => {
    if (onDeleteChat) {
      onDeleteChat(chatId);
    }
  };

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 md:hidden"
        onClick={() => setOpen(true)}
      >
        <Menu className="h-5 w-5" />
        <span className="sr-only">Toggle menu</span>
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-[320px] p-0" hideCloseButton>
          <SheetHeader className="sr-only">
            <SheetTitle>Navigation</SheetTitle>
          </SheetHeader>

          <div className="flex h-full flex-col">
            <div className="flex h-16 items-center justify-between border-b px-4">
              <h2 className="text-foreground text-xl font-bold">Menu</h2>
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9"
                onClick={() => setOpen(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="border-b p-4">
              <Button
                onClick={handleNewChat}
                className="bg-primary hover:bg-primary/90 w-full"
              >
                <Plus className="mr-2 h-4 w-4" />
                New Chat
              </Button>
            </div>

            <div className="border-b px-4 py-3">
              <p className="text-muted-foreground mb-2 text-xs font-medium tracking-wider uppercase">
                Pages
              </p>
              <div className="flex flex-col gap-1">
                <button
                  onClick={() => handleNavigate('/')}
                  className={cn(
                    'flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isHomePage
                      ? 'bg-accent text-foreground'
                      : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Globe className="h-5 w-5" />
                    Explore
                  </div>
                  {isHomePage && (
                    <div className="h-2.5 w-2.5 rounded-full bg-green-500" />
                  )}
                </button>
                <button
                  onClick={() => handleNavigate('/chats')}
                  className={cn(
                    'flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isChatsPage
                      ? 'bg-accent text-foreground'
                      : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <MessageCircle className="h-5 w-5" />
                    Chats
                  </div>
                  {isChatsPage && (
                    <div className="h-2.5 w-2.5 rounded-full bg-green-500" />
                  )}
                </button>
              </div>
            </div>

            <div className="px-4 py-3">
              <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
                Recent Chats
              </p>
            </div>

            <ScrollArea className="flex-1">
              <div className="flex flex-col">
                {chats.length === 0 ? (
                  <div className="text-muted-foreground px-4 py-8 text-center text-sm">
                    No conversations yet
                  </div>
                ) : (
                  chats.map((chat, index) => {
                    const character = getCharacterById(chat.character_id);
                    const dateLabel = formatDate(chat.updated_at);
                    const isActive = currentChatId === chat.id;

                    return (
                      <div key={chat.id}>
                        {index > 0 && <div className="bg-border mx-4 h-px" />}
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => handleSelectChat(chat.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleSelectChat(chat.id);
                            }
                          }}
                          className={cn(
                            'group flex w-full cursor-pointer items-center justify-between px-4 py-3 transition-colors',
                            isActive
                              ? 'border-primary bg-accent border-l-4 pl-3'
                              : 'hover:bg-muted/50'
                          )}
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-3">
                            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full">
                              {character?.avatar_url ? (
                                <Image
                                  src={character.avatar_url}
                                  alt={character.name}
                                  fill
                                  className="object-cover"
                                />
                              ) : (
                                <div className="bg-muted flex h-full w-full items-center justify-center">
                                  <span className="text-muted-foreground text-xs">
                                    ?
                                  </span>
                                </div>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <h3 className="text-foreground truncate text-sm font-bold">
                                {character?.name || 'Unknown'}
                              </h3>
                              <p className="text-muted-foreground truncate text-xs">
                                {chat.title}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 flex-col items-end gap-1">
                            {dateLabel && (
                              <span className="text-muted-foreground text-xs">
                                {dateLabel}
                              </span>
                            )}
                            {onDeleteChat && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteChat(chat.id);
                                }}
                                className="text-muted-foreground hover:text-destructive opacity-0 transition-opacity group-hover:opacity-100"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </ScrollArea>

            <div className="border-t p-4">
              <p className="text-muted-foreground mb-3 text-xs font-medium tracking-wider uppercase">
                Theme
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setTheme('system')}
                  className={cn(
                    'flex flex-col items-center gap-1.5 rounded-lg border p-3 text-xs font-medium transition-colors',
                    theme === 'system'
                      ? 'border-primary bg-accent text-foreground'
                      : 'border-border text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                  )}
                >
                  <Monitor className="h-5 w-5" />
                  System
                </button>
                <button
                  onClick={() => setTheme('light')}
                  className={cn(
                    'flex flex-col items-center gap-1.5 rounded-lg border p-3 text-xs font-medium transition-colors',
                    theme === 'light'
                      ? 'border-primary bg-accent text-foreground'
                      : 'border-border text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                  )}
                >
                  <Sun className="h-5 w-5" />
                  Light
                </button>
                <button
                  onClick={() => setTheme('dark')}
                  className={cn(
                    'flex flex-col items-center gap-1.5 rounded-lg border p-3 text-xs font-medium transition-colors',
                    theme === 'dark'
                      ? 'border-primary bg-accent text-foreground'
                      : 'border-border text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                  )}
                >
                  <Moon className="h-5 w-5" />
                  Dark
                </button>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
