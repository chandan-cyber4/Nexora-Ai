import { FormEvent, useState } from 'react';
import { QuizSession, SubjectName } from '../types/study';

interface QuizStudioViewProps {
  initialQuiz: QuizSession;
  showGenerator: boolean;
  onToggleGenerator: (open?: boolean) => void;
  onQuizComplete?: (score: number, total: number, subject: SubjectName) => void;
}

const SUBJECTS: SubjectName[] = [
  'Computer Science',
  'Mathematics',
  'Physics',
  'English',
];

const DIFFICULTIES = ['Foundational', 'Intermediate', 'Exam Level'];

export function QuizStudioView({
  initialQuiz,
  showGenerator,
  onToggleGenerator,
  onQuizComplete,
}: QuizStudioViewProps) {
  const [quiz, setQuiz] = useState<QuizSession>(initialQuiz);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  // Generator state
  const [topic, setTopic] = useState('');
  const [subject, setSubject] = useState<SubjectName>('Computer Science');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [count, setCount] = useState(5);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const questions = quiz.questions;
  const activeQuestion = questions[currentIdx];
  const selectedOption = answers[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const score = questions.reduce(
    (acc, q, i) => (answers[i] === q.correctIndex ? acc + 1 : acc),
    0
  );

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || isGenerating) return;
    setIsGenerating(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic.trim(),
          subject,
          difficulty,
          count,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate quiz.');
      }

      setQuiz({
        id: `quiz-${Date.now()}`,
        quizTitle: data.quizTitle || `${topic.trim()} Quiz`,
        subject,
        difficulty,
        questions: Array.isArray(data.questions) ? data.questions : [],
      });
      setCurrentIdx(0);
      setAnswers({});
      setSubmitted(false);
      setTopic('');
      onToggleGenerator(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate quiz.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFinish = () => {
    setSubmitted(true);
    onQuizComplete?.(score, questions.length, quiz.subject);
  };

  const handleRetake = () => {
    setAnswers({});
    setCurrentIdx(0);
    setSubmitted(false);
  };

  return (
    <div className="flex flex-col gap-6">
      {showGenerator && (
        <form
          onSubmit={handleGenerate}
          className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-electric-violet dark:border-dark-primary p-5 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end"
        >
          <label className="sm:col-span-2 flex flex-col gap-1.5">
            <span className="text-label-md font-label">Quiz Topic</span>
            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Memory Allocation & Pointers in C"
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
              aria-label="Difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="flex-1 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-2 py-2 text-body-md"
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <select
              aria-label="Number of questions"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-2 py-2 text-body-md"
            >
              <option value={4}>4 Qs</option>
              <option value={5}>5 Qs</option>
              <option value={6}>6 Qs</option>
            </select>
            <button
              type="submit"
              disabled={isGenerating}
              className="px-4 py-2 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md hover:opacity-90 disabled:opacity-60 whitespace-nowrap"
            >
              {isGenerating ? 'Building...' : 'Start'}
            </button>
          </div>
          {error && (
            <p className="sm:col-span-4 text-body-sm text-light-error dark:text-dark-error">
              {error}
            </p>
          )}
        </form>
      )}

      {/* Quiz Header & Progress */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <div className="text-body-sm text-cyan-highlight">
            {quiz.subject} · {quiz.difficulty}
          </div>
          <h2 className="font-headline text-headline-sm">{quiz.quizTitle}</h2>
        </div>

        <div className="flex items-center gap-3 min-w-[220px]">
          <span className="text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Answered
          </span>
          <div className="flex-1 h-2.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
            <div
              className="h-full bg-cyan-highlight transition-all duration-surface-enter"
              style={{
                width: `${questions.length ? Math.round((answeredCount / questions.length) * 100) : 0}%`,
              }}
            />
          </div>
          <span className="font-mono text-label-md tabular-nums">
            {answeredCount} / {questions.length}
          </span>
        </div>
      </section>

      {submitted ? (
        <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
            <div>
              <span className="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Quiz Complete
              </span>
              <h3 className="font-headline text-headline-lg font-mono tabular-nums">
                {score} / {questions.length} Correct
              </h3>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleRetake}
                className="px-4 py-2 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
              >
                Retake Quiz
              </button>
              <button
                type="button"
                onClick={() => onToggleGenerator(true)}
                className="px-4 py-2 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md"
              >
                Generate New Quiz
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            {questions.map((q, i) => {
              const userPick = answers[i];
              const isCorrect = userPick === q.correctIndex;
              return (
                <div
                  key={i}
                  className="rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="text-body-md font-medium">
                      {i + 1}. {q.question}
                    </div>
                    <span
                      className={`font-label text-label-sm shrink-0 ${
                        isCorrect ? 'text-success' : 'text-warning'
                      }`}
                    >
                      {isCorrect ? 'Correct' : 'Review'}
                    </span>
                  </div>
                  <div className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Correct answer: <span className="text-light-on-surface dark:text-dark-on-surface font-medium">{q.options[q.correctIndex]}</span>
                  </div>
                  <p className="text-body-sm text-cyan-highlight">{q.explanation}</p>
                </div>
              );
            })}
          </div>
        </article>
      ) : activeQuestion ? (
        <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <span className="font-mono text-label-md text-cyan-highlight tabular-nums">
              Question {currentIdx + 1} of {questions.length}
            </span>
            <div className="flex items-center gap-1.5">
              {questions.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Jump to question ${idx + 1}`}
                  onClick={() => setCurrentIdx(idx)}
                  className={`w-7 h-7 rounded-sm font-mono text-label-sm tabular-nums ${
                    idx === currentIdx
                      ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                      : answers[idx] !== undefined
                      ? 'bg-cyan-highlight/20 text-cyan-highlight'
                      : 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>

          <h3 className="font-title text-title-lg leading-snug">
            {activeQuestion.question}
          </h3>

          <div className="flex flex-col gap-3">
            {activeQuestion.options.map((opt, optIdx) => {
              const isPicked = selectedOption === optIdx;
              const letters = ['A', 'B', 'C', 'D'];
              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() =>
                    setAnswers((prev) => ({
                      ...prev,
                      [currentIdx]: optIdx,
                    }))
                  }
                  className={`rounded-md p-4 text-left border transition-colors duration-state-change flex items-center gap-3.5 ${
                    isPicked
                      ? 'bg-light-primary-container/15 dark:bg-dark-primary-container/25 border-electric-violet dark:border-dark-primary'
                      : 'bg-light-surface-container dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant hover:border-electric-violet/50'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-sm flex items-center justify-center font-mono text-label-md shrink-0 ${
                      isPicked
                        ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                        : 'bg-light-surface-container-high dark:bg-dark-surface-container-high'
                    }`}
                  >
                    {letters[optIdx] || optIdx + 1}
                  </span>
                  <span className="text-body-md">{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="px-4 py-2 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md disabled:opacity-40"
            >
              Previous
            </button>

            <div className="flex items-center gap-2.5">
              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="px-4 py-2 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md"
                >
                  Next Question
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinish}
                  className="px-4 py-2 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md"
                >
                  Submit Quiz
                </button>
              )}
            </div>
          </div>
        </article>
      ) : null}
    </div>
  );
}
