import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      className={cn(
        "flex min-h-[90px] w-full rounded-lg border border-border bg-[var(--color-surface)] px-3 py-2 text-sm text-text-primary placeholder:text-text-secondary transition-colors focus-visible:outline-none focus-visible:border-[var(--color-accent-blue)] focus-visible:ring-2 focus-visible:ring-[var(--color-accent-blue)]/30 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
