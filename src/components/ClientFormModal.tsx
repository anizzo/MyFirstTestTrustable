import { useEffect, useState, type FormEvent } from "react";
import { Modal } from "@/components/Modal";
import type { Client } from "@/lib/types";

interface ClientFormModalProps {
  open: boolean;
  client?: Client | null;
  onClose: () => void;
  onSubmit: (data: Partial<Client>) => Promise<void>;
}

const emptyForm = { name: "", email: "", phone: "", company: "", notes: "" };

export function ClientFormModal({ open, client, onClose, onSubmit }: ClientFormModalProps) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm({
        name: client?.name ?? "",
        email: client?.email ?? "",
        phone: client?.phone ?? "",
        company: client?.company ?? "",
        notes: client?.notes ?? "",
      });
      setError(null);
    }
  }, [open, client]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("Il nome del cliente e' obbligatorio");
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
    <Modal open={open} title={client ? "Modifica cliente" : "Nuovo cliente"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="client-name" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Nome *
          </label>
          <input
            id="client-name"
            name="name"
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            placeholder="Mario Rossi"
          />
        </div>
        <div>
          <label htmlFor="client-company" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Azienda
          </label>
          <input
            id="client-company"
            name="company"
            type="text"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            placeholder="Rossi S.r.l."
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="client-email" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Email
            </label>
            <input
              id="client-email"
              name="email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              placeholder="mario@esempio.it"
            />
          </div>
          <div>
            <label htmlFor="client-phone" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Telefono
            </label>
            <input
              id="client-phone"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              placeholder="+39 333 1234567"
            />
          </div>
        </div>
        <div>
          <label htmlFor="client-notes" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Note
          </label>
          <textarea
            id="client-notes"
            name="notes"
            rows={3}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full resize-none rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition focus:border-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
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
