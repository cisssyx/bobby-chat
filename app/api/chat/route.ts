import { createGroq } from '@ai-sdk/groq';
import { streamText } from 'ai';
import { env } from '@/lib/env';
import { saveMessage } from '@/lib/db/messages';
import { updateChatTitle } from '@/lib/db/chats';

const groq = createGroq({
  apiKey: env.groq.apiKey,
});

// Steam duration limit
export const maxDuration = 60;

function getTextContent(msg: {
  role: string;
  parts?: Array<{ type: string; text?: string }>;
  content?: string;
}): string {
  if (msg.content) return msg.content;
  if (msg.parts) {
    return msg.parts
      .filter((part) => part.type === 'text' && part.text)
      .map((part) => part.text)
      .join('');
  }
  return '';
}

export async function POST(req: Request) {
  try {
    const { messages, systemPrompt, chatId } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return new Response('Messages are required', { status: 400 });
    }

    const lastMessage = messages[messages.length - 1];
    if (chatId && lastMessage?.role === 'user') {
      await saveMessage(chatId, 'user', lastMessage.content);

      // Update chat title with first message (if it's the first message)
      if (messages.length === 1) {
        const title =
          lastMessage.content.slice(0, 50) +
          (lastMessage.content.length > 50 ? '...' : '');
        await updateChatTitle(chatId, title);
      }
    }

    const result = streamText({
      model: groq('llama-3.3-70b-versatile'),
      system: systemPrompt || 'You are a helpful assistant.',
      messages: messages.map((msg) => ({
        role: msg.role as 'user' | 'assistant',
        content: getTextContent(msg),
      })),

      onFinish: async ({ text }) => {
        if (chatId && lastMessage?.role === 'user') {
          await saveMessage(chatId, 'assistant', text);
        }
      },
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error('Chat API Error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to generate response' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
