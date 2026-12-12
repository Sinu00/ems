// Admin dashboard: totals, attendance trend and mix, and enrollments per course.
import { useMemo, useState } from 'react';
import { BookOpen, GraduationCap, Layers, Users } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { StatStrip } from '@/components/StatStrip';
import { EmptyState } from '@/components/EmptyState';
import { Panel, PanelHeader, RoundLink } from '@/components/Panel';
import { ColumnChart, type Column } from '@/components/charts/ColumnChart';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { DashboardStats } from '@/lib/types';
import { AttendanceTrendPanel } from './AttendanceTrendPanel';
import { useDashboardStats } from './api';

export function DashboardPage() {
  const { data, isLoading, isError } = useDashboardStats();

  return (
    <>
      <PageHeader title="Dashboard" description="How the school is doing today." />

      <StatStrip
        loading={isLoading}
        stats={[
          { label: 'Students', value: data?.totals.students ?? 0, icon: GraduationCap },
          { label: 'Teachers', value: data?.totals.teachers ?? 0, icon: Users },
          { label: 'Courses', value: data?.totals.courses ?? 0, icon: BookOpen },
          { label: 'Active enrollments', value: data?.totals.activeEnrollments ?? 0, icon: Layers },
        ]}
      />

      {isError && (
        <div className="mt-5">
          <EmptyState title="Couldn't load the dashboard" description="The API didn't respond. Is the server running?" />
        </div>
      )}

      <div className="mt-5 grid gap-5 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <AttendanceTrendPanel trend={data?.attendanceTrend} loading={isLoading} />
        </div>
        <div className="xl:col-span-2">
          <AttendanceMixPanel trend={data?.attendanceTrend} loading={isLoading} />
        </div>
      </div>

      <div className="mt-5">
        <EnrollmentsPanel courses={data?.enrollmentsPerCourse} loading={isLoading} />
      </div>
    </>
  );
}

const MIX_WINDOWS = { day: 'Latest school day', '7': 'Last 7 days', '30': 'Last 30 days' } as const;
type MixWindow = keyof typeof MIX_WINDOWS;

// Present / late / absent as shares of every record in the window: three status columns.
function AttendanceMixPanel({ trend, loading }: { trend: DashboardStats['attendanceTrend'] | undefined; loading: boolean }) {
  const [period, setPeriod] = useState<MixWindow>('30');

  const columns = useMemo<Column[]>(() => {
    const days = (trend ?? []).filter((day) => day.total > 0);
    const last = days.at(-1);
    if (!last) return [];
    const cutoff = new Date(`${last.date}T00:00:00`);
    cutoff.setDate(cutoff.getDate() - (period === 'day' ? 0 : Number(period) - 1));
    const inWindow = days.filter((day) => new Date(`${day.date}T00:00:00`) >= cutoff);
    const sum = (key: 'present' | 'late' | 'absent' | 'total') => inWindow.reduce((acc, day) => acc + day[key], 0);
    const total = sum('total');
    const share = (count: number) => (total ? (count / total) * 100 : 0);
    return [
      { key: 'present', label: 'Present', count: sum('present'), tone: { fill: 'bg-success', text: 'text-success-foreground' } },
      { key: 'late', label: 'Late', count: sum('late'), tone: { fill: 'bg-warning', text: 'text-warning-foreground' } },
      { key: 'absent', label: 'Absent', count: sum('absent'), tone: { fill: 'bg-destructive', text: 'text-destructive-foreground' } },
    ].map((item) => ({
      key: item.key,
      label: item.label,
      value: share(item.count),
      display: `${Math.round(share(item.count))}%`,
      tooltip: `${item.count} of ${total} records`,
      tone: item.tone,
    }));
  }, [trend, period]);

  return (
    <Panel className="h-full gap-6" aria-labelledby="mix-title">
      <PanelHeader
        id="mix-title"
        title="Attendance mix"
        actions={
          <Select value={period} onValueChange={(value) => setPeriod(value as MixWindow)}>
            <SelectTrigger aria-label="Attendance mix period" className="h-10 w-auto gap-3 bg-card-raised px-5 shadow-knob">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {Object.entries(MIX_WINDOWS).map(([key, label]) => (
                <SelectItem key={key} value={key}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />
      {loading ? (
        <Skeleton className="h-72 w-full" />
      ) : columns.length === 0 ? (
        <EmptyState title="No attendance recorded yet" />
      ) : (
        <ColumnChart columns={columns} max={100} label="Attendance mix chart" className="h-72 flex-1" />
      )}
    </Panel>
  );
}

function EnrollmentsPanel({ courses, loading }: { courses: DashboardStats['enrollmentsPerCourse'] | undefined; loading: boolean }) {
  const top = Math.max(0, ...(courses ?? []).map((course) => course.enrollments));
  const max = Math.max(5, Math.ceil(top / 5) * 5); // round the scale up to the next 5

  return (
    <Panel className="gap-6" aria-labelledby="enrollments-title">
      <PanelHeader
        id="enrollments-title"
        title={
          <>
            Enrollments by course
            <span className="text-sm text-muted-foreground">· out of {max}</span>
          </>
        }
        actions={<RoundLink to="/admin/courses" label="Open courses" />}
      />
      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : !courses?.length ? (
        <EmptyState title="No courses yet" />
      ) : (
        <ColumnChart
            label="Enrollments by course chart"
            max={max}
            columns={courses.map((course) => ({
              key: course.courseId,
              label: course.code,
              value: course.enrollments,
              display: String(course.enrollments),
              tooltip: `${course.title}: ${course.enrollments} ${course.enrollments === 1 ? 'student' : 'students'}`,
            }))}
          />
      )}
    </Panel>
  );
}
