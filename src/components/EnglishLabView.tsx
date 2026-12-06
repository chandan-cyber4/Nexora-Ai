import { FormEvent, useEffect, useState } from 'react';
import { EnglishEvaluation } from '../types/study';

interface EnglishLabViewProps {
  promptIndex: number;
  onNextPrompt: () => void;
  onCompleteEnglishTask: () => void;
  englishTaskCompleted: boolean;
}

const PRACTICE_PROMPTS = [
  {
    title: 'Technical Explanation (90s)',
    prompt:
      'Explain how database normalization reduces data redundancy to a teammate who has never used SQL.',
    mode: 'Speaking Script',
  },
  {
    title: 'Project Standup Update',
    prompt:
      'Summarize what you completed today in C dynamic memory allocation, one challenge you solved, and your next milestone.',
    mode: 'Speaking Script',
  },
  {
    title: 'Academic Summary Paragraph',
    prompt:
      'Write a concise 4-sentence abstract describing Chemical Vapor Deposition (CVD) for synthesizing graphene sheets.',
    mode: 'Academic Writing',
  },
];

export function EnglishLabView({
  promptIndex,
  onNextPrompt,
  onCompleteEnglishTask,
  englishTaskCompleted,
}: EnglishLabViewProps) {
  const activePrompt = PRACTICE_PROMPTS[promptIndex % PRACTICE_PROMPTS.length];
  const [responseText, setResponseText] = useState('');
  const [evaluation, setEvaluation] = useState<EnglishEvaluation | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 5-minute practice timer
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [timerActive, setTimerActive] = useState(false);

  // Speech recognition support
  const [isListening, setIsListening] = useState(false);
  const speechSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  useEffect(() => {
    if (!timerActive) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerActive]);

  const handleToggleDictation = () => {
    if (!speechSupported || isListening) return;
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown })
        .webkitSpeechRecognition;
    if (!SpeechRec) return;

    const recognition = new SpeechRec() as {
      lang: string;
      interimResults: boolean;
      onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: () => void;
      onend: () => void;
      start: () => void;
    };
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((r) => r[0]?.transcript || '')
        .join(' ')
        .trim();
      if (transcript) {
        setResponseText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const handleEvaluate = async (e: FormEvent) => {
    e.preventDefault();
    if (!responseText.trim() || isEvaluating) return;
    setIsEvaluating(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/english-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: activePrompt.prompt,
          responseText: responseText.trim(),
          mode: activePrompt.mode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to evaluate response.');
      }
      setEvaluation(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to evaluate response.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <section className="lg:col-span-7 flex flex-col gap-5">
        {/* Prompt Card */}
        <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <span className="text-body-sm text-cyan-highlight">
              {activePrompt.mode} · {activePrompt.title}
            </span>
            <button
              type="button"
              onClick={() => {
                onNextPrompt();
                setEvaluation(null);
              }}
              className="text-label-md font-label text-electric-violet dark:text-dark-primary hover:underline whitespace-nowrap"
            >
              Switch prompt
            </button>
          </div>
          <h2 className="font-title text-title-lg leading-snug">{activePrompt.prompt}</h2>
        </article>

        {/* Practice Composer */}
        <form
          onSubmit={handleEvaluate}
          className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-label-md font-label">Your Practice Response</span>
            <div className="flex items-center gap-3">
              <span className="font-mono text-label-md tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {mins}:{secs}
              </span>
              <button
                type="button"
                onClick={() => setTimerActive((v) => !v)}
                className="text-label-sm font-label text-cyan-highlight hover:underline"
              >
                {timerActive ? 'Pause' : 'Start 5m timer'}
              </button>
            </div>
          </div>

          <textarea
            rows={7}
            value={responseText}
            onChange={(e) => setResponseText(e.target.value)}
            placeholder="Type or dictate your spoken response here to receive fluency, grammar, and clarity feedback..."
            className="w-full rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-3.5 py-2.5 text-body-md focus:outline-none focus:ring-2 focus:ring-electric-violet"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {speechSupported && (
                <button
                  type="button"
                  onClick={handleToggleDictation}
                  disabled={isListening}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-[18px]">mic</span>
                  <span>{isListening ? 'Listening...' : 'Voice Dictate'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onCompleteEnglishTask}
                disabled={englishTaskCompleted}
                className="px-3.5 py-2 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md disabled:opacity-60"
              >
                {englishTaskCompleted ? 'Today’s Lab Done' : 'Mark Planner Task Done'}
              </button>
            </div>

            <button
              type="submit"
              disabled={isEvaluating || !responseText.trim()}
              className="px-4 py-2 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md hover:opacity-90 disabled:opacity-50 whitespace-nowrap"
            >
              {isEvaluating ? 'Evaluating...' : 'Evaluate with AI'}
            </button>
          </div>

          {error && (
            <p className="text-body-sm text-light-error dark:text-dark-error">{error}</p>
          )}
        </form>
      </section>

      {/* AI Feedback Panel */}
      <aside className="lg:col-span-5">
        <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4">
          <h2 className="font-title text-title-lg">Fluency &amp; Clarity Feedback</h2>

          {evaluation ? (
            <div className="flex flex-col gap-4">
              <div className="flex items-baseline justify-between pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
                <div>
                  <div className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Assessment
                  </div>
                  <div className="font-title text-title-md text-cyan-highlight">
                    {evaluation.clarityLabel}
                  </div>
                </div>
                <div className="font-mono text-headline-md tabular-nums">
                  {evaluation.fluencyScore} / 100
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <div className="text-label-md font-label">Strengths</div>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {evaluation.strengths}
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="text-label-md font-label">Suggested Improvements</div>
                <ul className="flex flex-col gap-1.5 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant list-disc pl-4">
                  {evaluation.improvements.map((imp, idx) => (
                    <li key={idx}>{imp}</li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-1.5 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                <div className="text-label-md font-label">Polished Version</div>
                <p className="rounded-md bg-light-surface-container dark:bg-dark-surface-container p-3.5 text-body-sm leading-relaxed">
                  {evaluation.polishedVersion}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
              Submit a speaking script or short academic paragraph to get structured clarity feedback, vocabulary upgrades, and a polished revision.
            </p>
          )}
        </article>
      </aside>
    </div>
  );
}
