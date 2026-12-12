import { Link } from 'react-router';
import { Button } from '@/components/ui/button';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-center">
      <p className="font-mono text-sm text-muted-foreground">404</p>
      <h1 className="text-xl font-semibold tracking-tight">That page doesn't exist</h1>
      <p className="text-sm text-muted-foreground">Check the address, or go back to your home page.</p>
      <Button asChild variant="outline" className="mt-2">
        <Link to="/">Go home</Link>
      </Button>
    </div>
  );
}
