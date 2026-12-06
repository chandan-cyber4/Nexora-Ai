import { FormEvent, useMemo, useState } from 'react';
import {
  AssignmentItem,
  PriorityLevel,
  StudyTask,
  SubjectName,
} from '../types/study';

interface StudyPlannerViewProps {
  tasks: StudyTask[];
  assignments: AssignmentItem[];
  showAddForm: boolean;
  onToggleAddForm: (open?: boolean) => void;
  onToggleTask: (taskId: string) => void;
  onAddTask: (task: Omit<StudyTask, 'id'>) => void;
  onDeleteTask: (taskId: string) => void;
  onAddAssignment: (assignment: Omit<AssignmentItem, 'id'>) => void;
}

const SUBJECT_OPTIONS: SubjectName[] = [
  'Computer Science',
  'Mathematics',
  'Physics',
  'English',
];

const PRIORITY_BADGE_MAP: Record<PriorityLevel, string> = {
  High: 'bg-warning/15 text-warning',
  Medium:
    'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface',
  Low: 'bg-success/15 text-success',
};

const WEEK_ROWS: Array<{
  weekLabel: string;
  days: Array<{ day: number; inMonth: boolean }>;
}> = [
  {
    weekLabel: 'Week 49',
    days: [
      { day: 29, inMonth: false },
      { day: 30, inMonth: false },
      { day: 1, inMonth: true },
      { day: 2, inMonth: true },
      { day: 3, inMonth: true },
      { day: 4, inMonth: true },
      { day: 5, inMonth: true },
      { day: 6, inMonth: true },
      { day: 7, inMonth: true },
      { day: 8, inMonth: true },
      { day: 9, inMonth: true },
      { day: 10, inMonth: true },
      { day: 11, inMonth: true },
      { day: 12, inMonth: true },
    ],
  },
  {
    weekLabel: 'Week 50–51',
    days: [
      { day: 13, inMonth: true },
      { day: 14, inMonth: true },
      { day: 15, inMonth: true },
      { day: 16, inMonth: true },
      { day: 17, inMonth: true },
      { day: 18, inMonth: true },
      { day: 19, inMonth: true },
      { day: 20, inMonth: true },
      { day: 21, inMonth: true },
      { day: 22, inMonth: true },
      { day: 23, inMonth: true },
      { day: 24, inMonth: true },
      { day: 25, inMonth: true },
      { day: 26, inMonth: true },
    ],
  },
];

export function StudyPlannerView({
  tasks,
  assignments,
  showAddForm,
  onToggleAddForm,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onAddAssignment,
}: StudyPlannerViewProps) {
  const [viewMode, setViewMode] = useState<'daily' | 'weekly'>('daily');
  const [selectedDay, setSelectedDay] = useState<number>(6);
  const [calendarPage, setCalendarPage] = useState<number>(0);

  // Manual task form
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState<SubjectName>('Computer Science');
  const [newPriority, setNewPriority] = useState<PriorityLevel>('High');

  // AI Plan generator state
  const [aiGoal, setAiGoal] = useState('');
  const [aiHours, setAiHours] = useState(3);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [showAiBuilder, setShowAiBuilder] = useState(false);

  // Inline add assignment state
  const [showAddAssignment, setShowAddAssignment] = useState(false);
  const [assignTitle, setAssignTitle] = useState('');
  const [assignPortal, setAssignPortal] = useState('');
  const [assignDay, setAssignDay] = useState(11);

  const visibleTasks = useMemo(() => {
    if (viewMode === 'weekly') {
      return [...tasks].sort((a, b) => a.day - b.day);
    }
    return tasks.filter((t) => t.day === selectedDay);
  }, [tasks, viewMode, selectedDay]);

  const completedCount = visibleTasks.filter((t) => t.completed).length;
  const totalCount = visibleTasks.length;
  const progressPct = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;

    const dueLabel =
      selectedDay === 6
        ? 'Scheduled Today'
        : `Scheduled Dec ${selectedDay}`;

    onAddTask({
      title: trimmed,
      subject: newSubject,
      dueLabel,
      day: selectedDay,
      priority: newPriority,
      completed: false,
      durationMinutes: 45,
    });
    setNewTitle('');
    onToggleAddForm(false);
  };

  const handleAiPlanSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!aiGoal.trim()) return;
    setAiGenerating(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal: aiGoal.trim(),
          subject: newSubject,
          availableHours: aiHours,
          day: selectedDay,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to generate study plan.');
      }
      const generated: Array<{
        title: string;
        subject: string;
        dueLabel: string;
        priority: string;
        durationMinutes?: number;
      }> = Array.isArray(data.tasks) ? data.tasks : [];

      for (const item of generated.reverse()) {
        const validSubject = SUBJECT_OPTIONS.includes(item.subject as SubjectName)
          ? (item.subject as SubjectName)
          : newSubject;
        const validPriority: PriorityLevel =
          item.priority === 'High' || item.priority === 'Medium' || item.priority === 'Low'
            ? item.priority
            : 'Medium';

        onAddTask({
          title: item.title,
          subject: validSubject,
          dueLabel: item.dueLabel || `Dec ${selectedDay}`,
          day: selectedDay,
          priority: validPriority,
          completed: false,
          durationMinutes: item.durationMinutes || 45,
        });
      }
      setAiGoal('');
      setShowAiBuilder(false);
      onToggleAddForm(false);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Failed to generate AI plan.');
    } finally {
      setAiGenerating(false);
    }
  };

  const handleAssignmentSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!assignTitle.trim()) return;
    onAddAssignment({
      title: assignTitle.trim(),
      locationOrPortal: assignPortal.trim() || 'Submission Portal',
      dateLabel: `Dec ${assignDay}`,
      day: assignDay,
      accent: assignDay <= 8 ? 'warning' : 'cyan',
      subject: newSubject,
    });
    setAssignTitle('');
    setAssignPortal('');
    setShowAddAssignment(false);
  };

  const activeCalendarWindow = WEEK_ROWS[calendarPage];

  return (
    <div className="flex flex-col gap-6">
      {/* Top Controls: Tabs + Progress Bar */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div
            role="tablist"
            aria-label="Planner views"
            className="inline-flex p-1 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant gap-1 self-start"
          >
            <button
              role="tab"
              type="button"
              aria-selected={viewMode === 'daily'}
              onClick={() => setViewMode('daily')}
              className={`px-4 py-1.5 rounded-sm font-label text-label-lg transition-colors duration-state-change whitespace-nowrap ${
                viewMode === 'daily'
                  ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              Daily
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={viewMode === 'weekly'}
              onClick={() => setViewMode('weekly')}
              className={`px-4 py-1.5 rounded-sm font-label text-label-lg transition-colors duration-state-change whitespace-nowrap ${
                viewMode === 'weekly'
                  ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              Weekly
            </button>
          </div>

          {viewMode === 'daily' && selectedDay !== 6 && (
            <button
              type="button"
              onClick={() => setSelectedDay(6)}
              className="px-3 py-1.5 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface whitespace-nowrap"
            >
              Dec {selectedDay} · Jump to Today
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 min-w-[240px]">
          <span className="text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Progress
          </span>
          <div className="flex-1 h-2.5 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high overflow-hidden">
            <div
              className="h-full bg-cyan-highlight transition-all duration-surface-enter"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="font-mono text-label-md tabular-nums">
            {completedCount} / {totalCount}
          </span>
        </div>
      </section>

      {/* Inline Add Task Form */}
      {showAddForm && (
        <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-electric-violet dark:border-dark-primary p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4 border-b border-light-outline-variant dark:border-dark-outline-variant pb-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAiBuilder(false)}
                className={`px-3 py-1.5 rounded-sm font-label text-label-md whitespace-nowrap ${
                  !showAiBuilder
                    ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                Manual Task
              </button>
              <button
                type="button"
                onClick={() => setShowAiBuilder(true)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-label text-label-md whitespace-nowrap ${
                  showAiBuilder
                    ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
                <span>AI Schedule Builder</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => onToggleAddForm(false)}
              aria-label="Close add task form"
              className="text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          {!showAiBuilder ? (
            <form
              onSubmit={handleManualSubmit}
              className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end"
            >
              <label className="sm:col-span-2 flex flex-col gap-1.5">
                <span className="text-label-md font-label">Task Title</span>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Revise Operating Systems Deadlocks"
                  className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-body-md focus:outline-none focus:ring-2 focus:ring-electric-violet"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-label-md font-label">Subject</span>
                <select
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value as SubjectName)}
                  className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-body-md focus:outline-none focus:ring-2 focus:ring-electric-violet"
                >
                  {SUBJECT_OPTIONS.map((subj) => (
                    <option key={subj} value={subj}>
                      {subj}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex items-center gap-2">
                <select
                  aria-label="Priority"
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as PriorityLevel)}
                  className="flex-1 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-body-md focus:outline-none focus:ring-2 focus:ring-electric-violet"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md hover:opacity-90 whitespace-nowrap"
                >
                  Save
                </button>
              </div>
            </form>
          ) : (
            <form
              onSubmit={handleAiPlanSubmit}
              className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end"
            >
              <label className="sm:col-span-2 flex flex-col gap-1.5">
                <span className="text-label-md font-label">Study Goal for Dec {selectedDay}</span>
                <input
                  type="text"
                  required
                  value={aiGoal}
                  onChange={(e) => setAiGoal(e.target.value)}
                  placeholder="e.g. Master BCNF decomposition and practice 6 SQL problems"
                  className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-body-md focus:outline-none focus:ring-2 focus:ring-electric-violet"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-label-md font-label">Subject</span>
                <select
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value as SubjectName)}
                  className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-body-md focus:outline-none focus:ring-2 focus:ring-electric-violet"
                >
                  {SUBJECT_OPTIONS.map((subj) => (
                    <option key={subj} value={subj}>
                      {subj}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex items-center gap-2">
                <select
                  aria-label="Study hours"
                  value={aiHours}
                  onChange={(e) => setAiHours(Number(e.target.value))}
                  className="flex-1 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-body-md focus:outline-none focus:ring-2 focus:ring-electric-violet"
                >
                  <option value={2}>2 hrs</option>
                  <option value={3}>3 hrs</option>
                  <option value={4}>4 hrs</option>
                  <option value={6}>6 hrs</option>
                </select>
                <button
                  type="submit"
                  disabled={aiGenerating}
                  className="px-4 py-2 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md hover:opacity-90 disabled:opacity-60 whitespace-nowrap"
                >
                  {aiGenerating ? 'Planning...' : 'Generate'}
                </button>
              </div>
              {aiError && (
                <p className="sm:col-span-4 text-body-sm text-light-error dark:text-dark-error">
                  {aiError}
                </p>
              )}
            </form>
          )}
        </div>
      )}

      {/* Main Grid: Task List + Calendar & Upcoming Assignments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Tasks Column */}
        <section className="lg:col-span-7 flex flex-col gap-3" aria-label="Study tasks">
          {visibleTasks.length === 0 ? (
            <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-8 flex flex-col items-center text-center gap-3">
              <span className="material-symbols-outlined text-[32px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                event_available
              </span>
              <div className="flex flex-col gap-1">
                <h2 className="font-title text-title-md">No tasks scheduled for Dec {selectedDay}</h2>
                <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Add a study block or let NEXORA AI split a topic into focused sessions.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleAddForm(true)}
                className="mt-1 px-4 py-2 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md hover:opacity-90"
              >
                Add task for Dec {selectedDay}
              </button>
            </div>
          ) : (
            visibleTasks.map((task) => (
              <div
                key={task.id}
                className="group rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-4 flex items-center justify-between gap-4 transition-colors duration-state-change hover:border-electric-violet/40 dark:hover:border-dark-primary/40"
              >
                <label className="flex items-center gap-3 cursor-pointer flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => onToggleTask(task.id)}
                    className="w-4 h-4 rounded border-light-outline-variant dark:border-dark-outline-variant text-electric-violet focus:ring-electric-violet bg-transparent shrink-0 accent-[#7C3AED]"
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
                    <div className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {task.subject} · {task.dueLabel}
                    </div>
                  </div>
                </label>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`px-2.5 py-1 rounded-full text-label-sm font-label shrink-0 ${PRIORITY_BADGE_MAP[task.priority]}`}
                  >
                    {task.priority}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label={`Remove ${task.title}`}
                    className="opacity-0 group-hover:opacity-100 focus:opacity-100 w-7 h-7 rounded-sm flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error transition-opacity"
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </section>

        {/* Calendar + Upcoming Assignments */}
        <aside className="lg:col-span-5 flex flex-col gap-6">
          <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-title-lg">December 2026</h2>
              <div className="flex items-center gap-2">
                <span className="text-label-sm font-mono text-cyan-highlight">
                  {activeCalendarWindow.weekLabel}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Previous weeks"
                    disabled={calendarPage === 0}
                    onClick={() => setCalendarPage(0)}
                    className="w-7 h-7 rounded-sm flex items-center justify-center hover:bg-light-surface-container dark:hover:bg-dark-surface-container disabled:opacity-35"
                  >
                    <span className="material-symbols-outlined text-[16px]">chevron_left</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Next weeks"
                    disabled={calendarPage === WEEK_ROWS.length - 1}
                    onClick={() => setCalendarPage(1)}
                    className="w-7 h-7 rounded-sm flex items-center justify-center hover:bg-light-surface-container dark:hover:bg-dark-surface-container disabled:opacity-35"
                  >
                    <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center text-label-sm font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span>Su</span>
              <span>Mo</span>
              <span>Tu</span>
              <span>We</span>
              <span>Th</span>
              <span>Fr</span>
              <span>Sa</span>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center font-mono text-body-sm tabular-nums">
              {activeCalendarWindow.days.map((cell, idx) => {
                if (!cell.inMonth) {
                  return (
                    <span
                      key={`prev-${idx}`}
                      className="py-2 text-light-outline dark:text-dark-outline"
                    >
                      {cell.day}
                    </span>
                  );
                }
                const isSelected = selectedDay === cell.day;
                const hasExamHighlight = assignments.some(
                  (a) => a.day === cell.day && cell.day === 10
                );
                return (
                  <button
                    key={cell.day}
                    type="button"
                    onClick={() => {
                      setSelectedDay(cell.day);
                      setViewMode('daily');
                    }}
                    className={`py-2 rounded-md transition-colors duration-state-change ${
                      isSelected
                        ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-semibold'
                        : hasExamHighlight
                        ? 'border border-warning/50 text-warning hover:bg-warning/10'
                        : 'hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                    }`}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>
          </article>

          <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-title-lg">Upcoming Assignments</h2>
              <button
                type="button"
                onClick={() => setShowAddAssignment((v) => !v)}
                aria-label="Add assignment"
                className="w-8 h-8 rounded-md flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {showAddAssignment ? 'close' : 'add'}
                </span>
              </button>
            </div>

            {showAddAssignment && (
              <form
                onSubmit={handleAssignmentSubmit}
                className="pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2.5"
              >
                <input
                  type="text"
                  required
                  value={assignTitle}
                  onChange={(e) => setAssignTitle(e.target.value)}
                  placeholder="Assignment or Exam title"
                  className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-3 py-1.5 text-body-sm"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={assignPortal}
                    onChange={(e) => setAssignPortal(e.target.value)}
                    placeholder="Hall / Portal"
                    className="flex-1 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-3 py-1.5 text-body-sm"
                  />
                  <select
                    aria-label="Due day in December"
                    value={assignDay}
                    onChange={(e) => setAssignDay(Number(e.target.value))}
                    className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-2 py-1.5 text-body-sm"
                  >
                    {Array.from({ length: 20 }, (_, i) => i + 6).map((d) => (
                      <option key={d} value={d}>
                        Dec {d}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-sm whitespace-nowrap"
                  >
                    Add
                  </button>
                </div>
              </form>
            )}

            <div className="flex flex-col">
              {assignments.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedDay(item.day);
                    setViewMode('daily');
                    if (item.day > 12) setCalendarPage(1);
                    else setCalendarPage(0);
                  }}
                  className={`flex items-center justify-between py-2.5 text-left hover:opacity-85 transition-opacity ${
                    idx < assignments.length - 1
                      ? 'border-b border-light-outline-variant dark:border-dark-outline-variant'
                      : ''
                  }`}
                >
                  <div className="min-w-0 pr-3">
                    <div className="text-body-md font-medium truncate">{item.title}</div>
                    <div className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {item.locationOrPortal}
                    </div>
                  </div>
                  <span
                    className={`font-mono text-label-sm tabular-nums shrink-0 ${
                      item.accent === 'warning' ? 'text-warning' : 'text-cyan-highlight'
                    }`}
                  >
                    {item.dateLabel}
                  </span>
                </button>
              ))}
            </div>
          </article>
        </aside>
      </div>
    </div>
  );
}
