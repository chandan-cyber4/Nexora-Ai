export type NavRoute =
  | 'overview'
  | 'assistant'
  | 'planner'
  | 'notes'
  | 'quiz'
  | 'english'
  | 'analytics'
  | 'settings';

export type SubjectName =
  | 'Computer Science'
  | 'Mathematics'
  | 'Physics'
  | 'English';

export type PriorityLevel = 'High' | 'Medium' | 'Low';

export interface StudyTask {
  id: string;
  title: string;
  subject: SubjectName;
  dueLabel: string;
  day: number; // December 2026 day number (e.g. 6 = Today)
  priority: PriorityLevel;
  completed: boolean;
  durationMinutes?: number;
}

export interface AssignmentItem {
  id: string;
  title: string;
  locationOrPortal: string;
  dateLabel: string;
  day: number;
  accent: 'warning' | 'cyan';
  subject: SubjectName;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  subject?: SubjectName | 'General';
}

export interface StudyNote {
  id: string;
  title: string;
  subject: SubjectName;
  depth: string;
  createdAt: string;
  summary: string;
  keyConcepts: Array<{ heading: string; detail: string }>;
  formulasOrExamples: string[];
  flashcards: Array<{ question: string; answer: string }>;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizSession {
  id: string;
  quizTitle: string;
  subject: SubjectName;
  difficulty: string;
  questions: QuizQuestion[];
}

export interface EnglishEvaluation {
  fluencyScore: number;
  clarityLabel: string;
  strengths: string;
  improvements: string[];
  polishedVersion: string;
}

export interface UserProfile {
  name: string;
  program: string;
  avatarUrl: string;
  dailyGoalHours: number;
  pomodoroMinutes: number;
  streakDays: number;
}
