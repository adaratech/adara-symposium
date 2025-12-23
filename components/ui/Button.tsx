"use client";

import { forwardRef, ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link" | "panel" | "symposium" | "enhanced";
  size?: "default" | "sm" | "lg" | "icon";
  isLoading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className = "",
      variant = "default",
      size = "default",
      isLoading = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles = `
      inline-flex items-center justify-center whitespace-nowrap rounded-lg
      text-sm font-medium tracking-tight
      ring-offset-background transition-all duration-200
      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
      disabled:pointer-events-none disabled:opacity-50
      active:scale-[0.98]
    `.replace(/\s+/g, " ").trim();

    const variantStyles = {
      default: `
        bg-primary text-primary-foreground
        shadow-elevation-2 hover:shadow-elevation-3
        hover:bg-primary/90
      `,
      destructive: `
        bg-destructive text-destructive-foreground
        shadow-elevation-2 hover:shadow-elevation-3
        hover:bg-destructive/90
      `,
      outline: `
        border border-border bg-background
        shadow-elevation-1 hover:shadow-elevation-2
        hover:bg-accent hover:border-border/80
      `,
      secondary: `
        bg-secondary text-secondary-foreground
        hover:bg-secondary/80
      `,
      ghost: `
        hover:bg-accent
      `,
      link: `
        text-primary underline-offset-4 hover:underline
      `,
      panel: `
        bg-panel-accent text-panel-accent-foreground
        shadow-elevation-2 hover:shadow-elevation-3
        hover:bg-panel-accent/90
      `,
      symposium: `
        bg-symposium-accent text-symposium-accent-foreground
        shadow-elevation-2 hover:shadow-elevation-3
        hover:bg-symposium-accent/90
      `,
      enhanced: `
        bg-enhanced-accent text-enhanced-accent-foreground
        shadow-elevation-2 hover:shadow-elevation-3
        hover:bg-enhanced-accent/90
      `,
    };

    const sizeStyles = {
      default: "h-10 px-5 py-2",
      sm: "h-9 px-4 text-[13px]",
      lg: "h-12 px-8 text-base",
      icon: "h-10 w-10",
    };

    const variantClass = variantStyles[variant].replace(/\s+/g, " ").trim();

    return (
      <button
        ref={ref}
        className={`${baseStyles} ${variantClass} ${sizeStyles[size]} ${className}`}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
export { Button };
