"use client";

import { useState, useEffect } from "react";
import { Moon, Sun, Monitor } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    if (theme === "light") {
      setTheme("dark");
    } else if (theme === "dark") {
      setTheme("system");
    } else {
      setTheme("light");
    }
  };

  const getIcon = () => {
    if (theme === "system") {
      return <Monitor className="h-4 w-4" />;
    }
    if (theme === "dark") {
      return <Moon className="h-4 w-4" />;
    }
    return <Sun className="h-4 w-4" />;
  };

  const getLabel = () => {
    if (theme === "system") return "Auto";
    if (theme === "dark") return "Dark";
    return "Light";
  };

  // Prevent hydration mismatch
  if (!mounted) {
    return (
      <button
        className="inline-flex items-center justify-center rounded-lg border border-border/60 bg-background px-3 h-9 text-sm font-medium shadow-elevation-1"
        disabled
      >
        <Sun className="h-4 w-4 text-muted-foreground" />
      </button>
    );
  }

  return (
    <button
      onClick={toggleTheme}
      className="
        inline-flex items-center justify-center rounded-lg border border-border/60 bg-background px-3 h-9
        text-sm font-medium text-muted-foreground
        shadow-elevation-1
        transition-all duration-200
        hover:bg-accent hover:text-foreground hover:shadow-elevation-2 hover:border-border
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
        active:scale-[0.98]
      "
      title={`Theme: ${getLabel()}. Click to change.`}
    >
      {getIcon()}
      <span className="ml-2 hidden sm:inline text-xs font-medium uppercase tracking-wider">{getLabel()}</span>
    </button>
  );
}
