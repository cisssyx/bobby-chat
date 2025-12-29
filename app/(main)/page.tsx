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
    if (user) {
      router.push(`/chat/new?character=${characterId}`);
    } else {
      router.push('/login');
    }
  };

  return (
    <div className="bg-background min-h-full overflow-y-auto py-12 md:py-20">
      <div className="mx-auto max-w-[1440px] px-4 md:px-12">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-foreground mb-10 text-center text-2xl font-bold md:text-3xl"
        >
          Our AI Characters
        </motion.h1>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:gap-5">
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
    </div>
  );
}
