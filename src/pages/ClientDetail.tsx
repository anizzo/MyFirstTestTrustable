import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Building2, CalendarDays, FolderKanban, Mail, Pencil, Phone, Plus, Trash2 } from "lucide-react";
import {
  createProject,
  deleteProject,
  getClient,
  listProjects,
  updateClient,
  updateProject,
} from "@/lib/api";
import type { Client, Project } from "@/lib/types";
import { CardSkeletonList, Skeleton } from "@/components/Skeleton";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { ProjectStatusBadge } from "@/components/Badge";
import { ProjectFormModal } from "@/components/ProjectFormModal";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { ClientFormModal } from "@/components/ClientFormModal";

export function ClientDetail() {
  const { clientId } = useParams();
  const navigate = useNavigate();
  const id = Number(clientId);

  const [client, setClient] = useState<Client | null>(null);
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editClientOpen, setEditClientOpen] = useState(false);
  const [projectFormOpen, setProjectFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const load = () => {
    setError(null);
    Promise.all([getClient(id), listProjects(id)])
      .then(([c, p]) => {
        setClient(c);
        setProjects(p);
      })
      .catch((err) => setError(err.message));
  };

  useEffect(load, [id]);

  const handleProjectSubmit = async (data: Partial<Project>) => {
    if (editingProject) {
      const updated = await updateProject(editingProject.id, data);
      setProjects((prev) => prev?.map((p) => (p.id === updated.id ? updated : p)) ?? prev);
    } else {
      const created = await createProject({ ...data, client_id: id });
      setProjects((prev) => [created, ...(prev ?? [])]);
    }
  };

  const handleDeleteProject = async () => {
    if (!deletingProject) return;
    setDeleteBusy(true);
    try {
      await deleteProject(deletingProject.id);
      setProjects((prev) => prev?.filter((p) => p.id !== deletingProject.id) ?? prev);
      setDeletingProject(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossibile eliminare il progetto");
    } finally {
      setDeleteBusy(false);
    }
  };

  if (error) {
    return <ErrorState message={error} onRetry={load} />;
  }

  if (!client || !projects) {
    return (
      <div>
        <Skeleton className="mb-6 h-24 w-full rounded-2xl" />
        <CardSkeletonList />
      </div>
    );
  }

  return (
    <div>
      <Link
        to="/clients"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
      >
        <ArrowLeft size={15} /> Clienti
      </Link>

      <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white">{client.name}</h1>
          {client.company && (
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
              <Building2 size={14} /> {client.company}
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
            {client.email && (
              <span className="flex items-center gap-1.5">
                <Mail size={14} /> {client.email}
              </span>
            )}
            {client.phone && (
              <span className="flex items-center gap-1.5">
                <Phone size={14} /> {client.phone}
              </span>
            )}
          </div>
          {client.notes && <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{client.notes}</p>}
        </div>
        <button
          type="button"
          onClick={() => setEditClientOpen(true)}
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Pencil size={14} /> Modifica cliente
        </button>
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">Progetti</h2>
        <button
          type="button"
          onClick={() => {
            setEditingProject(null);
            setProjectFormOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-medium text-white shadow-soft transition hover:bg-brand-700"
        >
          <Plus size={16} /> Nuovo progetto
        </button>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="Nessun progetto per questo cliente"
          description="Crea un progetto per iniziare a organizzare le attivita'."
          action={
            <button
              type="button"
              onClick={() => setProjectFormOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-medium text-white shadow-soft transition hover:bg-brand-700"
            >
              <Plus size={16} /> Nuovo progetto
            </button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <div
              key={project.id}
              className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-soft transition hover:shadow-soft-lg dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between">
                <button
                  type="button"
                  onClick={() => navigate(`/projects/${project.id}`)}
                  className="text-left text-base font-semibold text-slate-900 hover:text-brand-600 dark:text-white dark:hover:text-brand-400"
                >
                  {project.name}
                </button>
                <div className="flex gap-1 opacity-0 transition group-hover:opacity-100">
                  <button
                    type="button"
                    aria-label={`Modifica ${project.name}`}
                    onClick={() => {
                      setEditingProject(project);
                      setProjectFormOpen(true);
                    }}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Elimina ${project.name}`}
                    onClick={() => setDeletingProject(project)}
                    className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              {project.description && (
                <p className="mt-1.5 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
                  {project.description}
                </p>
              )}
              <div className="mt-3 flex items-center gap-3">
                <ProjectStatusBadge status={project.status} />
                {project.due_date && (
                  <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                    <CalendarDays size={13} /> {new Date(project.due_date).toLocaleDateString("it-IT")}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => navigate(`/projects/${project.id}`)}
                className="mt-4 inline-flex w-fit items-center text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
              >
                Vedi attivita' →
              </button>
            </div>
          ))}
        </div>
      )}

      <ClientFormModal
        open={editClientOpen}
        client={client}
        onClose={() => setEditClientOpen(false)}
        onSubmit={async (data) => {
          const updated = await updateClient(id, data);
          setClient(updated);
        }}
      />
      <ProjectFormModal
        open={projectFormOpen}
        project={editingProject}
        onClose={() => setProjectFormOpen(false)}
        onSubmit={handleProjectSubmit}
      />
      <ConfirmDialog
        open={!!deletingProject}
        title="Elimina progetto"
        message={`Eliminare "${deletingProject?.name}"? Verranno eliminate anche tutte le attivita' collegate.`}
        busy={deleteBusy}
        onConfirm={handleDeleteProject}
        onCancel={() => setDeletingProject(null)}
      />
    </div>
  );
}
