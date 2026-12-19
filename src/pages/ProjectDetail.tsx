import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, ListTodo, Pencil, Plus } from "lucide-react";
import {
  createTask,
  deleteTask,
  getProject,
  listTasks,
  updateProject,
  updateTask,
} from "@/lib/api";
import type { Project, Task, TaskNode } from "@/lib/types";
import { Skeleton } from "@/components/Skeleton";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { ProjectStatusBadge } from "@/components/Badge";
import { ProjectFormModal } from "@/components/ProjectFormModal";
import { TaskFormModal } from "@/components/TaskFormModal";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { TaskTree, nextStatus } from "@/components/TaskTree";

function buildTree(tasks: Task[]): TaskNode[] {
  const byId = new Map<number, TaskNode>();
  tasks.forEach((t) => byId.set(t.id, { ...t, children: [] }));
  const roots: TaskNode[] = [];
  byId.forEach((node) => {
    if (node.parent_id && byId.has(node.parent_id)) {
      byId.get(node.parent_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  });
  return roots;
}

export function ProjectDetail() {
  const { projectId } = useParams();
  const id = Number(projectId);

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editProjectOpen, setEditProjectOpen] = useState(false);
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [parentForNewTask, setParentForNewTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const load = () => {
    setError(null);
    Promise.all([getProject(id), listTasks(id)])
      .then(([p, t]) => {
        setProject(p);
        setTasks(t);
      })
      .catch((err) => setError(err.message));
  };

  useEffect(load, [id]);

  const tree = useMemo(() => (tasks ? buildTree(tasks) : []), [tasks]);
  const doneCount = tasks?.filter((t) => t.status === "done").length ?? 0;
  const total = tasks?.length ?? 0;

  const handleTaskSubmit = async (data: Partial<Task>) => {
    if (editingTask) {
      const updated = await updateTask(editingTask.id, data);
      setTasks((prev) => prev?.map((t) => (t.id === updated.id ? updated : t)) ?? prev);
    } else {
      const created = await createTask({
        project_id: id,
        parent_id: parentForNewTask?.id ?? null,
        title: data.title!,
        description: data.description,
        priority: data.priority,
        due_date: data.due_date || null,
      });
      setTasks((prev) => [...(prev ?? []), created]);
    }
  };

  const handleToggleStatus = async (task: Task) => {
    setActionError(null);
    const updated = { ...task, status: nextStatus(task.status) };
    setTasks((prev) => prev?.map((t) => (t.id === task.id ? updated : t)) ?? prev);
    try {
      await updateTask(task.id, { status: updated.status });
    } catch (err) {
      setTasks((prev) => prev?.map((t) => (t.id === task.id ? task : t)) ?? prev);
      setActionError(err instanceof Error ? err.message : "Impossibile aggiornare lo stato");
    }
  };

  const handleDeleteTask = async () => {
    if (!deletingTask) return;
    setDeleteBusy(true);
    try {
      await deleteTask(deletingTask.id);
      const idsToRemove = new Set<number>();
      const collect = (taskId: number) => {
        idsToRemove.add(taskId);
        tasks?.filter((t) => t.parent_id === taskId).forEach((t) => collect(t.id));
      };
      collect(deletingTask.id);
      setTasks((prev) => prev?.filter((t) => !idsToRemove.has(t.id)) ?? prev);
      setDeletingTask(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Impossibile eliminare l'attivita'");
    } finally {
      setDeleteBusy(false);
    }
  };

  if (error) {
    return <ErrorState message={error} onRetry={load} />;
  }

  if (!project || !tasks) {
    return (
      <div>
        <Skeleton className="mb-6 h-24 w-full rounded-2xl" />
        <Skeleton className="h-12 w-full rounded-xl mb-2" />
        <Skeleton className="h-12 w-full rounded-xl mb-2" />
        <Skeleton className="h-12 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div>
      <Link
        to={`/clients/${project.client_id}`}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
      >
        <ArrowLeft size={15} /> {project.client_name}
      </Link>

      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white">{project.name}</h1>
          {project.description && (
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{project.description}</p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <ProjectStatusBadge status={project.status} />
            {project.due_date && (
              <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                <CalendarDays size={13} /> Scadenza {new Date(project.due_date).toLocaleDateString("it-IT")}
              </span>
            )}
            {total > 0 && (
              <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                <ListTodo size={13} /> {doneCount}/{total} completate
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setEditProjectOpen(true)}
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Pencil size={14} /> Modifica progetto
        </button>
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">Attivita'</h2>
        <button
          type="button"
          onClick={() => {
            setEditingTask(null);
            setParentForNewTask(null);
            setTaskFormOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-medium text-white shadow-soft transition hover:bg-brand-700"
        >
          <Plus size={16} /> Nuova attivita'
        </button>
      </div>

      {actionError && (
        <p className="mb-3 text-sm text-rose-600 dark:text-rose-400" role="alert">
          {actionError}
        </p>
      )}

      {tree.length === 0 ? (
        <EmptyState
          icon={ListTodo}
          title="Nessuna attivita' ancora"
          description="Crea la prima attivita' e organizzala fino a 3 livelli di sotto-attivita'."
          action={
            <button
              type="button"
              onClick={() => setTaskFormOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-medium text-white shadow-soft transition hover:bg-brand-700"
            >
              <Plus size={16} /> Nuova attivita'
            </button>
          }
        />
      ) : (
        <TaskTree
          nodes={tree}
          onToggleStatus={handleToggleStatus}
          onAddSubtask={(parent) => {
            setEditingTask(null);
            setParentForNewTask(parent);
            setTaskFormOpen(true);
          }}
          onEdit={(task) => {
            setEditingTask(task);
            setParentForNewTask(null);
            setTaskFormOpen(true);
          }}
          onDelete={(task) => setDeletingTask(task)}
        />
      )}

      <ProjectFormModal
        open={editProjectOpen}
        project={project}
        onClose={() => setEditProjectOpen(false)}
        onSubmit={async (data) => {
          const updated = await updateProject(id, data);
          setProject(updated);
        }}
      />
      <TaskFormModal
        open={taskFormOpen}
        task={editingTask}
        parentLevel={parentForNewTask?.level}
        onClose={() => setTaskFormOpen(false)}
        onSubmit={handleTaskSubmit}
      />
      <ConfirmDialog
        open={!!deletingTask}
        title="Elimina attivita'"
        message={`Eliminare "${deletingTask?.title}"? Verranno eliminate anche tutte le sotto-attivita'.`}
        busy={deleteBusy}
        onConfirm={handleDeleteTask}
        onCancel={() => setDeletingTask(null)}
      />
    </div>
  );
}
