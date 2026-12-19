import { useState } from "react";
import { CalendarDays, CheckCircle2, ChevronDown, ChevronRight, Circle, CircleDot, Pencil, Plus, Trash2 } from "lucide-react";
import type { Task, TaskNode, TaskStatus } from "@/lib/types";
import { PriorityBadge } from "@/components/Badge";

const MAX_LEVEL = 3;

const statusCycle: TaskStatus[] = ["todo", "in_progress", "done"];

function nextStatus(status: TaskStatus): TaskStatus {
  const idx = statusCycle.indexOf(status);
  return statusCycle[(idx + 1) % statusCycle.length];
}

const statusIcon: Record<TaskStatus, typeof Circle> = {
  todo: Circle,
  in_progress: CircleDot,
  done: CheckCircle2,
};

const statusIconClass: Record<TaskStatus, string> = {
  todo: "text-slate-300 dark:text-slate-600",
  in_progress: "text-sky-500",
  done: "text-emerald-500",
};

interface TaskActions {
  onToggleStatus: (task: Task) => void;
  onAddSubtask: (parent: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

interface TaskTreeProps extends TaskActions {
  nodes: TaskNode[];
}

export function TaskTree({ nodes, onToggleStatus, onAddSubtask, onEdit, onDelete }: TaskTreeProps) {
  return (
    <ul className="space-y-1.5">
      {nodes.map((node) => (
        <TaskItem
          key={node.id}
          node={node}
          onToggleStatus={onToggleStatus}
          onAddSubtask={onAddSubtask}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}

function TaskItem({
  node,
  onToggleStatus,
  onAddSubtask,
  onEdit,
  onDelete,
}: TaskActions & { node: TaskNode }) {
  const [expanded, setExpanded] = useState(true);
  const Icon = statusIcon[node.status];
  const hasChildren = node.children.length > 0;
  const isDone = node.status === "done";

  return (
    <li>
      <div
        className={`group flex items-start gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-soft transition dark:border-slate-800 dark:bg-slate-900 ${
          node.level > 1 ? "ml-5" : ""
        }`}
      >
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-label={expanded ? "Comprimi sotto-attivita'" : "Espandi sotto-attivita'"}
          className={`mt-0.5 rounded p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 ${
            hasChildren ? "" : "invisible"
          }`}
        >
          {expanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
        </button>

        <button
          type="button"
          onClick={() => onToggleStatus(node)}
          aria-label={`Cambia stato di ${node.title} (attuale: ${node.status})`}
          className={`mt-0.5 shrink-0 transition hover:scale-110 ${statusIconClass[node.status]}`}
        >
          <Icon size={19} />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span
              className={`text-sm font-medium ${
                isDone ? "text-slate-400 line-through dark:text-slate-500" : "text-slate-800 dark:text-slate-100"
              }`}
            >
              {node.title}
            </span>
            <PriorityBadge priority={node.priority} />
            {node.due_date && (
              <span className="flex items-center gap-1 text-xs text-slate-400">
                <CalendarDays size={12} /> {new Date(node.due_date).toLocaleDateString("it-IT")}
              </span>
            )}
          </div>
          {node.description && (
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{node.description}</p>
          )}
        </div>

        <div className="flex shrink-0 gap-0.5 opacity-0 transition group-hover:opacity-100">
          {node.level < MAX_LEVEL && (
            <button
              type="button"
              aria-label={`Aggiungi sotto-attivita' a ${node.title}`}
              onClick={() => onAddSubtask(node)}
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-brand-600 dark:hover:bg-slate-800"
            >
              <Plus size={14} />
            </button>
          )}
          <button
            type="button"
            aria-label={`Modifica ${node.title}`}
            onClick={() => onEdit(node)}
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <Pencil size={14} />
          </button>
          <button
            type="button"
            aria-label={`Elimina ${node.title}`}
            onClick={() => onDelete(node)}
            className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {hasChildren && expanded && (
        <ul className="mt-1.5 space-y-1.5 border-l-2 border-slate-100 pl-0 dark:border-slate-800">
          {node.children.map((child) => (
            <TaskItem
              key={child.id}
              node={child}
              onToggleStatus={onToggleStatus}
              onAddSubtask={onAddSubtask}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export { nextStatus };
