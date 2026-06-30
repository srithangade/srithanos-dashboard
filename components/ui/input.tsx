import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn("h-10 rounded-md border bg-card px-3 text-sm outline-none focus:ring-2 focus:ring-foreground/20", className)} {...props} />;
}
