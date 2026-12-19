import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Building2, Mail, Pencil, Phone, Plus, Trash2, Users } from "lucide-react";
import { createClient, deleteClient, listClients, updateClient } from "@/lib/api";
import type { Client } from "@/lib/types";
import { CardSkeletonList } from "@/components/Skeleton";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { ClientFormModal } from "@/components/ClientFormModal";
import { ConfirmDialog } from "@/components/ConfirmDialog";

export function Clients() {
  const [clients, setClients] = useState<Client[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const [deleting, setDeleting] = useState<Client | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const load = () => {
    setError(null);
    listClients()
      .then(setClients)
      .catch((err) => setError(err.message));
  };

  useEffect(load, []);

  const handleSubmit = async (data: Partial<Client>) => {
    if (editing) {
      const updated = await updateClient(editing.id, data);
      setClients((prev) => prev?.map((c) => (c.id === updated.id ? updated : c)) ?? prev);
    } else {
      const created = await createClient(data);
      setClients((prev) => [...(prev ?? []), created].sort((a, b) => a.name.localeCompare(b.name)));
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await deleteClient(deleting.id);
      setClients((prev) => prev?.filter((c) => c.id !== deleting.id) ?? prev);
      setDeleting(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossibile eliminare il cliente");
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Clienti</h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Gestisci l'anagrafica dei clienti e i relativi progetti.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-medium text-white shadow-soft transition hover:bg-brand-700"
        >
          <Plus size={16} /> Nuovo cliente
        </button>
      </div>

      {error && <ErrorState message={error} onRetry={load} />}

      {!error && clients === null && <CardSkeletonList />}

      {!error && clients !== null && clients.length === 0 && (
        <EmptyState
          icon={Users}
          title="Nessun cliente ancora"
          description="Aggiungi il tuo primo cliente per iniziare a organizzare progetti e attivita'."
          action={
            <button
              type="button"
              onClick={() => setFormOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-medium text-white shadow-soft transition hover:bg-brand-700"
            >
              <Plus size={16} /> Nuovo cliente
            </button>
          }
        />
      )}

      {!error && clients !== null && clients.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {clients.map((client) => (
            <div
              key={client.id}
              className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-soft transition hover:shadow-soft-lg dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between">
                <Link
                  to={`/clients/${client.id}`}
                  className="text-base font-semibold text-slate-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-400"
                >
                  {client.name}
                </Link>
                <div className="flex gap-1 opacity-0 transition group-hover:opacity-100">
                  <button
                    type="button"
                    aria-label={`Modifica ${client.name}`}
                    onClick={() => {
                      setEditing(client);
                      setFormOpen(true);
                    }}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Elimina ${client.name}`}
                    onClick={() => setDeleting(client)}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              {client.company && (
                <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                  <Building2 size={14} /> {client.company}
                </p>
              )}
              <div className="mt-3 space-y-1 text-sm text-slate-500 dark:text-slate-400">
                {client.email && (
                  <p className="flex items-center gap-1.5 truncate">
                    <Mail size={14} className="shrink-0" /> {client.email}
                  </p>
                )}
                {client.phone && (
                  <p className="flex items-center gap-1.5">
                    <Phone size={14} className="shrink-0" /> {client.phone}
                  </p>
                )}
              </div>
              <Link
                to={`/clients/${client.id}`}
                className="mt-4 inline-flex w-fit items-center text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
              >
                Vedi progetti →
              </Link>
            </div>
          ))}
        </div>
      )}

      <ClientFormModal
        open={formOpen}
        client={editing}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
      />
      <ConfirmDialog
        open={!!deleting}
        title="Elimina cliente"
        message={`Eliminare "${deleting?.name}"? Verranno eliminati anche tutti i progetti e le attivita' collegate.`}
        busy={deleteBusy}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
