'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';

export type ConversationMessage = {
  id: string;
  who: string;
  at: string;
  body: string;
  kind?: 'human' | 'assistant' | 'system';
};

/**
 * Workbook §9.7 Conversation view — record Q&A / comments / ask assistant.
 */
export function ConversationView({
  messages: initial,
  placeholder = 'Ask about this record or leave a note…',
}: {
  messages: ConversationMessage[];
  placeholder?: string;
}) {
  const [messages, setMessages] = useState(initial);
  const [draft, setDraft] = useState('');

  return (
    <div className="panel flex min-h-[22rem] flex-col overflow-hidden">
      <div className="border-b border-line-1 bg-paper-2/50 px-3 py-2">
        <p className="text-micro font-medium uppercase tracking-wide text-ink-4">Conversation</p>
      </div>
      <ul className="flex-1 space-y-3 overflow-y-auto px-3 py-3">
        {messages.map((m) => (
          <li
            key={m.id}
            className={cn(
              'rounded-2 px-3 py-2',
              m.kind === 'assistant'
                ? 'bg-accent-tint ring-1 ring-inset ring-accent-line'
                : m.kind === 'system'
                  ? 'bg-paper-2 text-ink-3'
                  : 'bg-paper-0 ring-1 ring-inset ring-line-1',
            )}
          >
            <div className="mb-1 flex items-baseline justify-between gap-2">
              <span className="text-micro font-semi text-ink-1">{m.who}</span>
              <time className="nums text-micro text-ink-4">{m.at}</time>
            </div>
            <p className="text-label text-ink-2">{m.body}</p>
          </li>
        ))}
      </ul>
      <form
        className="flex gap-2 border-t border-line-1 p-3"
        onSubmit={(e) => {
          e.preventDefault();
          const text = draft.trim();
          if (!text) return;
          setMessages((prev) => [
            ...prev,
            {
              id: `m-${Date.now()}`,
              who: 'You',
              at: 'Just now',
              body: text,
              kind: 'human',
            },
            {
              id: `a-${Date.now()}`,
              who: 'Assistant',
              at: 'Just now',
              body: 'Preview reply — grounded answers when the assistant API is connected.',
              kind: 'assistant',
            },
          ]);
          setDraft('');
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={placeholder}
          className="h-control-sm min-w-0 flex-1 rounded-1 bg-paper-2 px-2.5 text-label text-ink-1 outline-none ring-1 ring-inset ring-line-1 focus:ring-accent"
        />
        <Button type="submit" size="sm" disabled={!draft.trim()}>
          <Send className="size-3.5" strokeWidth={2} aria-hidden />
          Send
        </Button>
      </form>
    </div>
  );
}
