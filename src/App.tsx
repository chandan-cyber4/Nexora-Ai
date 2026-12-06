import { useEffect, useState } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { StudyPlannerView } from './components/StudyPlannerView';
import { OverviewView } from './components/OverviewView';
import { AIAssistantView } from './components/AIAssistantView';
import { AINotesView } from './components/AINotesView';
import { QuizStudioView } from './components/QuizStudioView';
import { EnglishLabView } from './components/EnglishLabView';
import { AnalyticsView } from './components/AnalyticsView';
import { SettingsView } from './components/SettingsView';
import {
  DEFAULT_USER_PROFILE,
  INITIAL_ASSIGNMENTS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_NOTES,
  INITIAL_QUIZ,
  INITIAL_TASKS,
} from './data/initialData';
import {
  AssignmentItem,
  ChatMessage,
  NavRoute,
  StudyNote,
  StudyTask,
  SubjectName,
  UserProfile,
} from './types/study';

function readStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<NavRoute>('planner');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('nexora-theme') !== 'light';
    } catch {
      return true;
    }
  });

  const [profile, setProfile] = useState<UserProfile>(() =>
    readStored('nexora-profile', DEFAULT_USER_PROFILE)
  );
  const [tasks, setTasks] = useState<StudyTask[]>(() =>
    readStored('nexora-tasks', INITIAL_TASKS)
  );
  const [assignments, setAssignments] = useState<AssignmentItem[]>(() =>
    readStored('nexora-assignments', INITIAL_ASSIGNMENTS)
  );
  const [notes, setNotes] = useState<StudyNote[]>(() =>
    readStored('nexora-notes', INITIAL_NOTES)
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [pendingAssistantPrompt, setPendingAssistantPrompt] = useState<string | null>(null);

  // Contextual header modal/form toggles
  const [showAddTaskForm, setShowAddTaskForm] = useState(false);
  const [showNoteGenerator, setShowNoteGenerator] = useState(false);
  const [showQuizGenerator, setShowQuizGenerator] = useState(false);
  const [englishPromptIndex, setEnglishPromptIndex] = useState(0);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem('nexora-theme', isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem('nexora-profile', JSON.stringify(profile));
    } catch {
      // Ignore
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem('nexora-tasks', JSON.stringify(tasks));
    } catch {
      // Ignore
    }
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem('nexora-assignments', JSON.stringify(assignments));
    } catch {
      // Ignore
    }
  }, [assignments]);

  useEffect(() => {
    try {
      localStorage.setItem('nexora-notes', JSON.stringify(notes));
    } catch {
      // Ignore
    }
  }, [notes]);

  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleAddTask = (task: Omit<StudyTask, 'id'>) => {
    setTasks((prev) => [{ ...task, id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` }, ...prev]);
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const handleAddAssignment = (assignment: Omit<AssignmentItem, 'id'>) => {
    setAssignments((prev) => [
      ...prev,
      { ...assignment, id: `assign-${Date.now()}` },
    ]);
  };

  const handleResetWorkspace = () => {
    setProfile(DEFAULT_USER_PROFILE);
    setTasks(INITIAL_TASKS);
    setAssignments(INITIAL_ASSIGNMENTS);
    setNotes(INITIAL_NOTES);
    setChatMessages(INITIAL_CHAT_MESSAGES);
  };

  const handleHeaderPrimaryAction = () => {
    switch (activeRoute) {
      case 'planner':
        setShowAddTaskForm((v) => !v);
        break;
      case 'overview':
        setActiveRoute('planner');
        setShowAddTaskForm(true);
        break;
      case 'assistant':
        setChatMessages(INITIAL_CHAT_MESSAGES);
        break;
      case 'notes':
        setShowNoteGenerator((v) => !v);
        break;
      case 'quiz':
        setShowQuizGenerator((v) => !v);
        break;
      case 'english':
        setEnglishPromptIndex((i) => i + 1);
        break;
      case 'analytics':
        setActiveRoute('planner');
        break;
      case 'settings':
        handleResetWorkspace();
        break;
    }
  };

  const englishTask = tasks.find((t) => t.id === 'task-4');

  return (
    <div className="min-h-screen flex bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <Sidebar
        activeRoute={activeRoute}
        onSelectRoute={setActiveRoute}
        profile={profile}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activeRoute={activeRoute}
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onPrimaryAction={handleHeaderPrimaryAction}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeRoute === 'planner' && (
            <StudyPlannerView
              tasks={tasks}
              assignments={assignments}
              showAddForm={showAddTaskForm}
              onToggleAddForm={(open) =>
                setShowAddTaskForm((prev) => (open === undefined ? !prev : open))
              }
              onToggleTask={handleToggleTask}
              onAddTask={handleAddTask}
              onDeleteTask={handleDeleteTask}
              onAddAssignment={handleAddAssignment}
            />
          )}

          {activeRoute === 'overview' && (
            <OverviewView
              profile={profile}
              tasks={tasks}
              assignments={assignments}
              notes={notes}
              onToggleTask={handleToggleTask}
              onNavigate={setActiveRoute}
              onAskAssistant={(prompt) => {
                setPendingAssistantPrompt(prompt);
                setActiveRoute('assistant');
              }}
            />
          )}

          {activeRoute === 'assistant' && (
            <AIAssistantView
              profile={profile}
              messages={chatMessages}
              pendingSeedPrompt={pendingAssistantPrompt}
              onClearSeedPrompt={() => setPendingAssistantPrompt(null)}
              onSendMessage={(msg) => setChatMessages((prev) => [...prev, msg])}
            />
          )}

          {activeRoute === 'notes' && (
            <AINotesView
              notes={notes}
              showGenerator={showNoteGenerator}
              onToggleGenerator={(open) =>
                setShowNoteGenerator((prev) => (open === undefined ? !prev : open))
              }
              onAddNote={(note) => setNotes((prev) => [note, ...prev])}
              onAddRevisionTask={(title: string, subject: SubjectName) => {
                handleAddTask({
                  title,
                  subject,
                  dueLabel: 'Scheduled Today',
                  day: 6,
                  priority: 'Medium',
                  completed: false,
                  durationMinutes: 30,
                });
              }}
            />
          )}

          {activeRoute === 'quiz' && (
            <QuizStudioView
              initialQuiz={INITIAL_QUIZ}
              showGenerator={showQuizGenerator}
              onToggleGenerator={(open) =>
                setShowQuizGenerator((prev) => (open === undefined ? !prev : open))
              }
            />
          )}

          {activeRoute === 'english' && (
            <EnglishLabView
              promptIndex={englishPromptIndex}
              onNextPrompt={() => setEnglishPromptIndex((i) => i + 1)}
              englishTaskCompleted={Boolean(englishTask?.completed)}
              onCompleteEnglishTask={() => {
                if (englishTask && !englishTask.completed) {
                  handleToggleTask(englishTask.id);
                }
              }}
            />
          )}

          {activeRoute === 'analytics' && (
            <AnalyticsView
              tasks={tasks}
              assignments={assignments}
              dailyGoalHours={profile.dailyGoalHours}
            />
          )}

          {activeRoute === 'settings' && (
            <SettingsView
              profile={profile}
              isDark={isDark}
              onSaveProfile={setProfile}
              onSetTheme={setIsDark}
              onResetData={handleResetWorkspace}
            />
          )}
        </main>
      </div>
    </div>
  );
}
