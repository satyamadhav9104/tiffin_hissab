"use client";

import { useState, useTransition } from "react";
import { useSearchParams, useRouter } from "next/navigation";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const searchParams = useSearchParams();
  const router = useRouter();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error || "Invalid credentials");
        return;
      }
      const redirect = searchParams.get("redirect") || "/";
      startTransition(() => router.replace(redirect));
    } catch {
      setError("Something went wrong");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="rounded-2xl bg-white/5 backdrop-blur-md shadow-[0_0_0_1px_rgba(255,255,255,0.06)] overflow-hidden">
          <div className="px-6 pt-6 pb-2 text-center">
            <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#6d5efc] text-white shadow">
              <span className="text-[13px] font-bold uppercase tracking-wide">tiffin</span>
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-gray-100">Welcome back</h1>
            <p className="mt-1 text-sm text-gray-400">Sign in to continue</p>
          </div>

          <form onSubmit={handleSubmit} className="px-6 pb-6">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-300 mb-1">Username</label>
              <div className="relative">
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-gray-100 placeholder:text-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-white/10"
                  placeholder="satyam"
                  autoComplete="username"
                />
              </div>
            </div>

            <div className="mb-2">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-gray-300">Password</label>
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="text-xs text-gray-400 hover:text-gray-200"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-gray-100 placeholder:text-gray-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-white/10"
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
              </div>
            </div>

            {error ? (
              <div className="mt-3 mb-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isPending}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#6d5efc] hover:bg-[#5a4cf1] px-4 py-2.5 text-white shadow disabled:opacity-60"
            >
              {isPending ? (
                <>
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path></svg>
                  Signing in...
                </>
              ) : (
                <>Sign in</>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}


