import { SUBJECT_DISTRIBUTION, WEEKLY_STUDY_HOURS } from '../data/initialData';
import { AssignmentItem, StudyTask } from '../types/study';

interface AnalyticsViewProps {
  tasks: StudyTask[];
  assignments: AssignmentItem[];
  dailyGoalHours: number;
}

export function AnalyticsView({
  tasks,
  assignments,
  dailyGoalHours,
}: AnalyticsViewProps) {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const completionRate = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const highPriorityOpen = tasks.filter(
    (t) => !t.completed && t.priority === 'High'
  ).length;
  const totalWeeklyHours = WEEKLY_STUDY_HOURS.reduce((sum, d) => sum + d.hours, 0);

  const subjectRows = SUBJECT_DISTRIBUTION.map((row) => {
    const subjTasks = tasks.filter((t) => t.subject === row.subject);
    const subjDone = subjTasks.filter((t) => t.completed).length;
    return {
      ...row,
      totalTasks: subjTasks.length,
      completedTasks: subjDone,
    };
  });

  return (
    <div className="flex flex-col gap-6">
      {/* KPI Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-1">
          <span className="text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Task Completion
          </span>
          <div className="font-headline text-headline-md font-mono tabular-nums">
            {completionRate}%
          </div>
          <span className="text-body-sm text-cyan-highlight font-mono tabular-nums">
            {completedTasks} of {totalTasks} scheduled tasks
          </span>
        </article>

        <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-1">
          <span className="text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Weekly Logged Hours
          </span>
          <div className="font-headline text-headline-md font-mono tabular-nums">
            {totalWeeklyHours.toFixed(1)}h
          </div>
          <span className="text-body-sm text-success font-mono tabular-nums">
            Target: {(dailyGoalHours * 7).toFixed(0)}h / week
          </span>
        </article>

        <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-1">
          <span className="text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Open High Priority
          </span>
          <div className="font-headline text-headline-md font-mono tabular-nums">
            {highPriorityOpen}
          </div>
          <span className="text-body-sm text-warning">
            Focus before upcoming exams
          </span>
        </article>

        <article className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-1">
          <span className="text-label-md font-label text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Active Deadlines
          </span>
          <div className="font-headline text-headline-md font-mono tabular-nums">
            {assignments.length}
          </div>
          <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Week 49–50 deliverables
          </span>
        </article>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Hours Bar Chart */}
        <article className="lg:col-span-6 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg">Weekly Focus Hours</h2>
            <span className="font-mono text-label-sm text-cyan-highlight">Week 49</span>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-48 pt-4">
            {WEEKLY_STUDY_HOURS.map((bar) => {
              const heightPct = Math.min(100, Math.round((bar.hours / 6) * 100));
              const metGoal = bar.hours >= dailyGoalHours;
              return (
                <div key={bar.day} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="font-mono text-label-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {bar.hours}h
                  </span>
                  <div className="w-full max-w-[36px] flex-1 flex items-end bg-light-surface-container dark:bg-dark-surface-container rounded-sm overflow-hidden">
                    <div
                      className={`w-full rounded-sm transition-all duration-surface-enter ${
                        metGoal
                          ? 'bg-cyan-highlight'
                          : 'bg-light-primary-container dark:bg-dark-primary-container'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {bar.day}
                  </span>
                </div>
              );
            })}
          </div>
        </article>

        {/* Subject Breakdown Table */}
        <article className="lg:col-span-6 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-5 flex flex-col gap-4">
          <h2 className="font-title text-title-lg">Subject Breakdown</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <th className="py-2.5 pr-4 font-medium">Subject</th>
                  <th className="py-2.5 px-3 font-medium text-right">Hours</th>
                  <th className="py-2.5 px-3 font-medium text-right">Tasks</th>
                  <th className="py-2.5 pl-3 font-medium text-right">Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant text-body-sm">
                {subjectRows.map((row) => (
                  <tr key={row.subject}>
                    <td className="py-3 pr-4 font-medium">{row.subject}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">
                      {row.hours.toFixed(1)}h
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">
                      {row.completedTasks} / {row.totalTasks}
                    </td>
                    <td className="py-3 pl-3 text-right font-mono tabular-nums text-cyan-highlight">
                      {row.share}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </div>
    </div>
  );
}
