import Link from "next/link";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
};

export function ButtonLink({ href, children, className, variant = "secondary", ...props }: ButtonLinkProps) {
  const variants = {
    primary: "bg-foreground text-background hover:opacity-90",
    secondary: "border bg-card hover:bg-accent",
    ghost: "hover:bg-accent",
  };
  return (
    <Link
      href={href}
      className={cn("inline-flex h-9 items-center justify-center rounded-md px-3 text-sm font-medium transition", variants[variant], className)}
      {...props}
    >
      {children}
    </Link>
  );
}
