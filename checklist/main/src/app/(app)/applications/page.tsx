"use client";
export const dynamic = "force-dynamic";
import { useMemo, useState } from "react";
import { ExternalLink, Pencil, Plus, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { useApplications } from "@/lib/use-applications";
import { applyFilters, defaultFilters } from "@/lib/filters";
import { STATUSES, type AppRow, type Status } from "@/lib/types";
import { deadlineInfo, fmtDate, progressOf } from "@/lib/utils";
import ApplicationDrawer from "@/components/ApplicationDrawer";
import FilterBar from "@/components/FilterBar";
import { Empty, ErrorMsg, Loading, PageHeader, ProgressBar, RoleBadge, StatusBadge } from "@/components/ui";

function ApplicationRow({
  app,
  onEdit,
  onRemove,
  onMove,
}: {
  app: AppRow;
  onEdit: (a: AppRow) => void;
  onRemove: (a: AppRow) => void;
  onMove: (id: string, status: Status) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const d = deadlineInfo(app.deadline_date);
  const p = progressOf(app);

  return (
    <li className="card overflow-hidden">
      {/* Summary row */}
      <button
        className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 p-3 text-left hover:bg-brand-soft/40 transition-colors"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
      >
        <span className="min-w-[180px] flex-1">
          <span className="block font-medium">{app.company_name}</span>
          <span className="block text-sm text-ink/60">
            {app.job_title}{app.location ? ` · ${app.location}` : ""}
          </span>
        </span>
        <RoleBadge role={app.role_type} />
        <StatusBadge status={app.status} />
        <span className={`w-24 text-xs ${d?.cls ?? "text-ink/40"}`}>{d ? d.label : "No deadline"}</span>
        <div className="w-24">
          <ProgressBar pct={p.pct} />
          <p className="mt-1 text-[11px] text-ink/60">{p.done}/{p.total} tasks</p>
        </div>
        {expanded ? <ChevronUp size={16} className="text-ink/40" /> : <ChevronDown size={16} className="text-ink/40" />}
      </button>

      {/* Expanded card */}
      {expanded && (
        <div className="border-t border-brand-soft/60 px-4 py-3 space-y-3">
          <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-3">
            {app.application_url && (
              <div className="col-span-2 sm:col-span-3 flex items-center gap-2">
                <span className="text-ink/50 text-xs uppercase tracking-wide">Link</span>
                <a
                  href={app.application_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-brand hover:underline truncate"
                  onClick={(e) => e.stopPropagation()}
                >
                  {app.application_url}
                  <ExternalLink size={12} className="shrink-0" />
                </a>
              </div>
            )}
            {app.applied_date && (
              <div>
                <p className="text-xs text-ink/50 uppercase tracking-wide">Applied</p>
                <p>{fmtDate(app.applied_date)}</p>
              </div>
            )}
            {app.deadline_date && (
              <div>
                <p className="text-xs text-ink/50 uppercase tracking-wide">Deadline</p>
                <p className={d?.cls}>{fmtDate(app.deadline_date)}</p>
              </div>
            )}
            {app.interview_date && (
              <div>
                <p className="text-xs text-ink/50 uppercase tracking-wide">Interview</p>
                <p>{fmtDate(app.interview_date)}</p>
              </div>
            )}
            {app.salary_details && (
              <div>
                <p className="text-xs text-ink/50 uppercase tracking-wide">Salary</p>
                <p>{app.salary_details}</p>
              </div>
            )}
            {app.notes && (
              <div className="col-span-2 sm:col-span-3">
                <p className="text-xs text-ink/50 uppercase tracking-wide">Notes</p>
                <p className="whitespace-pre-wrap">{app.notes}</p>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <select
              aria-label={`Status for ${app.company_name}`}
              className="input w-auto py-1.5"
              value={app.status}
              onChange={(e) => onMove(app.id, e.target.value as Status)}
              onClick={(e) => e.stopPropagation()}
            >
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
            <button
              className="btn-primary flex items-center gap-1.5 py-1.5 px-3 text-sm"
              onClick={(e) => { e.stopPropagation(); onEdit(app); }}
            >
              <Pencil size={14} /> Edit
            </button>
            <button
              aria-label={`Delete ${app.company_name}`}
              className="ml-auto text-ink/40 hover:text-rose-600"
              onClick={(e) => {
                e.stopPropagation();
                if (window.confirm(`Delete ${app.job_title} at ${app.company_name}?`)) onRemove(app);
              }}
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

export default function ApplicationsPage() {
  const { apps, loading, error, reload, moveStatus, remove } = useApplications();
  const [filters, setFilters] = useState(defaultFilters);
  const [drawer, setDrawer] = useState<AppRow | "new" | null>(null);
  const list = useMemo(() => applyFilters(apps, filters), [apps, filters]);

  return (
    <>
      <PageHeader title="Applications">
        <button className="btn-primary" onClick={() => setDrawer("new")}><Plus size={16} /> Add application</button>
      </PageHeader>
      <FilterBar value={filters} onChange={setFilters} />
      <ErrorMsg message={error} />
      {loading ? <Loading /> : list.length === 0 ? (
        <Empty text={apps.length === 0 ? "No applications yet. Add your first one." : "No applications match these filters."}>
          {apps.length === 0 && <button className="btn-primary" onClick={() => setDrawer("new")}>Add application</button>}
        </Empty>
      ) : (
        <ul className="space-y-2">
          {list.map((a) => (
            <ApplicationRow
              key={a.id}
              app={a}
              onEdit={setDrawer}
              onRemove={(a) => remove(a.id)}
              onMove={moveStatus}
            />
          ))}
        </ul>
      )}
      {drawer && (
        <ApplicationDrawer
          key={drawer === "new" ? "new" : drawer.id}
          app={drawer === "new" ? null : drawer}
          onClose={() => setDrawer(null)}
          onChanged={reload}
        />
      )}
    </>
  );
}
