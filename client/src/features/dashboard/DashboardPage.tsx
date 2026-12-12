// Admin dashboard: four totals, enrollments per course (bar) and 30-day attendance rate (line).
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts';
import { BookOpen, ClipboardList, GraduationCap, Users } from 'lucide-react';
import { PageHeader } from '@/components/PageHeader';
import { StatCard } from '@/components/StatCard';
import { EmptyState } from '@/components/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { useDashboardStats } from './api';

const enrollmentChart: ChartConfig = { enrollments: { label: 'Enrollments', color: 'var(--chart-1)' } };
const attendanceChart: ChartConfig = { rate: { label: 'Attendance', color: 'var(--chart-1)' } };

function shortDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function DashboardPage() {
  const { data, isLoading, isError } = useDashboardStats();

  return (
    <>
      <PageHeader title="Dashboard" description="An overview of the school today." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Students" value={data?.totals.students ?? 0} icon={GraduationCap} loading={isLoading} />
        <StatCard label="Teachers" value={data?.totals.teachers ?? 0} icon={Users} loading={isLoading} />
        <StatCard label="Courses" value={data?.totals.courses ?? 0} icon={BookOpen} loading={isLoading} />
        <StatCard
          label="Active enrollments"
          value={data?.totals.activeEnrollments ?? 0}
          icon={ClipboardList}
          loading={isLoading}
        />
      </div>

      {isError && (
        <div className="mt-6">
          <EmptyState title="Could not load the dashboard" description="Check that the API is running." />
        </div>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Enrollments per course</CardTitle>
            <CardDescription>Students currently enrolled in each course</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="aspect-video w-full" />
            ) : (
              <ChartContainer config={enrollmentChart} aria-label="Enrollments per course chart">
                <BarChart data={data?.enrollmentsPerCourse ?? []} margin={{ left: -20, right: 8 }}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="code" tickLine={false} axisLine={false} tickMargin={8} fontSize={11} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} />
                  <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                  <Bar dataKey="enrollments" fill="var(--color-enrollments)" radius={4} />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Attendance rate, last 30 days</CardTitle>
            <CardDescription>Present or late, as a share of all records per day</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="aspect-video w-full" />
            ) : data?.attendanceTrend.length === 0 ? (
              <EmptyState title="No attendance yet" description="Records will appear here once teachers mark attendance." />
            ) : (
              <ChartContainer config={attendanceChart} aria-label="Attendance rate chart">
                <LineChart
                  data={(data?.attendanceTrend ?? []).map((day) => ({ ...day, label: shortDate(day.date) }))}
                  margin={{ left: -20, right: 8 }}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} fontSize={11} minTickGap={24} />
                  <YAxis domain={[0, 100]} tickLine={false} axisLine={false} fontSize={11} unit="%" />
                  <ChartTooltip content={<ChartTooltipContent valueSuffix="%" />} />
                  <Line dataKey="rate" type="monotone" stroke="var(--color-rate)" strokeWidth={2} dot={false} />
                </LineChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
