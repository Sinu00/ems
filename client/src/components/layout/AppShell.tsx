// The frame around every logged-in page: sidebar on the left, top bar, page content.
import { useEffect, useState } from 'react';
import { Outlet } from 'react-router';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export function AppShell() {
  // Collapsed state is remembered. On narrow (tablet) screens it starts collapsed.
  const [collapsed, setCollapsed] = useState(() => {
    const saved = localStorage.getItem('ems-sidebar-collapsed');
    return saved !== null ? saved === 'true' : window.innerWidth < 1024;
  });

  useEffect(() => {
    localStorage.setItem('ems-sidebar-collapsed', String(collapsed));
  }, [collapsed]);

  return (
    <div className="flex min-h-screen">
      <Sidebar collapsed={collapsed} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onToggleSidebar={() => setCollapsed((c) => !c)} />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
