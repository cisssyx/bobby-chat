'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { ReactNode, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { Globe, MessageCircle, LogOut, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { ChatSidebar } from '@/components/chat/chat-sidebar';
import { MobileSidebar } from '@/components/chat/mobile-sidebar';
import { Logo } from '@/components/ui/logo';
import { ChatsProvider, useChatsContext } from '@/contexts/chats-context';
import { signOut } from '@/lib/supabase/auth';
import { getCharacterById } from '@/constants/character';
import { useAuth } from '@/components/providers/auth-provider';

interface MainLayoutProps {
  children: ReactNode;
}

function LandingHeader() {
  return (
    <header className="bg-background sticky top-0 z-50 h-20 border-b">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-4 md:px-8">
        <Link href="/">
          <Logo size="md" />
        </Link>

        <div className="flex items-center gap-2">
          <Link href="/login">
            <Button className="bg-primary hover:bg-primary/90 h-9 px-4 text-sm">
              <span className="hidden md:inline">Create Free Account</span>
              <span className="md:hidden">Join Free</span>
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="outline" className="h-9 px-4 text-sm">
              Login
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}

function LandingLayout({ children }: MainLayoutProps) {
  return (
    <div className="bg-background flex min-h-screen flex-col">
      <LandingHeader />
      <main className="flex-1">{children}</main>
    </div>
  );
}

function AuthenticatedLayoutContent({ children }: MainLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { chats, deleteChat } = useChatsContext();

  const currentChatId = pathname.startsWith('/chat/')
    ? pathname.replace('/chat/', '').split('/')[0]
    : undefined;

  const _currentCharacter = useMemo(() => {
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
  const isHomePage = pathname === '/';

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
    <div className="bg-background flex h-screen flex-col">
      <header className="bg-background sticky top-0 z-50 h-20 border-b">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-3">
            <MobileSidebar
              chats={chats}
              currentChatId={currentChatId}
              onNewChat={handleNewChat}
              onSelectChat={handleSelectChat}
              onDeleteChat={handleDeleteChat}
            />
            <Link href="/">
              <Logo size="md" />
            </Link>
          </div>

          <nav className="hidden items-center gap-7 md:flex">
            <Link
              href="/"
              className={`flex flex-col items-center gap-1.5 ${isHomePage ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <Globe className="h-6 w-6" />
              <span className="text-sm font-medium">Explore</span>
            </Link>
            <Link
              href={chats[0]?.id ? `/chat/${chats[0].id}` : '/'}
              className={`flex flex-col items-center gap-1.5 ${isInChat ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <MessageCircle className="h-6 w-6" />
              <span className="text-sm font-medium">Chat</span>
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden md:block">
              <ThemeToggle />
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden text-sm font-medium md:block">
                My Profile
              </span>
              <div className="bg-primary flex h-7 w-7 items-center justify-center rounded-full">
                <User className="text-primary-foreground h-4 w-4" />
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleSignOut}
              className="h-8 w-8"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="hidden w-[378px] shrink-0 overflow-hidden border-r md:block">
          <ChatSidebar
            chats={chats}
            currentChatId={currentChatId}
            onNewChat={handleNewChat}
            onSelectChat={handleSelectChat}
            onDeleteChat={handleDeleteChat}
            className="h-full"
          />
        </aside>

        <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}

function MainLayoutContent({ children }: MainLayoutProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="bg-background flex h-screen items-center justify-center">
        <div className="border-primary h-8 w-8 animate-spin rounded-full border-4 border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return <LandingLayout>{children}</LandingLayout>;
  }

  return <AuthenticatedLayoutContent>{children}</AuthenticatedLayoutContent>;
}

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <ChatsProvider>
      <MainLayoutContent>{children}</MainLayoutContent>
    </ChatsProvider>
  );
}
