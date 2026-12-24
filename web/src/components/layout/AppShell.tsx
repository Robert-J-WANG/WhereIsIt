import type { ReactNode } from "react";
import { Link } from "react-router";

import { ThemeToggle } from "@/components/ThemeToggle";
import { BottomNav } from "@/components/layout/BottomNav";

type AppShellProps = {
  children: ReactNode;
};

// Phone layout for every page. On a wide screen it stays a centred column.
export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-dvh bg-muted text-foreground">
      <div className="mx-auto flex min-h-dvh w-full max-w-(--app-max-width) flex-col bg-background sm:border-x">
        <header className="sticky top-0 z-10 flex min-h-14 items-center justify-between border-b bg-background px-4">
          <Link className="text-lg font-semibold tracking-tight" to="/">
            WhereIsIt
          </Link>
          <ThemeToggle />
        </header>

        <main className="flex flex-1 flex-col p-4">{children}</main>
        <BottomNav />
      </div>
    </div>
  );
}
