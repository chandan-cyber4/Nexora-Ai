import { NavRoute, UserProfile } from '../types/study';
import { Avatar } from './Avatar';

interface NavItem {
  id: NavRoute;
  label: string;
  icon: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: 'dashboard' },
  { id: 'assistant', label: 'AI Assistant', icon: 'chat_spark' },
  { id: 'planner', label: 'Study Planner', icon: 'calendar_month' },
  { id: 'notes', label: 'AI Notes', icon: 'description' },
  { id: 'quiz', label: 'Quiz Studio', icon: 'quiz' },
  { id: 'english', label: 'English Lab', icon: 'record_voice_over' },
  { id: 'analytics', label: 'Analytics', icon: 'monitoring' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

interface SidebarProps {
  activeRoute: NavRoute;
  onSelectRoute: (route: NavRoute) => void;
  profile: UserProfile;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeRoute,
  onSelectRoute,
  profile,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleNavigate = (route: NavRoute) => {
    onSelectRoute(route);
    onCloseMobile();
  };

  return (
    <>
      {/* Persistent Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col shrink-0 sticky top-0 h-screen bg-light-surface-container-low dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant justify-between p-4">
        <div className="flex flex-col gap-6">
          <button
            type="button"
            onClick={() => handleNavigate('overview')}
            className="flex items-center gap-2.5 px-2 pt-1 text-left rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-violet"
          >
            <div className="w-9 h-9 rounded-md bg-light-primary-container dark:bg-dark-primary-container flex items-center justify-center text-light-on-primary-container dark:text-dark-on-primary-container shrink-0">
              <span className="material-symbols-outlined text-[20px]">neurology</span>
            </div>
            <span className="font-headline text-title-lg tracking-tight whitespace-nowrap">
              NEXORA AI
            </span>
          </button>

          <nav aria-label="Workspace navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-md font-label text-label-lg transition-colors duration-state-change whitespace-nowrap text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-violet ${
                    isActive
                      ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px] shrink-0">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={() => handleNavigate('settings')}
          className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-3 px-2 text-left rounded-md hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-violet"
        >
          <Avatar src={profile.avatarUrl} name={profile.name} sizeClass="w-9 h-9" />
          <div className="min-w-0">
            <div className="text-label-lg font-label truncate">{profile.name}</div>
            <div className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {profile.program}
            </div>
          </div>
        </button>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          id="mobile-drawer"
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />
          <aside className="relative w-72 max-w-[85vw] min-h-screen bg-light-surface-container-low dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col justify-between gap-6 z-10">
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between px-2">
                <button
                  type="button"
                  onClick={() => handleNavigate('overview')}
                  className="flex items-center gap-2.5 text-left"
                >
                  <div className="w-8 h-8 rounded-md bg-light-primary-container dark:bg-dark-primary-container flex items-center justify-center text-light-on-primary-container dark:text-dark-on-primary-container">
                    <span className="material-symbols-outlined text-[18px]">neurology</span>
                  </div>
                  <span className="font-headline text-title-lg">NEXORA AI</span>
                </button>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close navigation"
                  className="w-10 h-10 rounded-md flex items-center justify-center hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>

              <nav className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeRoute === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavigate(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-md font-label text-label-lg whitespace-nowrap text-left ${
                        isActive
                          ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px] shrink-0">
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-3 px-2">
              <Avatar src={profile.avatarUrl} name={profile.name} sizeClass="w-9 h-9" />
              <div className="min-w-0">
                <div className="text-label-lg font-label truncate">{profile.name}</div>
                <div className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  {profile.program}
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
