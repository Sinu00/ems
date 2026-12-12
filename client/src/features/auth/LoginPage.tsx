// Split-screen login. Left: product panel. Right: the form (react-hook-form + Zod).
import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { BookOpen, GraduationCap, LayoutDashboard, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/FormField';
import { HOME_BY_ROLE, useAuth } from '@/context/AuthContext';
import { getErrorMessage } from '@/lib/utils';

const loginSchema = z.object({
  email: z.email('Enter a valid email'),
  password: z.string().min(1, 'Enter your password'),
});
type LoginForm = z.infer<typeof loginSchema>;

const DEMO_ACCOUNTS = [
  { role: 'Admin', email: 'admin@ems.dev', password: 'Admin@123' },
  { role: 'Teacher', email: 'teacher@ems.dev', password: 'Teacher@123' },
  { role: 'Student', email: 'student@ems.dev', password: 'Student@123' },
];

const LOGIN_ROLES = [
  { title: 'Office staff', text: 'Students, teachers, courses and enrollments.', icon: LayoutDashboard },
  { title: 'Teachers', text: 'Rosters, daily attendance and the gradebook.', icon: BookOpen },
  { title: 'Students', text: 'Your courses, attendance record and grades.', icon: GraduationCap },
];

export function LoginPage() {
  const { user, status, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });

  // Already logged in: go to the right home page.
  if (status === 'authenticated' && user) {
    return <Navigate to={HOME_BY_ROLE[user.role]} replace />;
  }

  async function onSubmit(values: LoginForm) {
    setSubmitting(true);
    try {
      const loggedIn = await login(values.email, values.password);
      toast.success(`Welcome back, ${loggedIn.name.split(' ')[0]}`);
      const from = (location.state as { from?: string } | null)?.from;
      const home = HOME_BY_ROLE[loggedIn.role];
      navigate(from && from.startsWith(home) ? from : home, { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Always dark: the .dark class swaps in the dark tokens for this panel only. */}
      <div className="dark hidden flex-col justify-between gap-10 bg-background p-10 text-foreground lg:flex">
        <div className="flex items-center gap-2.5 text-sm font-semibold">
          <div className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-knob">
            <GraduationCap className="size-4" />
          </div>
          EMS
        </div>

        <div className="max-w-lg space-y-8">
          <p className="text-4xl leading-tight tracking-[-0.03em] text-foreground/90">
            The school day, from the register to the report card.
          </p>

          {/* Decorative only: shapes in the dashboard's style, no data. */}
          <div aria-hidden className="grid h-32 grid-cols-4 gap-3">
            {[
              { height: '45%', fill: 'bg-destructive' },
              { height: '85%', fill: 'bg-warning' },
              { height: '58%', fill: 'bg-primary' },
              { height: '12%', fill: 'bg-success' },
            ].map((column) => (
              <div key={column.fill} className="hatch relative overflow-hidden rounded-2xl bg-muted/50">
                <div className={`absolute inset-x-0 bottom-0 rounded-2xl ${column.fill}`} style={{ height: column.height }} />
              </div>
            ))}
          </div>

          <dl className="grid gap-3">
            {LOGIN_ROLES.map((role) => (
              <div key={role.title} className="flex items-center gap-4 rounded-3xl border bg-card p-4 shadow-card">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-card-raised shadow-knob">
                  <role.icon className="size-[18px]" aria-hidden />
                </div>
                <div>
                  <dt className="text-sm">{role.title}</dt>
                  <dd className="text-sm text-muted-foreground">{role.text}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>

        <p className="text-xs text-muted-foreground">Trouble logging in? Ask the school office to reset your password.</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-6">
          <div className="space-y-1">
            <h1 className="text-[32px] leading-tight font-normal tracking-[-0.03em]">Log in</h1>
            <p className="text-sm text-muted-foreground">Use your school email address.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FormField label="Email" htmlFor="email" error={errors.email?.message}>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                aria-invalid={!!errors.email}
                {...register('email')}
              />
            </FormField>
            <FormField label="Password" htmlFor="password" error={errors.password?.message}>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                aria-invalid={!!errors.password}
                {...register('password')}
              />
            </FormField>
            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting && <Loader2 className="animate-spin" />}
              Log in
            </Button>
          </form>

          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">Demo data: fill in a seeded account</p>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((account) => (
                <Button
                  key={account.role}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setValue('email', account.email, { shouldValidate: true });
                    setValue('password', account.password, { shouldValidate: true });
                  }}
                >
                  {account.role}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
