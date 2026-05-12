import * as React from "react";
import Link from "next/link";
import { cn } from "@/components/ui/cn";

type Variant = "default" | "secondary" | "ghost" | "danger";

const variants: Record<Variant, string> = {
  default:
    "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200",
  secondary:
    "bg-zinc-100 text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-50 dark:hover:bg-zinc-800",
  ghost: "hover:bg-zinc-100 dark:hover:bg-zinc-900",
  danger: "bg-red-600 text-white hover:bg-red-700"
};

export function Button({
  className,
  variant = "default",
  size = "md",
  asChild,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: "sm" | "md" | "lg";
  asChild?: boolean;
}) {
  const base =
    "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:focus-visible:ring-zinc-600 disabled:pointer-events-none disabled:opacity-50";
  const sizes =
    size === "sm"
      ? "h-8 px-3 text-sm"
      : size === "lg"
        ? "h-10 px-4 text-sm"
        : "h-9 px-3.5 text-sm";

  if (asChild) {
    const child = props.children as React.ReactElement;
    return React.cloneElement(child, {
      className: cn(base, sizes, variants[variant], child.props.className, className)
    });
  }

  return (
    <button className={cn(base, sizes, variants[variant], className)} {...props} />
  );
}

export function ButtonLink({
  href,
  children,
  ...props
}: { href: string; children: React.ReactNode } & Omit<
  React.ComponentProps<typeof Button>,
  "asChild" | "children"
>) {
  return (
    <Button asChild {...props}>
      <Link href={href}>{children}</Link>
    </Button>
  );
}

