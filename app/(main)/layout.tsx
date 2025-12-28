'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { ReactNode, useCallback, useMemo } from 'react';
import Image from 'next/image';
import { MessageSquare, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { ChatSidebar } from '@/components/chat/chat-sidebar';
import { MobileSidebar } from '@/components/chat/mobile-sidebar';
import { ChatsProvider, useChatsContext } from '@/contexts/chats-context';
import { signOut } from '@/lib/supabase/auth';
import { getCharacterById } from '@/constants/character';

interface MainLayoutProps {
  children: ReactNode;
}

function MainLayoutContent({ children }: MainLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { chats, deleteChat } = useChatsContext();

  const currentChatId = pathname.startsWith('/chat/')
    ? pathname.replace('/chat/', '').split('/')[0]
    : undefined;

  const currentCharacter = useMemo(() => {
    if (pathname === '/chat/new') {
      const characterId = searchParams.get('character') || 'bobby';
      return getCharacterById(characterId);
    }

    if (currentChatId && currentChatId !== 'new') {
      const chat = chats.find((c) => c.id === currentChatId);
      if (chat) {
        return getCharacterById(chat.character_id);
      }
    }
    return null;
  }, [pathname, searchParams, currentChatId, chats]);

  const isInChat = pathname.startsWith('/chat/');

  const handleSignOut = useCallback(async () => {
    await signOut();
    router.push('/login');
  }, [router]);

  const handleNewChat = useCallback(() => {
    router.push('/');
  }, [router]);

  const handleSelectChat = useCallback(
    (id: string) => {
      router.push(`/chat/${id}`);
    },
    [router]
  );

  const handleDeleteChat = useCallback(
    async (id: string) => {
      await deleteChat(id);
      if (currentChatId === id) {
        router.push('/');
      }
    },
    [deleteChat, currentChatId, router]
  );

  return (
    <div className="bg-background flex h-screen">
      {/* Desktop Sidebar */}
      <aside className="hidden w-72 border-r md:block">
        <ChatSidebar
          chats={chats}
          currentChatId={currentChatId}
          onNewChat={handleNewChat}
          onSelectChat={handleSelectChat}
          onDeleteChat={handleDeleteChat}
          className="h-full"
        />
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col">
        {/* Common Header */}
        <header className="bg-background/95 supports-backdrop-filter:bg-background/60 sticky top-0 z-50 h-14 border-b backdrop-blur">
          <div className="flex h-full items-center justify-between px-4">
            <div className="flex items-center gap-3">
              {/* Mobile Sidebar */}
              <MobileSidebar
                chats={chats}
                currentChatId={currentChatId}
                onNewChat={handleNewChat}
                onSelectChat={handleSelectChat}
                onDeleteChat={handleDeleteChat}
              />

              <div className="hidden items-center gap-2 md:flex">
                <MessageSquare className="h-6 w-6" />
                <span className="font-semibold">Bobby Chat</span>
              </div>

              {isInChat && currentCharacter && (
                <>
                  <span className="text-muted-foreground hidden md:block">
                    —
                  </span>
                  <div className="flex items-center gap-2">
                    <Image
                      src={currentCharacter.avatar_url}
                      alt={currentCharacter.name}
                      width={28}
                      height={28}
                      className="rounded-full object-cover"
                    />
                    <span className="font-medium">{currentCharacter.name}</span>
                  </div>
                </>
              )}

              {!isInChat && (
                <div className="flex items-center gap-2 md:hidden">
                  <MessageSquare className="h-6 w-6" />
                  <span className="font-semibold">Bobby Chat</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button variant="ghost" size="icon" onClick={handleSignOut}>
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </div>
  );
}

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <ChatsProvider>
      <MainLayoutContent>{children}</MainLayoutContent>
    </ChatsProvider>
  );
}
