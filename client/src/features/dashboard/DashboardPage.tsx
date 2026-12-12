// Admin dashboard: totals, enrollments per course (bar) and 30-day attendance rate (line).
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts';
import { PageHeader } from '@/components/PageHeader';
import { StatStrip } from '@/components/StatStrip';
import { EmptyState } from '@/components/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { formatPercent } from '@/lib/utils';
import { useDashboardStats } from './api';

const enrollmentChart: ChartConfig = { enrollments: { label: 'Students', color: 'var(--chart-1)' } };
const attendanceChart: ChartConfig = { rate: { label: 'Attended', color: 'var(--chart-1)' } };

function shortDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function DashboardPage() {
  const { data, isLoading, isError } = useDashboardStats();

  const trend = (data?.attendanceTrend ?? []).map((day) => ({ ...day, label: shortDate(day.date) }));
  const latest = trend.at(-1);

  return (
    <>
      <PageHeader title="Dashboard" />

      <StatStrip
        loading={isLoading}
        stats={[
          { label: 'Students', value: data?.totals.students ?? 0 },
          { label: 'Teachers', value: data?.totals.teachers ?? 0 },
          { label: 'Courses', value: data?.totals.courses ?? 0 },
          { label: 'Active enrollments', value: data?.totals.activeEnrollments ?? 0 },
        ]}
      />

      {isError && (
        <div className="mt-6">
          <EmptyState title="Couldn't load the dashboard" description="The API didn't respond. Is the server running?" />
        </div>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-sm">Attendance, last 30 days</CardTitle>
            <CardDescription>
              Share of students marked present or late each school day
              {latest && ` · ${formatPercent(latest.rate)} on ${latest.label}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="aspect-[2/1] w-full" />
            ) : trend.length === 0 ? (
              <EmptyState title="No attendance recorded in the last 30 days" />
            ) : (
              <ChartContainer config={attendanceChart} className="aspect-[2/1]" aria-label="Attendance rate chart">
                <LineChart data={trend} margin={{ left: 0, right: 8, top: 4 }}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={28} />
                  <YAxis domain={[50, 100]} ticks={[50, 75, 100]} tickLine={false} axisLine={false} unit="%" width={44} />
                  <ChartTooltip content={<ChartTooltipContent valueSuffix="%" />} />
                  <Line dataKey="rate" type="linear" stroke="var(--color-rate)" strokeWidth={1.75} dot={false} />
                </LineChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm">Enrollments by course</CardTitle>
            <CardDescription>Students enrolled in each course</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="aspect-[4/3] w-full" />
            ) : (
              <ChartContainer config={enrollmentChart} className="aspect-[4/3]" aria-label="Enrollments by course chart">
                <BarChart data={data?.enrollmentsPerCourse ?? []} layout="vertical" margin={{ left: 0, right: 12 }}>
                  <CartesianGrid horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} />
                  <YAxis type="category" dataKey="code" tickLine={false} axisLine={false} width={64} />
                  <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                  <Bar dataKey="enrollments" fill="var(--color-enrollments)" radius={3} barSize={14} />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
