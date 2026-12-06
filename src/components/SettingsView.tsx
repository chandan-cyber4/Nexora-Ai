import { FormEvent, useState } from 'react';
import { UserProfile } from '../types/study';
import { Avatar } from './Avatar';

interface SettingsViewProps {
  profile: UserProfile;
  isDark: boolean;
  onSaveProfile: (next: UserProfile) => void;
  onSetTheme: (dark: boolean) => void;
  onResetData: () => void;
}

export function SettingsView({
  profile,
  isDark,
  onSaveProfile,
  onSetTheme,
  onResetData,
}: SettingsViewProps) {
  const [name, setName] = useState(profile.name);
  const [program, setProgram] = useState(profile.program);
  const [dailyGoalHours, setDailyGoalHours] = useState(profile.dailyGoalHours);
  const [pomodoroMinutes, setPomodoroMinutes] = useState(profile.pomodoroMinutes);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      ...profile,
      name: name.trim() || profile.name,
      program: program.trim() || profile.program,
      dailyGoalHours,
      pomodoroMinutes,
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col gap-5"
      >
        <div className="flex items-center gap-4 pb-4 border-b border-light-outline-variant dark:border-dark-outline-variant">
          <Avatar src={profile.avatarUrl} name={name || profile.name} sizeClass="w-14 h-14" />
          <div>
            <h2 className="font-title text-title-lg">{name || profile.name}</h2>
            <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {program || profile.program}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-label-md font-label">Student Name</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-body-md"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-label-md font-label">Academic Program</span>
            <input
              type="text"
              required
              value={program}
              onChange={(e) => setProgram(e.target.value)}
              className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-body-md"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-label-md font-label">Daily Study Goal (hours)</span>
            <input
              type="number"
              min={1}
              max={14}
              value={dailyGoalHours}
              onChange={(e) => setDailyGoalHours(Number(e.target.value))}
              className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-body-md font-mono tabular-nums"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-label-md font-label">Focus Block (minutes)</span>
            <select
              value={pomodoroMinutes}
              onChange={(e) => setPomodoroMinutes(Number(e.target.value))}
              className="rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 text-body-md font-mono tabular-nums"
            >
              <option value={25}>25 min</option>
              <option value={45}>45 min</option>
              <option value={50}>50 min</option>
              <option value={60}>60 min</option>
            </select>
          </label>
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-body-sm text-success">
            {savedBanner ? 'Settings saved.' : ''}
          </span>
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-label text-label-md hover:opacity-90"
          >
            Save Changes
          </button>
        </div>
      </form>

      <aside className="lg:col-span-5 flex flex-col gap-6">
        <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4">
          <h2 className="font-title text-title-lg">Appearance</h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onSetTheme(true)}
              className={`rounded-md p-3.5 text-left border ${
                isDark
                  ? 'border-electric-violet dark:border-dark-primary bg-light-surface-container dark:bg-dark-surface-container'
                  : 'border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              <div className="text-body-md font-medium">Dark Mode</div>
              <div className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Midnight Navy
              </div>
            </button>
            <button
              type="button"
              onClick={() => onSetTheme(false)}
              className={`rounded-md p-3.5 text-left border ${
                !isDark
                  ? 'border-electric-violet bg-light-surface-container'
                  : 'border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              <div className="text-body-md font-medium">Light Mode</div>
              <div className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Soft Lavender
              </div>
            </button>
          </div>
        </article>

        <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-3">
          <h2 className="font-title text-title-lg">Workspace Data</h2>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Tasks, notes, and profile preferences are stored locally in your browser. Restore initial semester schedule at any time.
          </p>
          <button
            type="button"
            onClick={onResetData}
            className="self-start px-4 py-2 rounded-md bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md hover:border-warning"
          >
            Restore Sample Schedule
          </button>
        </article>
      </aside>
    </div>
  );
}
