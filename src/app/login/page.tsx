"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type MagicState = { error?: string; sent?: boolean } | null;
type PasswordState = { error?: string } | null;

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  // Magic link state
  const [magicState, setMagicState] = useState<MagicState>(null);
  const [magicPending, startMagicTransition] = useTransition();

  // Password state
  const [passwordState, setPasswordState] = useState<PasswordState>(null);
  const [passwordPending, startPasswordTransition] = useTransition();

  function handleMagicSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startMagicTransition(async () => {
      const res = await fetch("/api/auth/login", { method: "POST", body: formData });
      const data = await res.json();
      setMagicState(data);
    });
  }

  function handlePasswordSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setPasswordState(null);
    startPasswordTransition(async () => {
      try {
        const res = await fetch("/api/auth/login-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: formData.get("email"),
            password: formData.get("password"),
          }),
        });
        const data = await res.json();
        if (data.error) {
          setPasswordState({ error: data.error });
        } else {
          router.push(data.redirect ?? "/");
          router.refresh();
        }
      } catch {
        setPasswordState({ error: "Network error — please try again" });
      }
    });
  }

  if (magicState?.sent) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center px-4">
        <div className="w-full max-w-sm text-center">
          <div className="mb-4 text-4xl">✉️</div>
          <h2 className="mb-2 text-xl font-semibold">Check your email</h2>
          <p className="text-sm text-muted-foreground">
            We sent a magic link to your inbox. Click it to sign in.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-bold tracking-tight text-primary">
            PeerPods
          </h1>
          <p className="text-muted-foreground">
            Focused conversations with curious strangers.
          </p>
        </div>

        {!showPassword ? (
          <>
            <form onSubmit={handleMagicSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoFocus
                  placeholder="you@example.com"
                  className="h-10 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              </div>

              {magicState?.error && (
                <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {magicState.error}
                </p>
              )}

              <button
                type="submit"
                disabled={magicPending}
                className="h-10 w-full rounded-lg bg-primary text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {magicPending ? "Sending…" : "Send magic link"}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-muted-foreground">
              No password needed. We&apos;ll email you a sign-in link.
            </p>

            <div className="mt-6 text-center">
              <button
                onClick={() => setShowPassword(true)}
                className="text-xs text-muted-foreground/50 transition-colors hover:text-muted-foreground"
              >
                Sign in with password
              </button>
            </div>
          </>
        ) : (
          <>
            <form onSubmit={handlePasswordSubmit} className="space-y-3">
              <div>
                <label htmlFor="pw-email" className="mb-1.5 block text-sm font-medium">
                  Email address
                </label>
                <input
                  id="pw-email"
                  name="email"
                  type="email"
                  required
                  autoFocus
                  placeholder="you@example.com"
                  className="h-10 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              </div>
              <div>
                <label htmlFor="password" className="mb-1.5 block text-sm font-medium">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  className="h-10 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              </div>

              {passwordState?.error && (
                <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {passwordState.error}
                </p>
              )}

              <button
                type="submit"
                disabled={passwordPending}
                className="h-10 w-full rounded-lg bg-primary text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {passwordPending ? "Signing in…" : "Sign in"}
              </button>
            </form>

            <div className="mt-6 text-center">
              <button
                onClick={() => { setShowPassword(false); setPasswordState(null); }}
                className="text-xs text-muted-foreground/50 transition-colors hover:text-muted-foreground"
              >
                ← Use magic link instead
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
