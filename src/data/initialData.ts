import {
  AssignmentItem,
  ChatMessage,
  QuizSession,
  StudyNote,
  StudyTask,
  UserProfile,
} from '../types/study';

export const AARAV_AVATAR_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrA96mbE0hu1T9ZoKpX2AOXz-bOx5xp1uKYHwKjpF6nNAQqF0eSo21tojZl_Rf7Mt4k2pUojzkGATArwMzHaD13RSuwzA5VWeQEHiAxg-UGjDzFYs_jTyULJm6UDGbMM-1r55ONRcoNwwD9HiPTR8DD9hYVnl5Ns7_MBjIBylUs8IyL6g-SoFHxzR958edfPvpuA7XhQLCrL8qJexZLdH1K3gFsDxQz_zawsNRDjcGIVczi2LKAQgQ';

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: 'Aarav Sharma',
  program: 'B.Tech CSE · Sem 5',
  avatarUrl: AARAV_AVATAR_URL,
  dailyGoalHours: 5,
  pomodoroMinutes: 25,
  streakDays: 14,
};

export const INITIAL_TASKS: StudyTask[] = [
  {
    id: 'task-1',
    title: 'Linear Algebra — Characteristic Polynomials',
    subject: 'Mathematics',
    dueLabel: 'Due Today, 11:00 AM',
    day: 6,
    priority: 'High',
    completed: true,
    durationMinutes: 60,
  },
  {
    id: 'task-2',
    title: 'C Arrays & Dynamic Memory Lab',
    subject: 'Computer Science',
    dueLabel: 'Due Today, 2:00 PM',
    day: 6,
    priority: 'Medium',
    completed: true,
    durationMinutes: 45,
  },
  {
    id: 'task-3',
    title: 'Graphene CVD Synthesis Notes',
    subject: 'Physics',
    dueLabel: 'Due Today, 6:00 PM',
    day: 6,
    priority: 'High',
    completed: false,
    durationMinutes: 50,
  },
  {
    id: 'task-4',
    title: 'English Lab — 5-min Speaking Practice',
    subject: 'English',
    dueLabel: 'Due Tonight, 9:00 PM',
    day: 6,
    priority: 'Low',
    completed: false,
    durationMinutes: 20,
  },
  {
    id: 'task-5',
    title: 'DBMS 3NF & BCNF Schema Decomposition',
    subject: 'Computer Science',
    dueLabel: 'Dec 7, 10:00 AM',
    day: 7,
    priority: 'High',
    completed: false,
    durationMinutes: 75,
  },
  {
    id: 'task-6',
    title: 'Eigenvalues & Diagonalization Problem Set',
    subject: 'Mathematics',
    dueLabel: 'Dec 8, 4:00 PM',
    day: 8,
    priority: 'Medium',
    completed: false,
    durationMinutes: 60,
  },
  {
    id: 'task-7',
    title: 'Operating Systems — Banker’s Algorithm Trace',
    subject: 'Computer Science',
    dueLabel: 'Dec 9, 3:00 PM',
    day: 9,
    priority: 'High',
    completed: false,
    durationMinutes: 45,
  },
  {
    id: 'task-8',
    title: 'Linear Algebra Final Revision Sheet',
    subject: 'Mathematics',
    dueLabel: 'Dec 10, 7:30 AM',
    day: 10,
    priority: 'High',
    completed: false,
    durationMinutes: 40,
  },
];

export const INITIAL_ASSIGNMENTS: AssignmentItem[] = [
  {
    id: 'assign-1',
    title: 'DBMS Normalization Lab',
    locationOrPortal: 'Submission Portal',
    dateLabel: 'Dec 7',
    day: 7,
    accent: 'warning',
    subject: 'Computer Science',
  },
  {
    id: 'assign-2',
    title: 'Linear Algebra Midterm',
    locationOrPortal: 'Hall B · 9:00 AM',
    dateLabel: 'Dec 10',
    day: 10,
    accent: 'cyan',
    subject: 'Mathematics',
  },
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    role: 'model',
    text: 'Welcome back, Aarav. You have 2 remaining tasks today (Graphene CVD Synthesis Notes and English Speaking Practice) and a DBMS Normalization Lab due tomorrow. Which topic should we break down?',
    timestamp: '06:05 AM',
    subject: 'General',
  },
];

export const INITIAL_NOTES: StudyNote[] = [
  {
    id: 'note-1',
    title: 'DBMS Normalization: 1NF to BCNF',
    subject: 'Computer Science',
    depth: 'Exam Prep',
    createdAt: 'Dec 6, 2026',
    summary:
      'Normalization eliminates insertion, update, and deletion anomalies by decomposing relations using functional dependencies while preserving lossless joins.',
    keyConcepts: [
      {
        heading: 'Second Normal Form (2NF)',
        detail: 'Requires 1NF plus zero partial dependencies where a non-prime attribute depends on only part of a candidate key.',
      },
      {
        heading: 'Third Normal Form (3NF)',
        detail: 'Eliminates transitive dependencies: for every non-trivial FD X → A, either X is a superkey or A is a prime attribute.',
      },
      {
        heading: 'Boyce-Codd Normal Form (BCNF)',
        detail: 'Stricter than 3NF: for every non-trivial FD X → A, X must be a superkey. Guarantees zero redundancy from FDs.',
      },
      {
        heading: 'Lossless Join Property',
        detail: 'Decomposing R into R1 and R2 is lossless if (R1 ∩ R2) → R1 or (R1 ∩ R2) → R2 holds in F+.',
      },
    ],
    formulasOrExamples: [
      'Example: R(A, B, C) with AB → C and C → B is in 3NF (B is prime) but violates BCNF because C is not a superkey.',
      'Lossless test: R1(A,C) ∩ R2(B,C) = {C}; since C → B, joining R1 ⋈ R2 reconstructs R without spurious tuples.',
    ],
    flashcards: [
      {
        question: 'When can a relation be in 3NF but NOT in BCNF?',
        answer: 'When a non-superkey determines a prime attribute (part of a candidate key).',
      },
      {
        question: 'Does BCNF always preserve every functional dependency?',
        answer: 'No. 3NF always allows lossless-join and dependency-preserving decomposition, whereas BCNF may sacrifice dependency preservation.',
      },
      {
        question: 'What is the minimum requirement for 1NF?',
        answer: 'All attribute domains must contain only atomic (indivisible) values with no repeating groups.',
      },
    ],
  },
  {
    id: 'note-2',
    title: 'Characteristic Polynomials & Eigenvalues',
    subject: 'Mathematics',
    depth: 'Core Intuition',
    createdAt: 'Dec 5, 2026',
    summary:
      'For any n×n matrix A, eigenvalues are roots of det(A − λI) = 0, encoding scaling factors along invariant directions.',
    keyConcepts: [
      {
        heading: 'Characteristic Equation',
        detail: 'p(λ) = det(A − λI) = 0 yields an n-degree polynomial whose roots are the eigenvalues of A.',
      },
      {
        heading: 'Trace & Determinant Identities',
        detail: 'Sum of eigenvalues equals tr(A), and product of eigenvalues equals det(A).',
      },
    ],
    formulasOrExamples: [
      'For 2×2 matrix A: p(λ) = λ² − tr(A)·λ + det(A) = 0.',
      'Cayley-Hamilton Theorem: Every square matrix satisfies its own characteristic equation p(A) = 0.',
    ],
    flashcards: [
      {
        question: 'If λ = 0 is an eigenvalue of A, what does that imply about A?',
        answer: 'det(A) = 0, so A is singular (non-invertible) and has a non-trivial null space.',
      },
    ],
  },
];

export const INITIAL_QUIZ: QuizSession = {
  id: 'quiz-1',
  quizTitle: 'Linear Algebra & DBMS Readiness Check',
  subject: 'Mathematics',
  difficulty: 'Intermediate',
  questions: [
    {
      question: 'For a 2×2 matrix A with trace 7 and determinant 10, what are its eigenvalues?',
      options: ['2 and 5', '3 and 4', '1 and 10', '-2 and -5'],
      correctIndex: 0,
      explanation: 'The characteristic polynomial is λ² − 7λ + 10 = (λ − 2)(λ − 5) = 0, giving eigenvalues 2 and 5.',
    },
    {
      question: 'Which normal form strictly requires that for every non-trivial functional dependency X → Y, X must be a superkey?',
      options: ['First Normal Form (1NF)', 'Second Normal Form (2NF)', 'Third Normal Form (3NF)', 'Boyce-Codd Normal Form (BCNF)'],
      correctIndex: 3,
      explanation: 'BCNF removes the 3NF exception for prime attributes, requiring the determinant X to always be a superkey.',
    },
    {
      question: 'In C, which function allocates memory for an array and initializes all bytes to zero?',
      options: ['malloc()', 'calloc()', 'realloc()', 'free()'],
      correctIndex: 1,
      explanation: 'calloc(num, size) allocates memory for an array of elements and zero-initializes every byte.',
    },
    {
      question: 'In Graphene CVD synthesis, which gas commonly acts as the carbon precursor on copper foil substrates?',
      options: ['Argon (Ar)', 'Methane (CH4)', 'Nitrogen (N2)', 'Helium (He)'],
      correctIndex: 1,
      explanation: 'Methane (CH4) thermally decomposes on catalytic copper surfaces around 1000 °C to grow monolayer graphene.',
    },
  ],
};

export const WEEKLY_STUDY_HOURS = [
  { day: 'Mon', hours: 4.2, target: 5 },
  { day: 'Tue', hours: 5.1, target: 5 },
  { day: 'Wed', hours: 3.8, target: 5 },
  { day: 'Thu', hours: 4.9, target: 5 },
  { day: 'Fri', hours: 5.4, target: 5 },
  { day: 'Sat', hours: 4.5, target: 5 },
  { day: 'Sun', hours: 2.6, target: 5 },
];

export const SUBJECT_DISTRIBUTION = [
  { subject: 'Computer Science', hours: 11.4, share: 37 },
  { subject: 'Mathematics', hours: 8.6, share: 28 },
  { subject: 'Physics', hours: 6.2, share: 20 },
  { subject: 'English', hours: 4.3, share: 15 },
];
