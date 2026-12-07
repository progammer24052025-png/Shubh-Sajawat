"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import type { User } from "firebase/auth";
import { ExternalLink, Image as ImageIcon, Inbox, LayoutDashboard, Layers, LogOut, Package, Settings } from "lucide-react";
import { checkAdmin, databaseUrlProblem, firebaseReady, login, logout, onAuth, type AdminCheck } from "@/lib/firebase";
import { cn } from "@/lib/utils";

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
  if (user === undefined || (user && allowed === null)) return <Centered>Checking your access…</Centered>;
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
            <button onClick={() => logout()} className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-cream-200/80 hover:bg-white/10 lg:hidden">
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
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

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(email, password);
    } catch {
      setError("Email or password is incorrect.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Centered>
      <form onSubmit={submit} className="card w-full max-w-sm p-7 text-left">
        <img src="/logo.jpg" alt="" className="mx-auto h-16 w-16 rounded-full" />
        <h1 className="mt-3 text-center text-2xl font-semibold text-maroon-900">Staff sign in</h1>
        <label className="label mt-6" htmlFor="admin-email">Email</label>
        <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
        <label className="label mt-4" htmlFor="admin-password">Password</label>
        <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="field" />
        {error && <p className="mt-3 text-sm text-rose-500">{error}</p>}
        <button disabled={busy} className="btn btn-primary mt-6 w-full disabled:opacity-60">
          {busy ? "Signing in…" : "Sign in"}
        </button>
        <Link href="/" className="mt-4 block text-center text-xs text-ink-soft hover:text-maroon-700">← Back to website</Link>
      </form>
    </Centered>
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
