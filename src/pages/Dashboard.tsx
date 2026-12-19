import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarClock, FolderKanban, LayoutDashboard, Pause, Plus, Users, type LucideIcon } from "lucide-react";
import { listClients, listProjects } from "@/lib/api";
import type { Client, Project } from "@/lib/types";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Skeleton } from "@/components/Skeleton";
import { ProjectStatusBadge } from "@/components/Badge";

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
        <Icon size={20} />
      </div>
      <div>
        <p className="text-2xl font-semibold text-slate-900 dark:text-white">{value}</p>
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
      </div>
    </div>
  );
}

export function Dashboard() {
  const [clients, setClients] = useState<Client[] | null>(null);
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setError(null);
    Promise.all([listClients(), listProjects()])
      .then(([c, p]) => {
        setClients(c);
        setProjects(p);
      })
      .catch((err) => setError(err.message));
  };

  useEffect(load, []);

  if (error) {
    return <ErrorState message={error} onRetry={load} />;
  }

  if (!clients || !projects) {
    return (
      <div>
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  if (clients.length === 0) {
    return (
      <EmptyState
        icon={LayoutDashboard}
        title="Benvenuto in TaskFlow"
        description="Aggiungi il primo cliente per iniziare a organizzare progetti e attivita'."
        action={
          <Link
            to="/clients"
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-medium text-white shadow-soft transition hover:bg-brand-700"
          >
            <Plus size={16} /> Nuovo cliente
          </Link>
        }
      />
    );
  }

  const activeProjects = projects.filter((p) => p.status === "active");
  const onHoldProjects = projects.filter((p) => p.status === "on_hold");
  const upcoming = projects
    .filter((p) => p.due_date && p.status !== "completed")
    .sort((a, b) => (a.due_date! < b.due_date! ? -1 : 1))
    .slice(0, 6);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Dashboard</h1>
        <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
          Panoramica su clienti, progetti e scadenze.
        </p>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <StatCard icon={Users} label="Clienti" value={clients.length} />
        <StatCard icon={FolderKanban} label="Progetti attivi" value={activeProjects.length} />
        <StatCard icon={Pause} label="Progetti in pausa" value={onHoldProjects.length} />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
          <CalendarClock size={18} className="text-brand-600 dark:text-brand-400" /> Prossime scadenze
        </h2>
        {upcoming.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Nessuna scadenza imminente su progetti attivi o in pausa.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {upcoming.map((project) => (
              <li key={project.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <Link
                    to={`/projects/${project.id}`}
                    className="truncate text-sm font-medium text-slate-800 hover:text-brand-600 dark:text-slate-100 dark:hover:text-brand-400"
                  >
                    {project.name}
                  </Link>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">{project.client_name}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <ProjectStatusBadge status={project.status} />
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {new Date(project.due_date!).toLocaleDateString("it-IT")}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
