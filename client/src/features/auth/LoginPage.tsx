// Split-screen login. Left: product panel. Right: the form (react-hook-form + Zod).
import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { GraduationCap, Loader2 } from 'lucide-react';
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
      <div className="hidden flex-col justify-between bg-zinc-950 p-10 text-zinc-50 lg:flex">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <div className="flex size-7 items-center justify-center rounded-md bg-zinc-50 text-zinc-950">
            <GraduationCap className="size-4" />
          </div>
          EMS
        </div>
        <dl className="max-w-sm space-y-4 text-sm">
          <div>
            <dt className="font-medium">Office staff</dt>
            <dd className="text-zinc-400">Students, teachers, courses and enrollments.</dd>
          </div>
          <div>
            <dt className="font-medium">Teachers</dt>
            <dd className="text-zinc-400">Rosters, daily attendance and the gradebook.</dd>
          </div>
          <div>
            <dt className="font-medium">Students</dt>
            <dd className="text-zinc-400">Your courses, attendance record and grades.</dd>
          </div>
        </dl>
        <p className="text-xs text-zinc-500">Trouble logging in? Ask the school office to reset your password.</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">Log in</h1>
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
            <Button type="submit" className="w-full" disabled={submitting}>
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
