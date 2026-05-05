import { Link, NavLink } from "react-router-dom";
import type { ReactNode } from "react";

const navLink =
  "rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-white/80 data-[active]:bg-white data-[active]:shadow-sm data-[active]:text-teal-800";

const sidebarClass = (active: boolean) =>
  `rounded-lg px-3 py-2 text-sm ${
    active ? "bg-teal-50 font-semibold text-teal-900" : "text-slate-700 hover:bg-slate-50"
  }`;

export function AppShell({
  title,
  eyebrow,
  subtitle,
  sidebarActive,
  children,
  rightSlot,
}: {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  sidebarActive: "dashboard" | "courses" | "library" | "quiz" | "history";
  children: ReactNode;
  rightSlot?: ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200/80 bg-white/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 lg:px-6">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-sm font-bold text-white shadow-sm">
              S
            </span>
            <span className="font-display text-lg font-semibold tracking-tight text-slate-900">
              ScholarMind
            </span>
          </Link>
          <nav className="hidden items-center gap-1 sm:flex">
            <NavLink to="/" className={navLink} end>
              Dashboard
            </NavLink>
            <NavLink to="/courses" className={navLink}>
              Courses
            </NavLink>
            <NavLink to="/library" className={navLink}>
              Library
            </NavLink>
          </nav>
          {rightSlot}
        </div>
        <nav className="mx-auto flex max-w-6xl flex-wrap gap-2 border-t border-slate-100 bg-white/95 px-4 py-2 sm:hidden lg:px-6">
          <NavLink to="/" className={navLink} end>
            Dashboard
          </NavLink>
          <NavLink to="/courses" className={navLink}>
            Courses
          </NavLink>
          <NavLink to="/library" className={navLink}>
            Library
          </NavLink>
          <NavLink to="/active" className={navLink}>
            Active
          </NavLink>
          <NavLink to="/history" className={navLink}>
            History
          </NavLink>
        </nav>
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[220px_1fr] lg:px-6">
        <aside className="hidden lg:block">
          <div className="sticky top-6 rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Navigate
            </p>
            <nav className="flex flex-col gap-1">
              <NavLink to="/" end className={() => sidebarClass(sidebarActive === "dashboard")}>
                Dashboard
              </NavLink>
              <NavLink to="/courses" className={() => sidebarClass(sidebarActive === "courses")}>
                Courses
              </NavLink>
              <NavLink to="/library" className={() => sidebarClass(sidebarActive === "library")}>
                Library
              </NavLink>
              <NavLink to="/active" className={() => sidebarClass(sidebarActive === "quiz")}>
                Active Quiz
              </NavLink>
              <NavLink to="/history" className={() => sidebarClass(sidebarActive === "history")}>
                History
              </NavLink>
            </nav>
            <div className="mt-6 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              <p className="font-semibold text-slate-800">Study Mode</p>
              <p className="mt-1 text-slate-500">Deep Focus Active</p>
            </div>
          </div>
        </aside>

        <main>
          <div className="mb-6">
            {eyebrow ? (
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-800">
                {eyebrow}
              </p>
            ) : null}
            <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
              {title}
            </h1>
            {subtitle ? <p className="mt-2 max-w-2xl text-sm text-slate-600">{subtitle}</p> : null}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
