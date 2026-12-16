import React, { useEffect, useState } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { motion } from "motion/react";
import { Logo, Tagline } from "@/components/ui/Logo";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { isEmail } from "@/lib/utils";
import { Link, useLocation } from "react-router-dom";

export function Login() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, register } = useAuth();
  // Set when a signed-out person opened a page directly (for example by scanning an asset label)
  const wantedPage = (useLocation().state as { from?: string } | null)?.from ?? "";
  const wantedWhat = wantedPage.startsWith("/assets/") ? "this asset" : wantedPage.startsWith("/tasks/") ? "this task" : wantedPage.startsWith("/projects/") ? "this project" : wantedPage ? "that page" : "";

  useEffect(() => {
    const notice = sessionStorage.getItem("auth_notice");
    if (notice) {
      toast.error(notice);
      sessionStorage.removeItem("auth_notice");
    }
  }, []);

  const [formError, setFormError] = useState("");
  const [pendingNotice, setPendingNotice] = useState("");

  // The form uses noValidate, so every rule the browser used to enforce (with its own popup) lives here
  const validationError = () => {
    if (mode === "register" && fullName.trim().length < 2) return "Please enter your full name.";
    if (!isEmail(email)) return "Please enter a valid email address.";
    if (mode === "register" && password.length < 8) return "Password must be at least 8 characters.";
    if (!password) return "Please enter your password.";
    return "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = validationError();
    setFormError(problem);
    if (problem) return;
    setIsSubmitting(true);

    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        const result = await register(fullName, email, password);
        if (result.pending) {
          // Account saved but not usable yet: back to sign-in with a clear note
          setPendingNotice(result.message ?? "Your account is waiting for a manager's approval.");
          setMode("login");
          setPassword("");
        } else {
          toast.success("Account created successfully.");
        }
      }
    } catch (error: any) {
      setFormError(error.message || "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-[1.05fr_1fr] font-sans selection:bg-orange-100 transition-colors bg-[#f6f3ec] dark:bg-slate-950">
      <BrandPanel />

      <div className="relative flex flex-col items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-10 flex justify-center">
            <Logo size="md" variant="black" tagline />
          </div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="mb-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-orange-600 dark:text-orange-400 mb-3">
              {mode === "login" ? "Sign in" : "New account"}
            </p>
            <h2 className="text-4xl font-extrabold text-[#121212] dark:text-white tracking-tight leading-tight">
              {mode === "login" ? "Welcome back" : "Create your workspace account"}
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 mt-3">
              {mode === "login" && (wantedWhat ? `Sign in to open ${wantedWhat}.` : "Sign in with your login credentials.")}
            </p>
          </motion.div>

        <form className="space-y-5 w-full" onSubmit={handleSubmit} noValidate>
          {mode === "register" && (
            <div className="space-y-1.5">
              <label htmlFor="fullName" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Full Name
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="block w-full input px-4 py-3 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none transition-all"
                placeholder="Alex Manager"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="email" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="block w-full input px-4 py-3 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none transition-all"
              placeholder="name@company.com"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              Password
            </label>
            <div className="relative group">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                required
                minLength={mode === "register" ? 8 : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full input px-4 py-3 pr-12 text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none transition-all"
                placeholder="Minimum 8 characters"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors focus:outline-none"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {mode === "login" && (
              <div className="text-right">
                <Link to="/forgot-password" className="inline-block py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">Forgot password?</Link>
              </div>
            )}
          </div>

          {pendingNotice && !formError && (
            <div role="status" className="p-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-200 dark:border-emerald-800">
              Thanks for signing up. {pendingNotice}
            </div>
          )}
          {formError && (
            <div role="alert" className="p-3 text-sm font-semibold text-red-600 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
              {formError}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full justify-center items-center gap-2 btn-primary py-3.5 px-4 text-sm font-bold disabled:opacity-70"
          >
            {isSubmitting ? "Please wait..." : mode === "login" ? (wantedWhat ? "Sign in and continue" : "Sign in to Dashboard") : "Create Account"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setFormError("");
          }}
          className="mt-4 py-2 text-sm text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
        >
          {mode === "login" ? "Need an account? Register" : "Already have an account? Sign in"}
        </button>

        <p className="mt-12 text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-400 text-center">
          &copy; 2026 Trackora • All rights reserved
        </p>
        </div>
      </div>
    </div>
  );
}

// Left side (large screens only): the brand and what the product does, in plain words
function BrandPanel() {
  return (
    <aside className="hidden lg:flex relative flex-col justify-between overflow-hidden bg-gradient-to-br from-[#ff7b3a] to-[#e03d08] p-14 text-white">
      {/* a huge faint arrow in the corner: the logo's shape, used as a pattern */}
      <svg aria-hidden viewBox="0 0 100 100" className="pointer-events-none absolute -right-24 -bottom-24 h-[34rem] w-[34rem] opacity-[0.10]">
        <path d="M30 31L47 50L30 69" fill="none" stroke="#fff" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M52 24L74 50L52 76" fill="none" stroke="#fff" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
      </svg>

      <div className="relative flex items-center gap-3">
        <div className="h-20 w-20 rounded-[1.4rem] bg-white grid place-items-center">
          <svg viewBox="0 0 100 100" className="h-12 w-12" aria-hidden>
            <path d="M30 31L47 50L30 69" fill="none" stroke="#f2470f" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" opacity=".6" />
            <path d="M52 24L74 50L52 76" fill="none" stroke="#f2470f" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        {/* name and tagline in a column, so the tagline sits right under "Trackora" */}
        <div className="flex flex-col items-start">
          <span className="text-5xl font-bold leading-none tracking-tight">Trackora</span>
          <Tagline className="text-[12px] text-white/85" />
        </div>
      </div>

      <div className="relative">
        <h1 className="text-5xl xl:text-6xl font-extrabold leading-[1.02] tracking-tight">
          Know where
          <br />
          everything is.
        </h1>
        <p className="mt-5 max-w-md text-lg text-white/85">Tasks, projects and company assets, moving forward in one clear line.</p>
        <ul className="mt-10 max-w-md space-y-3 text-lg font-semibold">
          {["Plan projects and tasks", "Track every company asset", "See who has what, instantly"].map((line) => (
            <li key={line} className="flex items-center gap-3">
              <svg viewBox="0 0 100 100" className="h-5 w-5 shrink-0" aria-hidden>
                <path d="M34 22L62 50L34 78" fill="none" stroke="#fff" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {line}
            </li>
          ))}
        </ul>
      </div>

      {/* keeps the headline block centred now that the tagline moved up under the logo */}
      <div aria-hidden className="h-10" />
    </aside>
  );
}
