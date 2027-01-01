"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LearnNovaLogo, LearnNovaMark } from "@/components/Icons";
import { Eye, EyeOff } from "lucide-react";
import { authClient } from "@/lib/auth/client";

export function GoogleLogo({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

export default function SignInPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const emailInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isPending && session?.user) {
      router.replace("/app");
    }
  }, [session, isPending, router]);

  const finishAuthentication = () => {
    const nextPath = new URLSearchParams(window.location.search).get("next");
    router.replace(nextPath?.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/app");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setIsLoading(true);

    try {
      if (isSignUp) {
        const { error } = await authClient.signUp.email({
          email: email.trim(),
          password,
          name: name.trim() || email.trim().split("@")[0],
        });
        if (error) {
          setErrorMessage(error.message || "Failed to create account. Please try again.");
          setIsLoading(false);
          return;
        }
      } else {
        const { error } = await authClient.signIn.email({
          email: email.trim(),
          password,
        });
        if (error) {
          const errText = error.message || "";
          if (errText.includes("403") || errText.includes("credentials") || errText.includes("not found")) {
            setErrorMessage("Account not found or invalid password. Please click 'Sign up' below to create a new account.");
          } else {
            setErrorMessage(errText || "Invalid email or password. If you don't have an account, click 'Sign up' below.");
          }
          setIsLoading(false);
          return;
        }
      }
      finishAuthentication();
    } catch (err: unknown) {
      const errObj = err as { message?: string };
      setErrorMessage(errObj?.message || "An unexpected error occurred.");
      setIsLoading(false);
    }
  };

  const handleOAuth = async (providerName: "google" | "github") => {
    setErrorMessage("");
    setSuccessMessage("");
    setIsLoading(true);

    try {
      const callbackURL = `${window.location.origin}/app`;
      await authClient.signIn.social({
        provider: providerName,
        callbackURL,
      });
    } catch (err: unknown) {
      const errObj = err as { message?: string };
      const msg = errObj?.message || "";
      if (msg.includes("403")) {
        setErrorMessage("Access denied (HTTP 403). Please make sure you have created an account via 'Sign up' below, or that the current domain is authorized in Neon Auth.");
      } else {
        setErrorMessage(msg || `Failed to sign in with ${providerName}.`);
      }
      setIsLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    setErrorMessage("");
    setSuccessMessage("");

    if (!email.trim()) {
      setErrorMessage("Enter your email address first, then request a password reset.");
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await authClient.forgetPassword.emailOtp({
        email: email.trim(),
      });
      if (error) {
        setErrorMessage(error.message || "Failed to send reset instructions.");
      } else {
        setSuccessMessage("Password reset instructions sent. Please check your inbox.");
      }
    } catch (err: unknown) {
      const errObj = err as { message?: string };
      setErrorMessage(errObj?.message || "Failed to send reset email.");
    } finally {
      setIsLoading(false);
    }
  };

  const canSubmit = Boolean(email.trim() && password.length >= 6);

  return (
    <div className="min-h-screen bg-[#121212] text-white flex flex-col md:flex-row selection:bg-white/20">
      {/* Left Sidebar: LearnNova Intro */}
      <aside className="w-full md:w-[270px] lg:w-[290px] bg-[#1a1a1a] border-b md:border-b-0 md:border-r border-white/[0.08] p-6 sm:p-7 flex flex-col justify-between shrink-0">
        <div>
          <Link href="/" className="inline-block hover:opacity-90 transition-opacity">
            <LearnNovaLogo className="h-6 text-white" />
          </Link>

          <div className="mt-6 md:mt-10 space-y-3 text-[13px] leading-relaxed text-neutral-300">
            <h2 className="text-[15px] font-semibold text-white">
              Welcome to LearnNova
            </h2>
            <p className="text-neutral-200">An AI tutor made for you.</p>
            <p>
              LearnNova turns learning materials into concise notes, interactive
              tutoring, flashcards, and personalized tests.
            </p>
            <p className="hidden md:block text-neutral-400">
              We are continuously improving the platform and welcome your feedback.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsSignUp(false);
            setErrorMessage("");
            setSuccessMessage("");
            emailInputRef.current?.focus();
          }}
          className="hidden md:block w-full py-2.5 px-5 mt-8 rounded-full bg-white hover:bg-neutral-200 text-neutral-950 font-semibold text-sm transition-colors cursor-pointer"
        >
          Sign in
        </button>
      </aside>

      {/* Right Pane: Auth Form */}
      <main className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-[380px] flex flex-col items-center">
          <Link
            href="/"
            aria-label="LearnNova Home"
            className="mb-4 text-white hover:opacity-85 transition-opacity"
          >
            <LearnNovaMark className="w-8 h-8" />
          </Link>

          <h1 className="text-2xl sm:text-[26px] font-semibold text-white tracking-tight text-center mb-1.5">
            {isSignUp ? "Create your account" : "Welcome back"}
          </h1>

          <p className="text-sm text-neutral-400 text-center mb-7">
            {isSignUp
              ? "Start your learning journey with LearnNova."
              : "Let's continue your learning journey."}
          </p>

          {errorMessage && (
            <div
              role="alert"
              className="mb-5 w-full rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-left text-xs leading-5 text-red-300"
            >
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="mb-5 w-full rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-left text-xs leading-5 text-emerald-300"
            >
              {successMessage}
            </div>
          )}

          {/* Social Logins */}
          <div className="w-full space-y-3 mb-5">
            <button
              type="button"
              onClick={() => handleOAuth("google")}
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-xl bg-[#181818] hover:bg-[#222222] border border-white/[0.1] text-sm font-medium text-white flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            >
              <GoogleLogo className="w-4 h-4" />
              <span>Continue with Google</span>
            </button>

            <button
              type="button"
              onClick={() => handleOAuth("github")}
              disabled={isLoading}
              className="w-full py-3 px-4 rounded-xl bg-[#181818] hover:bg-[#222222] border border-white/[0.1] text-sm font-medium text-white flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg className="w-4 h-4 text-white fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
              <span>Continue with GitHub</span>
            </button>
          </div>

          {/* Divider */}
          <div className="w-full flex items-center gap-3 my-2 mb-5">
            <div className="flex-1 h-px bg-white/[0.08]" />
            <span className="text-xs text-neutral-400 select-none">
              or continue with
            </span>
            <div className="flex-1 h-px bg-white/[0.08]" />
          </div>

          {/* Email / Password Form */}
          <form onSubmit={handleSubmit} className="w-full space-y-3">
            {isSignUp && (
              <input
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full px-4 py-3 rounded-xl bg-[#181818] border border-white/[0.1] text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/35 transition-colors"
              />
            )}

            <input
              ref={emailInputRef}
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full px-4 py-3 rounded-xl bg-[#181818] border border-white/[0.1] text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/35 transition-colors"
            />

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                autoComplete={isSignUp ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-4 py-3 pr-11 rounded-xl bg-[#181818] border border-white/[0.1] text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/35 transition-colors"
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {!isSignUp && (
              <div className="text-right">
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  disabled={isLoading}
                  className="text-xs text-neutral-400 hover:text-white transition-colors cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 px-6 rounded-full font-semibold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2 mt-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                canSubmit
                  ? "bg-white hover:bg-neutral-200 text-neutral-950"
                  : "bg-neutral-400/75 hover:bg-neutral-300 text-neutral-950"
              }`}
            >
              {isLoading ? (
                <span>{isSignUp ? "Creating your account..." : "Signing you in..."}</span>
              ) : (
                <span>{isSignUp ? "Sign Up" : "Sign In"}</span>
              )}
            </button>
          </form>

          {/* Toggle between Sign In / Sign Up */}
          <div className="mt-6 text-xs text-neutral-400">
            {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setErrorMessage("");
                setSuccessMessage("");
              }}
              className="font-semibold text-white hover:underline cursor-pointer ml-0.5"
            >
              {isSignUp ? "Sign in" : "Sign up"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
