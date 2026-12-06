import { useEffect, useState } from 'react';
import {
  AssignmentItem,
  NavRoute,
  StudyNote,
  StudyTask,
  UserProfile,
} from '../types/study';
import { SUBJECT_DISTRIBUTION } from '../data/initialData';

interface OverviewViewProps {
  profile: UserProfile;
  tasks: StudyTask[];
  assignments: AssignmentItem[];
  notes: StudyNote[];
  onToggleTask: (taskId: string) => void;
  onNavigate: (route: NavRoute) => void;
  onAskAssistant: (prompt: string) => void;
}

export function OverviewView({
  profile,
  tasks,
  assignments,
  notes,
  onToggleTask,
  onNavigate,
  onAskAssistant,
}: OverviewViewProps) {
  const todayTasks = tasks.filter((t) => t.day === 6);
  const completedToday = todayTasks.filter((t) => t.completed).length;
  const [quickPrompt, setQuickPrompt] = useState('');

  // Interactive Focus Timer
  const initialSeconds = profile.pomodoroMinutes * 60;
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    setSecondsLeft(profile.pomodoroMinutes * 60);
    setTimerRunning(false);
  }, [profile.pomodoroMinutes]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="flex flex-col gap-6">
      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-1.5">
          <span className="text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Today&apos;s Tasks
          </span>
          <div className="font-headline text-headline-md font-mono tabular-nums">
            {completedToday} / {todayTasks.length}
          </div>
          <span className="text-body-sm text-cyan-highlight">
            December 6 · Week 49
          </span>
        </article>

        <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-1.5">
          <span className="text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Study Streak
          </span>
          <div className="font-headline text-headline-md font-mono tabular-nums">
            {profile.streakDays} days
          </div>
          <span className="text-body-sm text-success">
            Daily goal: {profile.dailyGoalHours} hrs
          </span>
        </article>

        <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-1.5">
          <span className="text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Next Deadline
          </span>
          <div className="font-headline text-headline-md font-mono tabular-nums">
            {assignments[0]?.dateLabel || 'None'}
          </div>
          <span className="text-body-sm text-warning truncate">
            {assignments[0]?.title || 'All clear'}
          </span>
        </article>

        <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-1.5">
          <span className="text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Saved AI Notes
          </span>
          <div className="font-headline text-headline-md font-mono tabular-nums">
            {notes.length}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('notes')}
            className="text-left text-body-sm text-electric-violet dark:text-dark-primary hover:underline"
          >
            Open notes library
          </button>
        </article>
      </section>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Today's Study Queue */}
          <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-title text-title-lg">Today&apos;s Study Queue</h2>
              <button
                type="button"
                onClick={() => onNavigate('planner')}
                className="text-label-md font-label text-electric-violet dark:text-dark-primary hover:underline whitespace-nowrap"
              >
                Manage in Planner
              </button>
            </div>

            <div className="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {todayTasks.map((task) => (
                <label
                  key={task.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => onToggleTask(task.id)}
                      className="w-4 h-4 rounded border-light-outline-variant dark:border-dark-outline-variant accent-[#7C3AED] shrink-0"
                    />
                    <div className="min-w-0">
                      <div
                        className={`text-body-md font-medium truncate ${
                          task.completed
                            ? 'line-through text-light-on-surface-variant dark:text-dark-on-surface-variant'
                            : ''
                        }`}
                      >
                        {task.title}
                      </div>
                      <div className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {task.subject} · {task.dueLabel}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono text-label-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                    {task.durationMinutes || 45}m
                  </span>
                </label>
              ))}
            </div>
          </article>

          {/* Quick AI Tutor Prompt */}
          <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-3">
            <h2 className="font-title text-title-lg">Quick Ask AI Assistant</h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Ask a question about today&apos;s coursework and jump directly into a guided study session.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!quickPrompt.trim()) return;
                onAskAssistant(quickPrompt.trim());
                setQuickPrompt('');
              }}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                value={quickPrompt}
                onChange={(e) => setQuickPrompt(e.target.value)}
                placeholder="e.g. Walk me through Graphene CVD reaction stages"
                className="flex-1 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-body-md focus:outline-none focus:ring-2 focus:ring-electric-violet"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md hover:opacity-90 whitespace-nowrap shrink-0"
              >
                Ask AI
              </button>
            </form>
          </article>
        </div>

        <aside className="lg:col-span-5 flex flex-col gap-6">
          {/* Focus Session Timer */}
          <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-lg">Focus Timer</h2>
              <span className="font-mono text-label-sm text-cyan-highlight tabular-nums">
                {profile.pomodoroMinutes} min block
              </span>
            </div>
            <div className="font-mono text-headline-lg tabular-nums tracking-tight">
              {mins}:{secs}
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="px-4 py-2 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md hover:opacity-90 whitespace-nowrap"
              >
                {timerRunning ? 'Pause' : 'Start Focus'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(profile.pomodoroMinutes * 60);
                }}
                className="px-4 py-2 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:opacity-90 whitespace-nowrap"
              >
                Reset
              </button>
            </div>
          </article>

          {/* Subject Weekly Balance */}
          <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-lg">Weekly Subject Mix</h2>
              <button
                type="button"
                onClick={() => onNavigate('analytics')}
                className="text-label-md font-label text-electric-violet dark:text-dark-primary hover:underline"
              >
                Full analytics
              </button>
            </div>
            <div className="flex flex-col gap-3">
              {SUBJECT_DISTRIBUTION.map((item) => (
                <div key={item.subject} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-body-sm">
                    <span>{item.subject}</span>
                    <span className="font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {item.hours}h · {item.share}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
                    <div
                      className="h-full bg-electric-violet dark:bg-dark-primary"
                      style={{ width: `${item.share}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </article>
        </aside>
      </div>
    </div>
  );
}
