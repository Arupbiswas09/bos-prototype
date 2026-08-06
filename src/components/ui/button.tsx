import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";

type Variant =
  | "primary"
  | "secondary"
  | "ghost"
  | "quiet"
  | "outline"
  | "danger"
  | "success"
  | "accent";
type Size = "xs" | "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  // The navy pill from the ATCON site; flips to near-white in dark.
  primary:
    "bg-primary text-primary-ink hover:bg-primary-hover shadow-sm active:translate-y-px",
  // Default chrome button: reads as a surface, not as a control, until hovered.
  secondary:
    "bg-surface text-ink border border-line hover:bg-surface-hover hover:border-line-strong shadow-xs",
  outline:
    "bg-transparent text-ink-secondary border border-line hover:bg-surface-hover hover:text-ink",
  // Toolbar buttons — no border at rest, so a row of them looks like text.
  ghost: "bg-transparent text-ink-secondary hover:bg-surface-hover hover:text-ink",
  // Even quieter: for icon affordances that only appear on card hover.
  quiet: "bg-transparent text-ink-muted hover:bg-surface-active hover:text-ink",
  accent: "bg-accent text-white hover:bg-accent-hover shadow-sm",
  danger: "bg-danger text-white hover:brightness-95 shadow-sm",
  success: "bg-success text-white hover:brightness-95 shadow-sm",
};

const sizes: Record<Size, string> = {
  xs: "h-6 px-2 text-2xs gap-1 rounded-md",
  sm: "h-7 px-2.5 text-xs gap-1.5 rounded-md",
  md: "h-8 px-3 text-sm gap-1.5 rounded-lg",
  lg: "h-9 px-4 text-sm gap-2 rounded-lg",
};

const base =
  "inline-flex items-center justify-center whitespace-nowrap font-medium transition-all duration-150 ease-out select-none disabled:opacity-45 disabled:pointer-events-none [&_svg]:shrink-0";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: React.ReactNode;
  trailing?: React.ReactNode;
  pill?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = "secondary", size = "md", icon, trailing, pill, children, ...props },
    ref,
  ) => (
    <button
      ref={ref}
      className={cn(base, variants[variant], sizes[size], pill && "rounded-full", className)}
      {...props}
    >
      {icon}
      {children}
      {trailing}
    </button>
  ),
);
Button.displayName = "Button";

export function ButtonLink({
  href,
  className,
  variant = "secondary",
  size = "md",
  icon,
  trailing,
  pill,
  children,
  ...props
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  icon?: React.ReactNode;
  trailing?: React.ReactNode;
  pill?: boolean;
} & Omit<React.ComponentProps<typeof Link>, "href">) {
  return (
    <Link
      href={href}
      className={cn(base, variants[variant], sizes[size], pill && "rounded-full", className)}
      {...props}
    >
      {icon}
      {children}
      {trailing}
    </Link>
  );
}

const iconSizes: Record<Size, string> = {
  xs: "h-5 w-5 rounded-[5px]",
  sm: "h-6 w-6 rounded-md",
  md: "h-7 w-7 rounded-md",
  lg: "h-8 w-8 rounded-lg",
};

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  label: string;
}

/** Icon-only control. `label` is required — an unlabelled icon button is a
 *  dead end for anyone not using their eyes. */
export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, variant = "quiet", size = "md", label, children, ...props }, ref) => (
    <button
      ref={ref}
      aria-label={label}
      title={label}
      className={cn(
        base,
        variants[variant],
        iconSizes[size],
        "p-0 [&_svg]:h-[15px] [&_svg]:w-[15px]",
        size === "lg" && "[&_svg]:h-4 [&_svg]:w-4",
        size === "xs" && "[&_svg]:h-3 [&_svg]:w-3",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  ),
);
IconButton.displayName = "IconButton";
