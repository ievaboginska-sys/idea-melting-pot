"use client";

import Link from "next/link";
import { useActionState, useEffect } from "react";
import type { AuthState } from "./actions";

type Props = {
  mode: "login" | "signup";
  action: (prev: AuthState, formData: FormData) => Promise<AuthState>;
};

export function AuthForm({ mode, action }: Props) {
  const [state, formAction, pending] = useActionState(action, { error: "" });
  const isLogin = mode === "login";

  // Full page load after login/signup so the root-layout header re-renders.
  useEffect(() => {
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full reload on purpose
    if (state.ok) window.location.assign("/");
  }, [state.ok]);

  return (
    <div className="mx-auto w-full max-w-sm rounded-2xl border border-orange-200 bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-2xl font-bold">
        {isLogin ? "Log in" : "Create an account"}
      </h1>
      <form action={formAction} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm font-medium">
          Email
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className="rounded-lg border border-gray-300 px-3 py-2 font-normal focus:border-orange-500 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Password
          <input
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete={isLogin ? "current-password" : "new-password"}
            className="rounded-lg border border-gray-300 px-3 py-2 font-normal focus:border-orange-500 focus:outline-none"
          />
        </label>
        {state.error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" aria-live="polite">
            {state.error}
          </p>
        )}
        <button
          disabled={pending}
          className="rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
        >
          {pending || state.ok ? "Please wait…" : isLogin ? "Log in" : "Sign up"}
        </button>
      </form>
      <p className="mt-4 text-sm text-gray-600">
        {isLogin ? "No account yet? " : "Already have an account? "}
        <Link
          href={isLogin ? "/signup" : "/login"}
          className="font-medium text-orange-600 hover:underline"
        >
          {isLogin ? "Sign up" : "Log in"}
        </Link>
      </p>
    </div>
  );
}
