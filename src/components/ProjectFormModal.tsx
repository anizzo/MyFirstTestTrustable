import { useEffect, useState, type FormEvent } from "react";
import { Modal } from "@/components/Modal";
import type { Project, ProjectStatus } from "@/lib/types";

interface ProjectFormModalProps {
  open: boolean;
  project?: Project | null;
  onClose: () => void;
  onSubmit: (data: Partial<Project>) => Promise<void>;
}

const emptyForm = { name: "", description: "", status: "active" as ProjectStatus, due_date: "" };

export function ProjectFormModal({ open, project, onClose, onSubmit }: ProjectFormModalProps) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm({
        name: project?.name ?? "",
        description: project?.description ?? "",
        status: project?.status ?? "active",
        due_date: project?.due_date ?? "",
      });
      setError(null);
    }
  }, [open, project]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("Il nome del progetto e' obbligatorio");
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

  return (
    <Modal open={open} title={project ? "Modifica progetto" : "Nuovo progetto"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="project-name" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Nome *
          </label>
          <input
            id="project-name"
            name="name"
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            placeholder="Restyling sito web"
          />
        </div>
        <div>
          <label htmlFor="project-description" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Descrizione
          </label>
          <textarea
            id="project-description"
            name="description"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full resize-none rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="project-status" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Stato
            </label>
            <select
              id="project-status"
              name="status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as ProjectStatus })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="active">Attivo</option>
              <option value="on_hold">In pausa</option>
              <option value="completed">Completato</option>
            </select>
          </div>
          <div>
            <label htmlFor="project-due" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Scadenza
            </label>
            <input
              id="project-due"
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
