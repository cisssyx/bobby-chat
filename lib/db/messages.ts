import { createClient } from '@/lib/supabase/server';

export type MessageRole = 'user' | 'assistant';

export async function saveMessage(
  chatId: string,
  role: MessageRole,
  content: string
) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('messages')
    .insert({
      chat_id: chatId,
      role,
      content,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getChatMessages(chatId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('chat_id', chatId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function saveMessages(
  chatId: string,
  messages: { role: MessageRole; content: string }[]
) {
  const supabase = await createClient();

  const { error } = await supabase.from('messages').insert(
    messages.map((msg) => ({
      chat_id: chatId,
      role: msg.role,
      content: msg.content,
    }))
  );

  if (error) throw error;
}
