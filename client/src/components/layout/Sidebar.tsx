import { NavLink } from 'react-router';
import { GraduationCap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { NAV_BY_ROLE } from './navigation';

// Left navigation. When collapsed it shows icons only.
export function Sidebar({ collapsed }: { collapsed: boolean }) {
  const { user } = useAuth();
  const items = user ? NAV_BY_ROLE[user.role] : [];

  // The outer div paints the background and border for the full page height;
  // the inner <aside> sticks to the top while the page scrolls.
  return (
    <div className={cn('shrink-0 border-r bg-sidebar transition-[width] duration-200', collapsed ? 'w-14' : 'w-56')}>
    <aside className="sticky top-0 flex h-screen flex-col">
      <div className={cn('flex h-14 items-center gap-2 border-b px-4', collapsed && 'justify-center px-0')}>
        <div className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <GraduationCap className="size-4" />
        </div>
        {!collapsed && <span className="text-sm font-semibold tracking-tight">EMS</span>}
      </div>

      <nav aria-label="Main" className="flex flex-1 flex-col gap-0.5 p-2">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            title={collapsed ? item.label : undefined}
            className={({ isActive }) =>
              cn(
                'relative flex h-8 items-center gap-2.5 rounded-md px-2.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground',
                isActive && 'bg-accent font-medium text-foreground',
                collapsed && 'justify-center px-0',
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && <span className="absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-full bg-brand" />}
                <item.icon className="size-4 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {!collapsed && user && (
        <div className="border-t p-4 text-xs text-muted-foreground">
          Signed in as <span className="font-medium text-foreground">{user.role.toLowerCase()}</span>
        </div>
      )}
    </aside>
    </div>
  );
}
