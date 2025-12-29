import { createGroq } from '@ai-sdk/groq';
import { streamText } from 'ai';
import { env } from '@/lib/env';
import { saveMessage, getChatMessages } from '@/lib/db/messages';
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

interface DbMessage {
  id: string;
  chat_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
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

    let historicalMessages: { role: 'user' | 'assistant'; content: string }[] =
      [];
    if (chatId) {
      const dbMessages = (await getChatMessages(chatId)) as DbMessage[];
      historicalMessages = dbMessages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));
    }

    if (chatId && lastMessage?.role === 'user' && lastMessageContent) {
      await saveMessage(chatId, 'user', lastMessageContent);

      if (historicalMessages.length === 0 && messages.length === 1) {
        const title =
          lastMessageContent.slice(0, 50) +
          (lastMessageContent.length > 50 ? '...' : '');
        await updateChatTitle(chatId, title);
      }
    }

    const incomingMessages = messages.map((msg: IncomingMessage) => ({
      role: msg.role as 'user' | 'assistant',
      content: getTextContent(msg),
    }));

    const allMessages = [...historicalMessages, ...incomingMessages];

    const result = streamText({
      model: groq('llama-3.3-70b-versatile'),
      system: systemPrompt || 'You are a helpful assistant.',
      messages: allMessages,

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
