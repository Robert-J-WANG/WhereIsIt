import { Outlet } from 'react-router';

import { AppShell } from '@/components/layout/AppShell';

// Outlet is where React Router shows the current page.
export function RootLayout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
