"use client";

import { Users, Sparkles, Brain } from "lucide-react";
import type { ChatMode } from "@/lib/types";

interface ModeToggleProps {
  mode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
  disabled?: boolean;
}

const modes: { value: ChatMode; label: string; icon: typeof Users; activeClass: string }[] = [
  {
    value: "panel",
    label: "Panel",
    icon: Users,
    activeClass: "bg-panel-accent-subtle text-panel-accent",
  },
  {
    value: "symposium",
    label: "Symposium",
    icon: Sparkles,
    activeClass: "bg-symposium-accent-subtle text-symposium-accent",
  },
  {
    value: "enhanced",
    label: "Enhanced",
    icon: Brain,
    activeClass: "bg-enhanced-accent-subtle text-enhanced-accent",
  },
];

export default function ModeToggle({
  mode,
  onModeChange,
  disabled = false,
}: ModeToggleProps) {
  return (
    <div className="inline-flex items-center rounded-xl border border-border/60 bg-muted/50 p-1 text-muted-foreground shadow-elevation-1">
      {modes.map(({ value, label, icon: Icon, activeClass }) => (
        <button
          key={value}
          onClick={() => onModeChange(value)}
          disabled={disabled}
          className={`
            relative inline-flex items-center justify-center whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium
            transition-all duration-200
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
            disabled:pointer-events-none disabled:opacity-50
            ${mode === value
              ? `${activeClass} shadow-elevation-1`
              : "hover:bg-background/80 hover:text-foreground"
            }
          `.replace(/\s+/g, " ").trim()}
          title={value === "enhanced" ? "Rigorous evaluation with iterative deliberation" : undefined}
        >
          <Icon className="mr-1.5 h-4 w-4" />
          {label}
        </button>
      ))}
    </div>
  );
}
