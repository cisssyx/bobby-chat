export type User = {
  id: string;
  email: string;
  name: string;
  avatar_url: string | null;
  created_at: string;
};

export type Character = {
  id: string;
  name: string;
  role: string;
  description: string;
  avatar_url: string;
  system_prompt: string;
};

export type Chat = {
  id: string;
  user_id: string;
  character_id: string;
  title: string;
  created_at: string;
  updated_at: string;
};

export type Message = {
  id: string;
  chat_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
};

export type ChatWithCharacter = Chat & {
  character: Character;
};

export type ChatWithMessages = Chat & {
  messages: Message[];
};
