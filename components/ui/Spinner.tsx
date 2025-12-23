"use client";

import { Loader2 } from "lucide-react";

interface SpinnerProps {
  size?: "sm" | "default" | "lg";
  className?: string;
}

export default function Spinner({ size = "default", className = "" }: SpinnerProps) {
  const sizeStyles = {
    sm: "h-4 w-4",
    default: "h-6 w-6",
    lg: "h-8 w-8",
  };

  return (
    <Loader2
      className={`animate-spin text-muted-foreground ${sizeStyles[size]} ${className}`}
    />
  );
}

export { Spinner };
