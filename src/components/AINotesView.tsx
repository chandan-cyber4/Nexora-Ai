import { FormEvent, useState } from 'react';
import { StudyNote, SubjectName } from '../types/study';

interface AINotesViewProps {
  notes: StudyNote[];
  showGenerator: boolean;
  onToggleGenerator: (open?: boolean) => void;
  onAddNote: (note: StudyNote) => void;
  onAddRevisionTask: (title: string, subject: SubjectName) => void;
}

const SUBJECTS: SubjectName[] = [
  'Computer Science',
  'Mathematics',
  'Physics',
  'English',
];

const DEPTH_OPTIONS = ['Exam Prep', 'Core Intuition', 'Quick Summary'];

export function AINotesView({
  notes,
  showGenerator,
  onToggleGenerator,
  onAddNote,
  onAddRevisionTask,
}: AINotesViewProps) {
  const [activeNoteId, setActiveNoteId] = useState<string>(notes[0]?.id || '');
  const [topic, setTopic] = useState('');
  const [subject, setSubject] = useState<SubjectName>('Computer Science');
  const [depth, setDepth] = useState('Exam Prep');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [revealedCards, setRevealedCards] = useState<Record<number, boolean>>({});
  const [addedToPlannerId, setAddedToPlannerId] = useState<string | null>(null);

  const activeNote = notes.find((n) => n.id === activeNoteId) || notes[0];

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || isGenerating) return;

    setIsGenerating(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic.trim(),
          subject,
          depth,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate notes.');
      }

      const newNote: StudyNote = {
        id: `note-${Date.now()}`,
        title: data.title || topic.trim(),
        subject,
        depth,
        createdAt: 'Dec 6, 2026',
        summary: data.summary || '',
        keyConcepts: Array.isArray(data.keyConcepts) ? data.keyConcepts : [],
        formulasOrExamples: Array.isArray(data.formulasOrExamples)
          ? data.formulasOrExamples
          : [],
        flashcards: Array.isArray(data.flashcards) ? data.flashcards : [],
      };

      onAddNote(newNote);
      setActiveNoteId(newNote.id);
      setRevealedCards({});
      setTopic('');
      onToggleGenerator(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate study notes.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {showGenerator && (
        <form
          onSubmit={handleGenerate}
          className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-electric-violet dark:border-dark-primary p-5 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end"
        >
          <label className="sm:col-span-2 flex flex-col gap-1.5">
            <span className="text-label-md font-label">Topic to Summarize</span>
            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Deadlock Prevention & Banker's Algorithm"
              className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-body-md focus:outline-none focus:ring-2 focus:ring-electric-violet"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-label-md font-label">Subject</span>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value as SubjectName)}
              className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-body-md"
            >
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-center gap-2">
            <select
              aria-label="Note depth"
              value={depth}
              onChange={(e) => setDepth(e.target.value)}
              className="flex-1 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-body-md"
            >
              {DEPTH_OPTIONS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={isGenerating}
              className="px-4 py-2 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md hover:opacity-90 disabled:opacity-60 whitespace-nowrap"
            >
              {isGenerating ? 'Generating...' : 'Create'}
            </button>
          </div>
          {error && (
            <p className="sm:col-span-4 text-body-sm text-light-error dark:text-dark-error">
              {error}
            </p>
          )}
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Saved Notes Library */}
        <aside className="lg:col-span-4 flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-title text-title-md">Saved Notes ({notes.length})</h2>
            <button
              type="button"
              onClick={() => onToggleGenerator(!showGenerator)}
              className="text-label-md font-label text-electric-violet dark:text-dark-primary hover:underline"
            >
              {showGenerator ? 'Hide form' : 'Generate new'}
            </button>
          </div>

          {notes.map((note) => {
            const isSelected = activeNote?.id === note.id;
            return (
              <button
                key={note.id}
                type="button"
                onClick={() => {
                  setActiveNoteId(note.id);
                  setRevealedCards({});
                }}
                className={`rounded-lg p-4 text-left border transition-colors duration-state-change flex flex-col gap-1.5 ${
                  isSelected
                    ? 'bg-light-surface-container dark:bg-dark-surface-container border-electric-violet dark:border-dark-primary'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant hover:border-electric-violet/40'
                }`}
              >
                <div className="text-body-md font-medium">{note.title}</div>
                <div className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {note.subject} · {note.depth} · {note.createdAt}
                </div>
              </button>
            );
          })}
        </aside>

        {/* Active Note Viewer */}
        <section className="lg:col-span-8">
          {activeNote ? (
            <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
                <div className="flex flex-col gap-1">
                  <div className="text-body-sm text-cyan-highlight">
                    {activeNote.subject} · {activeNote.depth} · {activeNote.createdAt}
                  </div>
                  <h2 className="font-headline text-headline-md">{activeNote.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onAddRevisionTask(`Revise: ${activeNote.title}`, activeNote.subject);
                    setAddedToPlannerId(activeNote.id);
                  }}
                  className="px-3.5 py-2 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:border-electric-violet whitespace-nowrap shrink-0"
                >
                  {addedToPlannerId === activeNote.id
                    ? 'Added to Planner'
                    : 'Schedule Revision'}
                </button>
              </div>

              <div className="flex flex-col gap-2">
                <h3 className="font-title text-title-md">Summary</h3>
                <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                  {activeNote.summary}
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <h3 className="font-title text-title-md">Key Concepts</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeNote.keyConcepts.map((kc, idx) => (
                    <div
                      key={idx}
                      className="rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-1.5"
                    >
                      <div className="text-body-md font-medium">{kc.heading}</div>
                      <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {kc.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {activeNote.formulasOrExamples.length > 0 && (
                <div className="flex flex-col gap-2.5">
                  <h3 className="font-title text-title-md">Formulas &amp; Worked Examples</h3>
                  <ul className="flex flex-col gap-2">
                    {activeNote.formulasOrExamples.map((ex, idx) => (
                      <li
                        key={idx}
                        className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-4 py-3 font-mono text-body-sm"
                      >
                        {ex}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeNote.flashcards.length > 0 && (
                <div className="flex flex-col gap-3">
                  <h3 className="font-title text-title-md">Active Recall Flashcards</h3>
                  <div className="flex flex-col gap-2.5">
                    {activeNote.flashcards.map((card, idx) => {
                      const revealed = Boolean(revealedCards[idx]);
                      return (
                        <div
                          key={idx}
                          className="rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-2"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="text-body-md font-medium">{card.question}</div>
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedCards((prev) => ({
                                  ...prev,
                                  [idx]: !prev[idx],
                                }))
                              }
                              className="text-label-md font-label text-electric-violet dark:text-dark-primary whitespace-nowrap shrink-0"
                            >
                              {revealed ? 'Hide answer' : 'Reveal answer'}
                            </button>
                          </div>
                          {revealed && (
                            <p className="text-body-sm text-cyan-highlight pt-1 border-t border-light-outline-variant dark:border-dark-outline-variant">
                              {card.answer}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </article>
          ) : (
            <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-8 text-center">
              Select or generate a study note to begin.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
