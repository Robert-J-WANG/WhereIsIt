import { House, ScanBarcode } from "lucide-react";
import { NavLink } from "react-router";

const navItems = [
  { to: "/", label: "Home", Icon: House },
  { to: "/scan", label: "Scan", Icon: ScanBarcode },
];

// Main navigation, kept at the bottom where a thumb can reach it.
export function BottomNav() {
  return (
    <nav
      aria-label="Main"
      className="sticky bottom-0 z-10 flex gap-2 border-t bg-background px-4 py-2"
    >
      {navItems.map(({ to, label, Icon }) => (
        // NavLink sets aria-current on the link to the current page.
        <NavLink
          className="flex h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg text-xs text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:bg-secondary aria-[current=page]:font-medium aria-[current=page]:text-foreground"
          key={to}
          to={to}
        >
          <Icon aria-hidden="true" className="size-5" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
