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
    <div className="bg-background min-h-screen">
      {/* Header */}
      <header className="bg-background/95 supports-backdrop-filter:bg-background/60 sticky top-0 z-50 border-b backdrop-blur">
        <div className="container mx-auto flex h-14 items-center justify-between">
          <div className="flex items-center gap-2">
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
      <main className="container mx-auto py-8">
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
      </main>
    </div>
  );
}
