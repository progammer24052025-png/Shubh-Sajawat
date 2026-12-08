"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import type { User } from "firebase/auth";
import { ExternalLink, Eye, EyeOff, Image as ImageIcon, Inbox, LayoutDashboard, Layers, Lock, LogOut, Mail, Package, Settings, ShieldCheck } from "lucide-react";
import { checkAdmin, databaseUrlProblem, firebaseReady, login, logout, onAuth, resetPassword, type AdminCheck } from "@/lib/firebase";
import { cn } from "@/lib/utils";
import { AdminSearch } from "./admin-search";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/collections", label: "Collections", icon: Layers },
  { href: "/admin/gallery", label: "Gallery", icon: ImageIcon },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

const AdminContext = createContext<{ user: User } | null>(null);
export const useAdmin = () => useContext(AdminContext)!;

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [allowed, setAllowed] = useState<AdminCheck | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(
    () =>
      onAuth(async (u) => {
        setUser(u);
        setAllowed(null);
        setAllowed(u ? await checkAdmin(u.uid) : null);
      }),
    [attempt],
  );

  if (!firebaseReady) return databaseUrlProblem ? <DatabaseUrlNotice value={databaseUrlProblem} /> : <SetupNotice />;
  if (user === undefined || (user && allowed === null)) return <CheckingAccess />;
  if (!user) return <LoginForm />;
  if (allowed === "unreachable")
    return (
      <Centered>
        <h1 className="text-2xl font-semibold text-maroon-900">Can&apos;t reach the database</h1>
        <p className="mt-2 max-w-md text-sm text-ink-soft">
          You signed in, but the Realtime Database didn&apos;t answer. Check that <code>NEXT_PUBLIC_FIREBASE_DATABASE_URL</code> in Vercel is the
          address shown at the top of Firebase → Realtime Database → Data (it ends in <code>firebasedatabase.app</code> or <code>firebaseio.com</code>),
          then redeploy. It can also be a slow or blocked network.
        </p>
        <div className="mt-5 flex gap-2">
          <button className="btn btn-primary" onClick={() => setAttempt((n) => n + 1)}>Try again</button>
          <button className="btn btn-outline" onClick={() => logout()}>Sign out</button>
        </div>
      </Centered>
    );
  if (allowed !== "admin")
    return (
      <Centered>
        <h1 className="text-2xl font-semibold text-maroon-900">No admin access</h1>
        <p className="mt-2 max-w-sm text-sm text-ink-soft">
          You're signed in as {user.email}, but this account isn't an admin yet. Ask the owner to add your user ID in Firebase:
        </p>
        <code className="mt-3 block rounded-lg bg-cream-100 px-3 py-2 text-xs">shubh/admins/{user.uid} = true</code>
        <button className="btn btn-outline mt-5" onClick={() => logout()}>
          Sign out
        </button>
      </Centered>
    );

  return (
    <AdminContext.Provider value={{ user }}>
      <div className="min-h-dvh bg-cream-50 lg:grid lg:grid-cols-[240px_1fr]">
        <aside className="border-b border-gold-100 bg-maroon-900 text-cream-100 lg:sticky lg:top-0 lg:h-dvh lg:border-b-0">
          <div className="flex items-center justify-between gap-2 px-4 py-4 lg:block">
            <Link href="/admin" className="flex items-center gap-2.5">
              <img src="/logo.jpg" alt="" className="h-9 w-9 rounded-full bg-white" />
              <span>
                <span className="block font-[family-name:var(--font-script)] text-xl font-bold text-gold-300">Shubh Sajawat</span>
                <span className="block text-[10px] uppercase tracking-[0.2em] text-cream-200/70">Admin</span>
              </span>
            </Link>
            <div className="flex items-center gap-1 lg:hidden">
              <AdminSearch variant="icon" />
              <button onClick={() => logout()} className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-cream-200/80 hover:bg-white/10">
                <LogOut className="h-3.5 w-3.5" /> Sign out
              </button>
            </div>
          </div>
          <AdminSearch variant="sidebar" />
          <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-3 lg:pb-0">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium",
                    active ? "bg-white/15 text-white" : "text-cream-200/75 hover:bg-white/10 hover:text-white",
                  )}
                >
                  <Icon className="h-4 w-4" /> {label}
                </Link>
              );
            })}
          </nav>
          <div className="hidden px-3 pt-6 lg:block">
            <Link href="/" target="_blank" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-cream-200/75 hover:bg-white/10 hover:text-white">
              <ExternalLink className="h-4 w-4" /> View website
            </Link>
            <button onClick={() => logout()} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-cream-200/75 hover:bg-white/10 hover:text-white">
              <LogOut className="h-4 w-4" /> Sign out
            </button>
            <p className="mt-4 truncate px-3 text-[11px] text-cream-200/50">{user.email}</p>
          </div>
        </aside>
        <div className="min-w-0 px-4 py-6 sm:px-8 sm:py-8">{children}</div>
      </div>
    </AdminContext.Provider>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return <div className="festive-bg flex min-h-dvh flex-col items-center justify-center px-4 text-center text-ink-soft">{children}</div>;
}

function CheckingAccess() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-maroon-900 px-4 text-center">
      <div className="relative">
        <span className="absolute inset-0 animate-ping rounded-full bg-gold-300/25 [animation-duration:2s]" aria-hidden />
        <img src="/icons/icon-192.png" alt="" className="relative h-20 w-20 rounded-full ring-2 ring-gold-300" />
      </div>
      <p className="mt-6 font-[family-name:var(--font-script)] text-2xl font-bold text-gold-300">Shubh Sajawat</p>
      <p className="mt-1 text-sm text-cream-200/80" role="status">Checking your access…</p>
    </div>
  );
}

function authMessage(code: string) {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
    case "auth/invalid-email":
      return "Email or password is incorrect.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a minute and try again.";
    case "auth/network-request-failed":
      return "No internet connection. Check your network and try again.";
    case "auth/user-disabled":
      return "This staff account has been turned off. Ask the owner.";
    case "auth/unauthorized-domain":
      return "This website address isn't allowed yet. Add it in Firebase → Authentication → Settings → Authorized domains.";
    default:
      return "Sign-in failed. Please try again.";
  }
}

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await login(email, password);
    } catch (err) {
      setError(authMessage((err as { code?: string }).code ?? ""));
    } finally {
      setBusy(false);
    }
  }

  async function forgot() {
    setError("");
    setNotice("");
    if (!email.trim()) {
      setError("Type your email above first, then press “Forgot password?”.");
      return;
    }
    try {
      await resetPassword(email);
    } catch (err) {
      const code = (err as { code?: string }).code ?? "";
      if (code === "auth/network-request-failed" || code === "auth/too-many-requests") {
        setError(authMessage(code));
        return;
      }
    }
    // Same message either way, so the form doesn't reveal which emails are staff accounts.
    setNotice("If this email belongs to a staff account, a reset link is on its way. Check your inbox and spam folder.");
  }

  return (
    <div className="grid min-h-dvh bg-cream-50 lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-maroon-900 text-cream-50 lg:flex lg:flex-col lg:items-center lg:justify-center lg:px-12">
        <div className="absolute inset-0 mandala-dots opacity-[0.12]" aria-hidden />
        <div className="absolute inset-6 rounded-[2rem] border border-gold-300/30" aria-hidden />
        <div className="absolute inset-8 rounded-[1.75rem] border border-gold-300/15" aria-hidden />
        <div className="relative flex flex-col items-center text-center">
          <img src="/icons/icon-512.png" alt="Shubh Sajawat logo" className="h-44 w-44 rounded-full bg-white p-1 shadow-[0_0_0_6px_rgba(232,199,102,0.25),0_30px_60px_-20px_rgba(0,0,0,0.6)]" />
          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.35em] text-gold-300">Staff portal</p>
          <h2 className="mt-3 font-[family-name:var(--font-script)] text-5xl font-bold text-gold-300">Shubh Sajawat</h2>
          <div className="mt-5 flex items-center gap-3" aria-hidden>
            <span className="h-px w-14 bg-gold-300/60" />
            <span className="h-1.5 w-1.5 rotate-45 bg-gold-300" />
            <span className="h-px w-14 bg-gold-300/60" />
          </div>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-cream-200/80">Festive décor, beautifully curated. Manage products, photos, gallery and enquiries from one place.</p>
        </div>
      </aside>

      <main className="festive-bg flex items-center justify-center px-4 py-10">
        <form onSubmit={submit} className="w-full max-w-sm rounded-[1.75rem] border-2 border-gold-300/60 bg-white p-1.5 shadow-[0_24px_60px_-30px_rgba(61,12,23,0.45)]">
          <div className="rounded-[1.4rem] border border-gold-100 bg-cream-50 px-6 py-8 sm:px-8">
            <img src="/icons/icon-192.png" alt="" className="mx-auto h-20 w-20 rounded-full ring-2 ring-gold-300 lg:hidden" />
            <p className="mt-4 text-center text-xs font-semibold uppercase tracking-[0.3em] text-saffron-600 lg:mt-0">Welcome back</p>
            <h1 className="mt-2 text-center text-3xl font-semibold text-maroon-900">Staff sign in</h1>

            <label className="label mt-7" htmlFor="admin-email">Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-600" />
              <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="field pl-10" placeholder="you@example.com" />
            </div>

            <div className="mt-4 flex items-center justify-between">
              <label className="label mb-0" htmlFor="admin-password">Password</label>
              <button type="button" onClick={forgot} className="text-xs font-semibold text-maroon-700 hover:text-maroon-900 hover:underline">
                Forgot password?
              </button>
            </div>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-600" />
              <input id="admin-password" type={show ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="field px-10" />
              <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-ink-soft hover:bg-gold-50 hover:text-maroon-700">
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {error && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
            {notice && <p role="status" className="mt-4 rounded-xl border border-teal-100 bg-teal-50 px-3 py-2 text-sm text-teal-800">{notice}</p>}

            <button disabled={busy} className="btn btn-primary mt-6 w-full disabled:opacity-60">
              {busy ? "Signing in…" : "Sign in"}
            </button>
            <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-ink-soft">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-600" /> Secure staff access only
            </p>
            <Link href="/" className="mt-3 block text-center text-xs font-medium text-ink-soft hover:text-maroon-700">← Back to website</Link>
          </div>
        </form>
      </main>
    </div>
  );
}

function DatabaseUrlNotice({ value }: { value: string }) {
  return (
    <Centered>
      <div className="card max-w-lg p-7 text-left">
        <h1 className="text-2xl font-semibold text-maroon-900">Database address is wrong</h1>
        <p className="mt-2 text-sm">
          <code>NEXT_PUBLIC_FIREBASE_DATABASE_URL</code> is set to:
        </p>
        <code className="mt-2 block break-all rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-500">{value}</code>
        <p className="mt-3 text-sm">
          That is not a Realtime Database address. In Firebase open <strong>Build → Realtime Database → Data</strong> and copy the link shown at the
          top of the data tree. It looks like:
        </p>
        <code className="mt-2 block break-all rounded-lg bg-teal-50 px-3 py-2 text-xs text-teal-600">https://your-project-default-rtdb.asia-southeast1.firebasedatabase.app</code>
        <p className="mt-3 text-sm">Paste it into Vercel → Settings → Environment Variables, then redeploy.</p>
        <Link href="/" className="btn btn-outline mt-6">Back to website</Link>
      </div>
    </Centered>
  );
}

function SetupNotice() {
  return (
    <Centered>
      <div className="card max-w-lg p-7 text-left">
        <h1 className="text-2xl font-semibold text-maroon-900">Admin needs Firebase</h1>
        <p className="mt-2 text-sm">
          The website is running on the built-in starter catalogue. To edit products, photos and settings here, connect a Firebase project:
        </p>
        <ol className="mt-4 list-decimal space-y-1.5 pl-5 text-sm">
          <li>Create a Firebase project with Realtime Database and Email/Password sign-in.</li>
          <li>Add the <code>NEXT_PUBLIC_FIREBASE_*</code> variables (see <code>.env.example</code>) in Vercel → Settings → Environment Variables.</li>
          <li>Publish <code>firebase-rules.json</code> as the database rules and add your user as an admin.</li>
          <li>Redeploy. Full steps are in <code>README.md</code>.</li>
        </ol>
        <Link href="/" className="btn btn-outline mt-6">Back to website</Link>
      </div>
    </Centered>
  );
}

export function AdminTitle({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl font-semibold text-maroon-900">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink-soft">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}
