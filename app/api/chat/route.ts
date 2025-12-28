import { createGroq } from '@ai-sdk/groq';
import { streamText } from 'ai';
import { env } from '@/lib/env';
import { saveMessage } from '@/lib/db/messages';
import { updateChatTitle } from '@/lib/db/chats';

const groq = createGroq({
  apiKey: env.groq.apiKey,
});

// Stream duration limit
export const maxDuration = 60;

interface MessagePart {
  type: string;
  text?: string;
}

interface IncomingMessage {
  role: string;
  parts?: MessagePart[];
  content?: string;
}

function getTextContent(msg: IncomingMessage): string {
  if (typeof msg.content === 'string' && msg.content.length > 0) {
    return msg.content;
  }

  if (msg.parts && Array.isArray(msg.parts)) {
    return msg.parts
      .filter((part) => part.type === 'text' && part.text)
      .map((part) => part.text)
      .join('');
  }
  return '';
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { messages, systemPrompt, chatId } = body;

    if (!messages || !Array.isArray(messages)) {
      return new Response('Messages are required', { status: 400 });
    }

    const lastMessage = messages[messages.length - 1] as IncomingMessage;
    const lastMessageContent = getTextContent(lastMessage);

    if (chatId && lastMessage?.role === 'user' && lastMessageContent) {
      await saveMessage(chatId, 'user', lastMessageContent);

      if (messages.length === 1) {
        const title =
          lastMessageContent.slice(0, 50) +
          (lastMessageContent.length > 50 ? '...' : '');
        await updateChatTitle(chatId, title);
      }
    }

    const result = streamText({
      model: groq('llama-3.3-70b-versatile'),
      system: systemPrompt || 'You are a helpful assistant.',
      messages: messages.map((msg: IncomingMessage) => ({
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
