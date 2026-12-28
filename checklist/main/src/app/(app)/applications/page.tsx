"use client";
export const dynamic = "force-dynamic";
import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useApplications } from "@/lib/use-applications";
import { applyFilters, defaultFilters } from "@/lib/filters";
import { STATUSES, type AppRow, type Status } from "@/lib/types";
import { deadlineInfo, progressOf } from "@/lib/utils";
import ApplicationDrawer from "@/components/ApplicationDrawer";
import FilterBar from "@/components/FilterBar";
import { Empty, ErrorMsg, Loading, PageHeader, ProgressBar, RoleBadge } from "@/components/ui";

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
          {list.map((a) => {
            const d = deadlineInfo(a.deadline_date);
            const p = progressOf(a);
            return (
              <li key={a.id} className="card flex flex-wrap items-center gap-x-4 gap-y-2 p-3">
                <button onClick={() => setDrawer(a)} className="min-w-[180px] flex-1 text-left">
                  <span className="block font-medium">{a.company_name}</span>
                  <span className="block text-sm text-ink/60">{a.job_title}{a.location ? ` · ${a.location}` : ""}</span>
                </button>
                <RoleBadge role={a.role_type} />
                <span className={`w-24 text-xs ${d?.cls ?? "text-ink/40"}`}>{d ? d.label : "No deadline"}</span>
                <div className="w-24">
                  <ProgressBar pct={p.pct} />
                  <p className="mt-1 text-[11px] text-ink/60">{p.done}/{p.total} tasks</p>
                </div>
                <select aria-label={`Status for ${a.company_name}`} className="input w-auto py-1.5" value={a.status} onChange={(e) => moveStatus(a.id, e.target.value as Status)}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
                <button aria-label={`Delete ${a.company_name}`} className="text-ink/40 hover:text-rose-600" onClick={() => { if (window.confirm(`Delete ${a.job_title} at ${a.company_name}?`)) remove(a.id); }}><Trash2 size={16} /></button>
              </li>
            );
          })}
        </ul>
      )}
      {drawer && <ApplicationDrawer key={drawer === "new" ? "new" : drawer.id} app={drawer === "new" ? null : drawer} onClose={() => setDrawer(null)} onChanged={reload} />}
    </>
  );
}
