import { createGroq } from '@ai-sdk/groq';
import { streamText } from 'ai';
import { env } from '@/lib/env';

const groq = createGroq({
  apiKey: env.groq.apiKey,
});

// Steam duration limit
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { messages, systemPrompt } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return new Response('Messages are required', { status: 400 });
    }

    const result = streamText({
      model: groq('llama-3.1-70b-versatile'),
      system: systemPrompt || 'You are a helpful assistant.',
      messages: messages.map((msg: { role: string; content: string }) => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      })),
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error('Chat API Error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to generate response' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
