import { FormEvent, useEffect, useRef, useState } from 'react';
import { ChatMessage, SubjectName, UserProfile } from '../types/study';

interface AIAssistantViewProps {
  profile: UserProfile;
  messages: ChatMessage[];
  pendingSeedPrompt: string | null;
  onClearSeedPrompt: () => void;
  onSendMessage: (message: ChatMessage) => void;
}

const SUBJECT_FILTERS: Array<SubjectName | 'General'> = [
  'General',
  'Computer Science',
  'Mathematics',
  'Physics',
  'English',
];

const STARTER_PROMPTS = [
  'Explain 3NF vs BCNF with a clear table example',
  'Derive eigenvalues for a 2x2 matrix step-by-step',
  'Summarize Graphene CVD synthesis stages and temperature',
  'Compare malloc, calloc, and realloc in C with pitfalls',
];

export function AIAssistantView({
  profile,
  messages,
  pendingSeedPrompt,
  onClearSeedPrompt,
  onSendMessage,
}: AIAssistantViewProps) {
  const [subject, setSubject] = useState<SubjectName | 'General'>('General');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isLoading) return;

    const nowLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: nowLabel,
      subject,
    };

    onSendMessage(userMsg);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      const historyPayload = messages.map((m) => ({
        role: m.role,
        text: m.text,
      }));
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          subject,
          studentProfile: {
            name: profile.name,
            program: profile.program,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to get AI response.');
      }

      onSendMessage({
        id: `model-${Date.now()}`,
        role: 'model',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        subject,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI Assistant.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (pendingSeedPrompt) {
      void sendPrompt(pendingSeedPrompt);
      onClearSeedPrompt();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingSeedPrompt]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, isLoading]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="flex flex-col gap-5 h-[calc(100vh-8.5rem)] min-h-[520px]">
      {/* Subject Focus Bar */}
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Assistant subject focus"
          className="inline-flex flex-wrap p-1 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant gap-1"
        >
          {SUBJECT_FILTERS.map((subj) => (
            <button
              key={subj}
              type="button"
              role="tab"
              aria-selected={subject === subj}
              onClick={() => setSubject(subj)}
              className={`px-3 py-1.5 rounded-sm font-label text-label-md transition-colors duration-state-change whitespace-nowrap ${
                subject === subj
                  ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              {subj}
            </button>
          ))}
        </div>

        <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Active Context: {subject}
        </span>
      </section>

      {/* Starter Prompts */}
      {messages.length <= 1 && (
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => void sendPrompt(prompt)}
              className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-3.5 text-left text-body-sm hover:border-electric-violet dark:hover:border-dark-primary transition-colors"
            >
              {prompt}
            </button>
          ))}
        </section>
      )}

      {/* Conversation Thread */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-4 sm:p-5 flex flex-col gap-4"
      >
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex flex-col gap-1.5 max-w-3xl ${
                isUser ? 'self-end items-end' : 'self-start items-start'
              }`}
            >
              <div className="flex items-center gap-2 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span>{isUser ? profile.name : 'NEXORA AI'}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{msg.timestamp}</span>
              </div>
              <div
                className={`rounded-lg px-4 py-3 text-body-md whitespace-pre-wrap leading-relaxed ${
                  isUser
                    ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                    : 'bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                {msg.text}
              </div>
              {!isUser && (
                <button
                  type="button"
                  onClick={() => void handleCopy(msg.id, msg.text)}
                  className="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface inline-flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[14px]">
                    {copiedId === msg.id ? 'check' : 'content_copy'}
                  </span>
                  <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                </button>
              )}
            </div>
          );
        })}

        {isLoading && (
          <div className="self-start rounded-lg px-4 py-3 bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Thinking through {subject}...
          </div>
        )}

        {error && (
          <div className="rounded-lg px-4 py-3 bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container text-body-sm">
            {error}
          </div>
        )}
      </div>

      {/* Prompt Composer */}
      <form onSubmit={handleSubmit} className="flex items-center gap-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask NEXORA AI about ${subject}...`}
          className="flex-1 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-4 py-2.5 text-body-md focus:outline-none focus:ring-2 focus:ring-electric-violet"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md hover:opacity-90 disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]">send</span>
          <span>Send</span>
        </button>
      </form>
    </div>
  );
}
