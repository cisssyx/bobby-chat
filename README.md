# Bobby Chat

A real-time AI chat application with multiple character personalities.

## Tech Stack

- **Next.js 15** - App Router for routing and server components
- **TypeScript** - Strict mode enabled
- **Supabase** - Authentication (Google OAuth) and PostgreSQL database
- **Tailwind CSS + shadcn/ui** - Styling and UI components
- **Framer Motion** - Animations and transitions
- **Groq** - LLM API with streaming responses
- **AI SDK** - Vercel's SDK for AI chat functionality

## Features

- Google Sign-in with session persistence
- 4 AI characters with unique personalities
- Real-time streaming responses with typewriter effect
- Chat history with sidebar navigation
- Markdown rendering in messages
- Dark/Light theme toggle
- Mobile-first responsive design
- Optimistic UI updates

## Setup

### Prerequisites

- Node.js 18+
- Supabase project
- Groq API key

### Environment Variables

Create `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GROQ_API_KEY=your_groq_api_key
```

### Database Setup

Create these tables in Supabase:

```sql
-- Chats table
create table chats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  character_id text not null,
  title text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Messages table
create table messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid references chats(id) on delete cascade,
  role text not null,
  content text not null,
  created_at timestamptz default now()
);

-- Enable RLS
alter table chats enable row level security;
alter table messages enable row level security;

-- RLS policies
create policy "Users can manage own chats" on chats
  for all using (auth.uid() = user_id);

create policy "Users can manage messages in own chats" on messages
  for all using (chat_id in (select id from chats where user_id = auth.uid()));
```

### Installation

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Architecture

### Project Structure

```
app/
├── (main)/           # Authenticated routes with shared layout
│   ├── layout.tsx    # Sidebar + header layout
│   ├── page.tsx      # Character selection
│   └── chat/
│       ├── new/      # New chat page
│       └── [id]/     # Existing chat page
├── api/
│   ├── chat/         # Streaming AI responses
│   └── chats/        # CRUD for chat sessions
└── login/            # Auth page
```

### Key Decisions

**Route Groups** - `(main)` groups authenticated pages under a shared layout with persistent sidebar and header. This prevents re-rendering the entire layout when switching chats.

**Context for Chat State** - `ChatsContext` manages the chat list globally, enabling optimistic updates when creating or deleting chats.

**Streaming with Typewriter** - AI responses stream from Groq API, then a client-side typewriter effect buffers and displays characters smoothly. The buffer speeds up when behind, creating a natural typing feel.

**Debounced Auto-scroll** - Scroll-to-bottom uses debouncing to prevent animation conflicts during rapid streaming updates.

## Scripts

```bash
npm run dev      # Development server
npm run build    # Production build
npm run lint     # ESLint check
npm run format   # Prettier format
```

## License

MIT
