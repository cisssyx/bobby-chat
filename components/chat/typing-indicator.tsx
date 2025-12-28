'use client';

import { motion } from 'framer-motion';

export function TypingIndicator() {
  return (
    <div className="flex justify-start">
      <div className="bg-muted flex items-center gap-1 rounded-2xl px-4 py-3">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="bg-muted-foreground/50 h-2 w-2 rounded-full"
            animate={{
              y: [0, -6, 0],
            }}
            transition={{
              duration: 0.6,
              repeat: Infinity,
              delay: i * 0.15,
            }}
          />
        ))}
      </div>
    </div>
  );
}
