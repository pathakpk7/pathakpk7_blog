"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { ArrowLeft, Check, AlertCircle, Loader2, Eye, EyeOff } from "lucide-react";
import { validateUsername } from "@/lib/validation/username";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

interface SpatialAuthViewProps {
  initialMode: "login" | "signup";
}

export function SpatialAuthView({ initialMode }: SpatialAuthViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [usernameStatus, setUsernameStatus] = useState<{
    checking: boolean;
    available?: boolean;
    error?: string;
  }>({ checking: false });

  useEffect(() => {
    setMode(initialMode);
    setError("");
  }, [initialMode]);

  useEffect(() => {
    if (mode !== "signup" || !username.trim()) {
      setUsernameStatus({ checking: false });
      return;
    }

    const val = validateUsername(username);
    if (!val.valid) {
      setUsernameStatus({ checking: false, available: false, error: val.error });
      return;
    }

    setUsernameStatus({ checking: true });
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/profile/check-username?username=${encodeURIComponent(val.cleanUsername || "")}`
        );
        const data = await res.json();
        if (data.available) {
          setUsernameStatus({ checking: false, available: true });
        } else {
          setUsernameStatus({
            checking: false,
            available: false,
            error: data.error || "Username is already taken.",
          });
        }
      } catch {
        setUsernameStatus({ checking: false });
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [username, mode]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Invalid email or password. Please try again.");
        setLoading(false);
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const val = validateUsername(username);
    if (!val.valid) {
      setError(val.error || "Please enter a valid username.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          username: (val.cleanUsername || username).toLowerCase().trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to create account. Please check your details.");
        setLoading(false);
        return;
      }

      await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Spatial Bar */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center space-x-2 px-4 py-2 rounded-full spatial-panel text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to ThePathak.tech</span>
        </Link>
        <div className="spatial-panel rounded-full p-0.5">
          <ThemeToggle />
        </div>
      </div>

      {/* Centered Auth Card */}
      <div className="my-auto py-10 flex items-center justify-center">
        <div className="w-full max-w-md spatial-panel-strong rounded-3xl p-7 sm:p-9 space-y-6">
          {/* Brand Header */}
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="relative w-11 h-11 rounded-2xl overflow-hidden bg-[#0d1117] border border-white/15 flex items-center justify-center shadow-sm">
              <Image
                src="/emblem.png"
                alt="ThePathak.tech"
                fill
                sizes="44px"
                className="object-contain p-1"
                priority
                unoptimized
              />
            </div>
            <div className="space-y-1">
              <h1 className="font-serif-editorial text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                {mode === "login" ? "Welcome back" : "Create your account"}
              </h1>
              <p className="text-xs text-muted-foreground">
                {mode === "login"
                  ? "Sign in to access your library, bookmarks, and discussions."
                  : "Join ThePathak.tech to bookmark dispatches and join discussions."}
              </p>
            </div>
          </div>

          {/* Segmented Mode Switch */}
          <div className="grid grid-cols-2 p-1 rounded-full spatial-inset text-xs font-medium">
            <Link
              href={callbackUrl !== "/" ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/login"}
              onClick={(e) => {
                e.preventDefault();
                setMode("login");
                setError("");
              }}
              className={`py-2 text-center rounded-full transition-all ${
                mode === "login"
                  ? "bg-white/95 dark:bg-white/15 text-foreground shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              onClick={(e) => {
                e.preventDefault();
                setMode("signup");
                setError("");
              }}
              className={`py-2 text-center rounded-full transition-all ${
                mode === "signup"
                  ? "bg-white/95 dark:bg-white/15 text-foreground shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Create account
            </Link>
          </div>

          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-600 dark:text-rose-400 flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {mode === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Email address</label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl spatial-inset text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl spatial-inset text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-blue-500 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-full bg-primary hover:bg-blue-500 text-primary-foreground text-sm font-medium transition-colors shadow-sm disabled:opacity-50 flex items-center justify-center space-x-2 cursor-pointer"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{loading ? "Signing in..." : "Sign in"}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignup} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Full name</label>
                <input
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ada Lovelace"
                  className="w-full px-3.5 py-2.5 rounded-xl spatial-inset text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-foreground">Username</label>
                  <span className="text-[11px] font-mono text-muted-foreground">
                    {username.length}/30
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-mono">
                    @
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={30}
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase().trim())}
                    placeholder="handle"
                    className="w-full pl-8 pr-10 py-2.5 rounded-xl spatial-inset text-sm font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-blue-500 transition-colors"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {usernameStatus.checking && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
                    {!usernameStatus.checking && usernameStatus.available && (
                      <Check className="w-4 h-4 text-emerald-500" />
                    )}
                    {!usernameStatus.checking && usernameStatus.error && (
                      <AlertCircle className="w-4 h-4 text-rose-500" />
                    )}
                  </div>
                </div>
                {usernameStatus.error && (
                  <p className="text-[11px] text-rose-500 dark:text-rose-400">{usernameStatus.error}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Email address</label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl spatial-inset text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground">Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 chars"
                    className="w-full px-3.5 py-2.5 rounded-xl spatial-inset text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground">Confirm</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full px-3.5 py-2.5 rounded-xl spatial-inset text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || usernameStatus.checking || Boolean(usernameStatus.error)}
                className="w-full py-2.5 px-4 rounded-full bg-primary hover:bg-blue-500 text-primary-foreground text-sm font-medium transition-colors shadow-sm disabled:opacity-50 flex items-center justify-center space-x-2 cursor-pointer"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{loading ? "Creating account..." : "Create account"}</span>
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Minimal Colophon */}
      <p className="text-center text-xs text-muted-foreground">
        ThePathak.tech — Independent Editorial Publishing
      </p>
    </div>
  );
}
