import { useState } from "react";

import { Moon, Sun } from "lucide-react";

import {
  applyTheme,
  getDocumentTheme,
  persistTheme,
  type Theme,
} from "@/app/theme/theme";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(getDocumentTheme);
  const nextTheme = theme === "light" ? "dark" : "light";
  const title = `Switch to ${nextTheme} theme`;

  // Change the page, save the choice, then update the icon.
  function toggleTheme() {
    applyTheme(nextTheme);
    persistTheme(nextTheme);
    setTheme(nextTheme);
  }

  return (
    <Button
      onClick={toggleTheme}
      size="icon"
      title={title}
      variant="ghost"
    >
      {theme === "light" ? <Moon /> : <Sun />}
    </Button>
  );
}
