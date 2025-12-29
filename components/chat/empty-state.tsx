'use client';

import { motion } from 'framer-motion';
import {
  MessageSquarePlus,
  Sparkles,
  Lightbulb,
  Code,
  Palette,
} from 'lucide-react';
import { Character } from '@/types';

interface EmptyStateProps {
  character: Character;
  onSuggestionClick: (suggestion: string) => void;
}

const SUGGESTIONS: Record<string, string[]> = {
  bobby: [
    'What can you help me with today?',
    'Tell me something interesting!',
    'How does AI actually work?',
    'Give me a productivity tip',
  ],
  'grumpy-cat': [
    'Why are you so grumpy?',
    'Tell me a sarcastic joke',
    'What annoys you the most?',
    'Give me life advice... reluctantly',
  ],
  'code-guru': [
    'Explain React hooks to me',
    "What's the best way to learn coding?",
    'Review this code pattern for me',
    'What are some clean code principles?',
  ],
  'creative-muse': [
    'Help me brainstorm story ideas',
    'Write a haiku about technology',
    'Give me a creative writing prompt',
    "How can I overcome writer's block?",
  ],
};

const ICONS: Record<string, React.ReactNode> = {
  bobby: <Sparkles className="h-8 w-8" />,
  'grumpy-cat': <MessageSquarePlus className="h-8 w-8" />,
  'code-guru': <Code className="h-8 w-8" />,
  'creative-muse': <Palette className="h-8 w-8" />,
};

export function EmptyState({ character, onSuggestionClick }: EmptyStateProps) {
  const suggestions = SUGGESTIONS[character.id] || SUGGESTIONS.bobby;
  const icon = ICONS[character.id] || <Lightbulb className="h-8 w-8" />;

  return (
    <div className="flex h-full flex-col items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, type: 'spring' }}
        className="bg-primary/10 mb-6 flex h-20 w-20 items-center justify-center rounded-full"
      >
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
          className="text-primary"
        >
          {icon}
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-8 text-center"
      >
        <h2 className="text-foreground mb-2 text-xl font-bold">
          Start chatting with {character.name}
        </h2>
        <p className="text-muted-foreground max-w-md text-sm">
          {character.description}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="w-full max-w-md space-y-3"
      >
        <p className="text-muted-foreground mb-4 text-center text-xs font-medium tracking-wide uppercase">
          Try asking
        </p>
        {suggestions?.map((suggestion, index) => (
          <motion.button
            key={suggestion}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 + index * 0.1 }}
            whileHover={{ scale: 1.02, x: 4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSuggestionClick(suggestion)}
            className="bg-card hover:bg-accent flex w-full items-center gap-3 rounded-xl border p-4 text-left text-sm transition-colors"
          >
            <Lightbulb className="text-primary h-4 w-4 shrink-0" />
            <span className="text-foreground">{suggestion}</span>
          </motion.button>
        ))}
      </motion.div>
    </div>
  );
}
