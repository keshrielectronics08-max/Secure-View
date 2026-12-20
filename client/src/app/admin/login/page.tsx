"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { apiFetch, ApiRequestError, setToken } from "@/lib/api";
import { Logo, LogoMark } from "@/components/ui/Logo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch<{ token: string }>("/admin/auth/login", {
        method: "POST",
        body: { email, password },
      });
      setToken(data.token);
      router.replace("/admin");
    } catch (loginError) {
      setError(
        loginError instanceof ApiRequestError
          ? loginError.message
          : "Could not sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-navy p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.7) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="pointer-events-none absolute -right-24 top-1/3 h-[320px] w-[320px] rounded-full bg-accent/30 blur-3xl" />

        <div className="relative">
          <Logo light />
        </div>

        <div className="relative max-w-md">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white">
            <ShieldCheck className="h-3.5 w-3.5" /> Secure admin
          </span>
          <h1 className="mt-5 text-3xl font-bold leading-tight text-white">
            Control your security business from one place.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-navy-100/80">
            Manage projects, estimator pricing, quotations and customer leads without touching a
            line of code.
          </p>
          <ul className="mt-7 space-y-3 text-sm text-navy-100">
            {[
              "Publish projects and solutions",
              "Edit every estimator price",
              "Track quotations and leads",
              "Download quotation PDFs",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-accent" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-navy-200/60">
          © {new Date().getFullYear()} SecureView. Authorised access only.
        </p>
      </div>

      <div className="flex items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-sm">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 transition hover:text-navy">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to website
          </Link>

          <div className="mt-8 lg:hidden">
            <LogoMark className="h-12 w-12" />
          </div>

          <h1 className="mt-6 text-2xl font-bold tracking-tight text-slate-900">Admin sign in</h1>
          <p className="mt-1 text-sm text-slate-500">
            Use the admin credentials configured for this deployment.
          </p>

          {error && (
            <div className="mt-5 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block">
              <span className="admin-label">Email address</span>
              <span className="relative block">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="admin@secureview.in"
                  autoComplete="username"
                  required
                  className="admin-input !py-2.5 !pl-9"
                />
              </span>
            </label>

            <label className="block">
              <span className="admin-label">Password</span>
              <span className="relative block">
                <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  className="admin-input !py-2.5 !pl-9 !pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </span>
            </label>

            <button type="submit" disabled={loading} className="btn-primary w-full !rounded-lg">
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Signing in…" : "Sign in to dashboard"}
            </button>
          </form>

          <p className="mt-6 text-center text-[11px] leading-relaxed text-slate-400">
            Protected by JWT authentication and rate limiting.
            <br />
            Seed credentials can be changed in <code className="rounded bg-slate-100 px-1 py-0.5">server/.env</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
