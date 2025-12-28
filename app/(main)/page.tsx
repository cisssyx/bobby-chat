'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { CHARACTERS } from '@/constants/character';
import { CharacterCard } from '@/components/characters/character-card';
import { useAuth } from '@/components/providers/auth-provider';

export default function HomePage() {
  const router = useRouter();
  const { user } = useAuth();

  const handleSelectCharacter = (characterId: string) => {
    router.push(`/chat/new?character=${characterId}`);
  };

  return (
    <div className="container mx-auto py-8">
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
  );
}
