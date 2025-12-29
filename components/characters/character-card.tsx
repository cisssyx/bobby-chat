'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { Character } from '@/types';

interface CharacterCardProps {
  character: Character;
  onClick: () => void;
  index: number;
}

export function CharacterCard({
  character,
  onClick,
  index,
}: CharacterCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.02, y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="relative w-full cursor-pointer pb-[120px]"
    >
      <div className="border-border relative aspect-square w-full overflow-hidden border">
        <Image
          src={character.avatar_url}
          alt={character.name}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />
      </div>

      <div className="bg-background border-border absolute right-0 bottom-0 left-0 h-[120px] border-x border-b" />

      <div className="bg-background absolute right-4 bottom-[30px] left-4 rounded-xl p-4 shadow-md">
        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-0.5">
            <h3 className="text-foreground text-base font-bold">
              {character.name}
            </h3>
            <span className="text-muted-foreground text-sm">
              {character.role}
            </span>
          </div>

          <p className="text-foreground line-clamp-2 text-sm leading-relaxed">
            {character.description}
          </p>

          <div className="bg-border my-1 h-px w-full" />

          <div className="flex items-center gap-1.5">
            <div className="bg-primary h-2 w-2 rounded-full" />
            <span className="text-muted-foreground text-xs">Ready to chat</span>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
