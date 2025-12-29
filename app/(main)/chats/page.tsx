'use client';

import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useChatsContext } from '@/contexts/chats-context';
import { getCharacterById } from '@/constants/character';

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffDays = Math.floor(
    (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays === 0) return '';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) {
    return date.toLocaleDateString('en-US', { weekday: 'long' });
  }
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function ChatsPage() {
  const router = useRouter();
  const { chats, deleteChat } = useChatsContext();

  const handleSelectChat = (chatId: string) => {
    router.push(`/chat/${chatId}`);
  };

  const handleDeleteChat = async (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteChat(chatId);
  };

  return (
    <div className="bg-background flex h-full flex-col">
      <div className="border-b px-4 py-4">
        <h1 className="text-foreground text-xl font-bold">Chats</h1>
      </div>

      <ScrollArea className="flex-1">
        <div className="flex flex-col">
          {chats.length === 0 ? (
            <div className="text-muted-foreground px-4 py-12 text-center text-sm">
              No conversations yet. Start chatting with an AI character!
            </div>
          ) : (
            chats.map((chat, index) => {
              const character = getCharacterById(chat.character_id);
              const dateLabel = formatDate(chat.updated_at);

              return (
                <motion.div
                  key={chat.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  {index > 0 && <div className="bg-border mx-4 h-px" />}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => handleSelectChat(chat.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectChat(chat.id);
                      }
                    }}
                    className="group hover:bg-muted/50 flex w-full cursor-pointer items-center justify-between px-4 py-4 transition-colors"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full">
                        {character?.avatar_url ? (
                          <Image
                            src={character.avatar_url}
                            alt={character.name}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="bg-muted flex h-full w-full items-center justify-center">
                            <span className="text-muted-foreground text-xs">
                              ?
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-foreground truncate text-sm font-bold">
                          {character?.name || 'Unknown'}
                        </h3>
                        <p className="text-muted-foreground truncate text-xs">
                          {chat.title}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-1">
                      {dateLabel && (
                        <span className="text-muted-foreground text-xs">
                          {dateLabel}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => handleDeleteChat(chat.id, e)}
                        className="text-muted-foreground hover:text-destructive opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
