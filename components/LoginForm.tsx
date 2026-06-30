"use client";

import { useState } from "react";
import { createSupabaseBrowserClient, isSupabasePublicConfigured } from "@/lib/supabase/client";

export function LoginForm({ defaultEmail }: { defaultEmail: string }) {
  const [email, setEmail] = useState(defaultEmail);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function signIn() {
    setPending(true);
    setMessage(null);
    try {
      if (!isSupabasePublicConfigured()) {
        setMessage("Cloud login is not configured yet. Add the Supabase URL and publishable key in .env.local.");
        return;
      }
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: window.location.origin },
      });
      setMessage(error ? error.message : "Check your email for the private login link.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Login could not start.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium" htmlFor="email">Email</label>
      <input
        id="email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        className="h-11 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-blue-200"
      />
      <button
        type="button"
        onClick={signIn}
        disabled={pending || !email}
        className="inline-flex h-11 w-full items-center justify-center rounded-md bg-foreground px-4 text-sm font-medium text-background disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Sending link..." : "Email me a private login link"}
      </button>
      {message ? <p className="rounded-md bg-muted p-3 text-sm leading-6 text-muted-foreground">{message}</p> : null}
    </div>
  );
}
