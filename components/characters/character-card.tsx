'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Card
        className="hover:bg-accent cursor-pointer transition-colors"
        onClick={onClick}
      >
        <CardContent className="flex items-center gap-4 p-4">
          <Avatar className="h-14 w-14">
            <AvatarImage src={character.avatar_url} alt={character.name} />
            <AvatarFallback className="text-lg">
              {character.name.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-1">
            <h3 className="font-semibold">{character.name}</h3>
            <p className="text-muted-foreground line-clamp-2 text-sm">
              {character.description}
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
