import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-blue)]/60 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--color-accent-blue)] text-white hover:bg-[var(--color-accent-blue)]/90 shadow-[0_4px_20px_-6px_rgba(46,134,171,0.6)]",
        brand:
          "bg-gradient-to-b from-[#2e86ab] to-[#1a3c5e] text-white hover:brightness-110 shadow-[0_6px_24px_-8px_rgba(46,134,171,0.7)]",
        secondary:
          "bg-[var(--color-surface-2)] text-text-primary hover:bg-[var(--color-surface-2)]/70 border border-border",
        outline:
          "border border-border bg-transparent hover:bg-[var(--color-surface)] text-text-primary",
        ghost: "hover:bg-[var(--color-surface)] text-text-secondary hover:text-text-primary",
        destructive: "bg-[var(--color-error)] text-white hover:bg-[var(--color-error)]/90",
        link: "text-[var(--color-accent-blue)] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-11 rounded-lg px-6",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
