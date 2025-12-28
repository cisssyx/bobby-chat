'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { CHARACTERS } from '@/constants/character';
import { CharacterCard } from '@/components/characters/character-card';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { LogOut, MessageSquare } from 'lucide-react';
import { signOut } from '@/lib/supabase/auth';
import { useAuth } from '@/components/providers/auth-provider';
import { ChatSidebar } from '@/components/chat/chat-sidebar';
import { MobileSidebar } from '@/components/chat/mobile-sidebar';

const MOCK_CHATS: Array<{
  id: string;
  title: string;
  character_id: string;
  updated_at: string;
}> = [];

export default function HomePage() {
  const router = useRouter();
  const { user } = useAuth();

  const handleSelectCharacter = (characterId: string) => {
    router.push(`/chat/new?character=${characterId}`);
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/login');
  };

  return (
    <div className="bg-background flex h-screen">
      {/* Desktop Sidebar */}
      <aside className="hidden w-72 border-r md:block">
        <ChatSidebar
          chats={MOCK_CHATS}
          onNewChat={() => router.push('/')}
          onSelectChat={(id) => router.push(`/chat/${id}`)}
          className="h-full"
        />
      </aside>

      {/* Right Content */}
      <div className="flex flex-1 flex-col">
        {/* Header */}
        <header className="bg-background/95 supports-backdrop-filter:bg-background/60 sticky top-0 z-50 border-b backdrop-blur">
          <div className="flex h-14 items-center justify-between px-4">
            <div className="flex items-center gap-2">
              {/* Mobile Sidebar Trigger */}
              <div className="md:hidden">
                <MobileSidebar
                  chats={MOCK_CHATS || []}
                  onNewChat={() => router.push('/')}
                  onSelectChat={(id) => router.push(`/chat/${id}`)}
                />
              </div>

              <MessageSquare className="h-6 w-6" />
              <span className="font-semibold">Bobby Chat</span>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button variant="ghost" size="icon" onClick={handleSignOut}>
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto py-8">
          <div className="container mx-auto">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 text-center"
            >
              <h1 className="text-3xl font-bold tracking-tight">
                Welcome{user?.email ? `, ${user.email.split('@')[0]}` : ''}!
              </h1>
              <p className="text-muted-foreground mt-2">
                Choose a character to start chatting
              </p>
            </motion.div>

            <div className="mx-auto max-w-2xl space-y-4">
              {CHARACTERS.map((character, index) => (
                <CharacterCard
                  key={character.id}
                  character={character}
                  index={index}
                  onClick={() => handleSelectCharacter(character.id)}
                />
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
