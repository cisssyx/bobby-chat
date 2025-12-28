import { createClient } from '@/lib/supabase/server';

export async function createChat(characterId: string, title: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { data, error } = await supabase
    .from('chats')
    .insert({
      user_id: user.id,
      character_id: characterId,
      title,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getChat(chatId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('chats')
    .select('*')
    .eq('id', chatId)
    .single();

  if (error) throw error;
  return data;
}

export async function getUserChats() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data, error } = await supabase
    .from('chats')
    .select('*')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function updateChatTitle(chatId: string, title: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from('chats')
    .update({ title })
    .eq('id', chatId);

  if (error) throw error;
}

export async function deleteChat(chatId: string) {
  const supabase = await createClient();

  const { error } = await supabase.from('chats').delete().eq('id', chatId);

  if (error) throw error;
}
