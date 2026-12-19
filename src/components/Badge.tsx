import type { ProjectStatus, TaskPriority, TaskStatus } from "@/lib/types";

const base =
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset";

const projectStatusStyles: Record<ProjectStatus, string> = {
  active: "bg-brand-50 text-brand-700 ring-brand-200 dark:bg-brand-500/10 dark:text-brand-300 dark:ring-brand-500/30",
  on_hold:
    "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30",
  completed:
    "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30",
};

const projectStatusLabels: Record<ProjectStatus, string> = {
  active: "Attivo",
  on_hold: "In pausa",
  completed: "Completato",
};

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  return <span className={`${base} ${projectStatusStyles[status]}`}>{projectStatusLabels[status]}</span>;
}

const taskStatusStyles: Record<TaskStatus, string> = {
  todo: "bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700",
  in_progress:
    "bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-500/30",
  done: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-500/30",
};

const taskStatusLabels: Record<TaskStatus, string> = {
  todo: "Da fare",
  in_progress: "In corso",
  done: "Completata",
};

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  return <span className={`${base} ${taskStatusStyles[status]}`}>{taskStatusLabels[status]}</span>;
}

const priorityStyles: Record<TaskPriority, string> = {
  low: "bg-slate-100 text-slate-500 ring-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:ring-slate-700",
  medium:
    "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-500/30",
  high: "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/30",
};

const priorityLabels: Record<TaskPriority, string> = {
  low: "Bassa",
  medium: "Media",
  high: "Alta",
};

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return <span className={`${base} ${priorityStyles[priority]}`}>{priorityLabels[priority]}</span>;
}
