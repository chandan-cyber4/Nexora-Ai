import { NavRoute } from '../types/study';

interface HeaderProps {
  activeRoute: NavRoute;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
  onPrimaryAction: () => void;
}

const ROUTE_HEADER_META: Record<
  NavRoute,
  { title: string; actionLabel: string; actionIcon: string }
> = {
  overview: {
    title: 'Student Overview',
    actionLabel: 'Open planner',
    actionIcon: 'calendar_month',
  },
  assistant: {
    title: 'AI Study Assistant',
    actionLabel: 'Clear chat',
    actionIcon: 'refresh',
  },
  planner: {
    title: 'Smart Study Planner',
    actionLabel: 'Add task',
    actionIcon: 'add',
  },
  notes: {
    title: 'AI Notes Generator',
    actionLabel: 'New note',
    actionIcon: 'add',
  },
  quiz: {
    title: 'AI Quiz Studio',
    actionLabel: 'New quiz',
    actionIcon: 'quiz',
  },
  english: {
    title: 'English Learning Lab',
    actionLabel: 'New prompt',
    actionIcon: 'auto_awesome',
  },
  analytics: {
    title: 'Study Analytics',
    actionLabel: 'Study planner',
    actionIcon: 'calendar_month',
  },
  settings: {
    title: 'Workspace Settings',
    actionLabel: 'Reset defaults',
    actionIcon: 'restart_alt',
  },
};

export function Header({
  activeRoute,
  isDark,
  onToggleTheme,
  onOpenMobileMenu,
  onPrimaryAction,
}: HeaderProps) {
  const meta = ROUTE_HEADER_META[activeRoute];

  return (
    <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 backdrop-blur-md bg-light-surface/85 dark:bg-dark-surface/85 border-b border-light-outline-variant dark:border-dark-outline-variant">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation"
          className="lg:hidden w-10 h-10 rounded-md flex items-center justify-center bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant shrink-0 hover:opacity-90"
        >
          <span className="material-symbols-outlined text-[20px]">menu</span>
        </button>
        <h1 className="font-headline text-title-lg truncate">{meta.title}</h1>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className="w-10 h-10 rounded-md flex items-center justify-center bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-violet"
        >
          <span className="material-symbols-outlined text-[20px]">
            {isDark ? 'light_mode' : 'dark_mode'}
          </span>
        </button>

        <button
          type="button"
          onClick={onPrimaryAction}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md hover:opacity-90 transition-opacity duration-state-change whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-violet"
        >
          <span className="material-symbols-outlined text-[18px]">{meta.actionIcon}</span>
          <span>{meta.actionLabel}</span>
        </button>
      </div>
    </header>
  );
}
