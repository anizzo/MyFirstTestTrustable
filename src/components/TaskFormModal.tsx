import { useEffect, useState, type FormEvent } from "react";
import { Modal } from "@/components/Modal";
import type { Task, TaskPriority, TaskStatus } from "@/lib/types";

interface TaskFormModalProps {
  open: boolean;
  task?: Task | null;
  parentLevel?: number;
  onClose: () => void;
  onSubmit: (data: Partial<Task>) => Promise<void>;
}

const emptyForm = {
  title: "",
  description: "",
  priority: "medium" as TaskPriority,
  status: "todo" as TaskStatus,
  due_date: "",
};

export function TaskFormModal({ open, task, parentLevel, onClose, onSubmit }: TaskFormModalProps) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm({
        title: task?.title ?? "",
        description: task?.description ?? "",
        priority: task?.priority ?? "medium",
        status: task?.status ?? "todo",
        due_date: task?.due_date ?? "",
      });
      setError(null);
    }
  }, [open, task]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("Il titolo e' obbligatorio");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSubmit(form);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Si e' verificato un errore");
    } finally {
      setSaving(false);
    }
  };

  const title = task
    ? "Modifica attivita'"
    : parentLevel
      ? `Nuova sotto-attivita' (livello ${parentLevel + 1})`
      : "Nuova attivita'";

  return (
    <Modal open={open} title={title} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="task-title" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Titolo *
          </label>
          <input
            id="task-title"
            name="title"
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            placeholder="Scrivere la bozza del contratto"
          />
        </div>
        <div>
          <label htmlFor="task-description" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Descrizione
          </label>
          <textarea
            id="task-description"
            name="description"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full resize-none rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label htmlFor="task-priority" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Priorita'
            </label>
            <select
              id="task-priority"
              name="priority"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value as TaskPriority })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="low">Bassa</option>
              <option value="medium">Media</option>
              <option value="high">Alta</option>
            </select>
          </div>
          {task && (
            <div>
              <label htmlFor="task-status" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Stato
              </label>
              <select
                id="task-status"
                name="status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as TaskStatus })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="todo">Da fare</option>
                <option value="in_progress">In corso</option>
                <option value="done">Completata</option>
              </select>
            </div>
          )}
          <div className={task ? "" : "col-span-2"}>
            <label htmlFor="task-due" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Scadenza
            </label>
            <input
              id="task-due"
              name="due_date"
              type="date"
              value={form.due_date ?? ""}
              onChange={(e) => setForm({ ...form, due_date: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
        </div>
        {error && <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Annulla
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-soft transition hover:bg-brand-700 disabled:opacity-60"
          >
            {saving ? "Salvataggio…" : "Salva"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
