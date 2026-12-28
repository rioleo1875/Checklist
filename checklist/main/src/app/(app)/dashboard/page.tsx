"use client";
export const dynamic = "force-dynamic";
import { useMemo, useState } from "react";
import { formatDistanceToNow, format, startOfDay } from "date-fns";
import { Plus } from "lucide-react";
import { useApplications } from "@/lib/use-applications";
import { buildEvents, EVENT_META } from "@/lib/events";
import { STATUSES, STATUS_STYLE, type AppRow } from "@/lib/types";
import ApplicationDrawer from "@/components/ApplicationDrawer";
import { Empty, ErrorMsg, Loading, PageHeader, StatusBadge } from "@/components/ui";

export default function DashboardPage() {
  const { apps, loading, error, reload } = useApplications();
  const [drawer, setDrawer] = useState<AppRow | "new" | null>(null);

  const stats = useMemo(() => {
    const now = new Date();
    return [
      { label: "Total applications", value: apps.length },
      { label: "Active", value: apps.filter((a) => ["Applied", "Assessment", "Interview"].includes(a.status)).length },
      { label: "Interviews scheduled", value: apps.filter((a) => a.interview_date && new Date(a.interview_date) >= now).length },
      { label: "Offers received", value: apps.filter((a) => a.status === "Offer").length },
    ];
  }, [apps]);
  const upcoming = useMemo(() => {
    const today = startOfDay(new Date());
    return buildEvents(apps).filter((e) => e.type !== "follow_up" && e.date >= today).slice(0, 8);
  }, [apps]);
  // Fix #7: memoised so it doesn't recompute on every render. This list is
  // intentionally unfiltered — it shows the 6 most recently updated applications
  // across the whole account, independent of any per-page filter state.
  const recent = useMemo(() => apps.slice(0, 6), [apps]);

  return (
    <>
      <PageHeader title="Dashboard">
        <button className="btn-primary" onClick={() => setDrawer("new")}><Plus size={16} /> Add application</button>
      </PageHeader>
      <ErrorMsg message={error} />
      {loading ? <Loading /> : apps.length === 0 ? (
        <Empty text="No applications yet. Add your first one to see your pipeline here.">
          <button className="btn-primary" onClick={() => setDrawer("new")}>Add application</button>
        </Empty>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="card p-4">
                <p className="font-display text-4xl font-semibold text-brand">{s.value}</p>
                <p className="mt-1 text-sm text-ink/60">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-5 lg:grid-cols-3">
            <section className="card p-4">
              <h2 className="mb-3 text-xl font-semibold">By status</h2>
              <ul className="space-y-2.5">
                {STATUSES.map((s) => {
                  const n = apps.filter((a) => a.status === s).length;
                  return (
                    <li key={s}>
                      <div className="mb-1 flex justify-between text-sm"><span>{s}</span><span className="text-ink/60">{n}</span></div>
                      <div className="h-2 rounded-full bg-brand-soft"><div className={`h-full rounded-full ${STATUS_STYLE[s].bar}`} style={{ width: `${(n / apps.length) * 100}%` }} /></div>
                    </li>
                  );
                })}
              </ul>
            </section>
            <section className="card p-4">
              <h2 className="mb-3 text-xl font-semibold">Upcoming</h2>
              {upcoming.length === 0 ? <p className="text-sm text-ink/60">No upcoming deadlines or interviews.</p> : (
                <ul className="space-y-2">
                  {upcoming.map((e) => (
                    <li key={e.key}>
                      <button onClick={() => setDrawer(e.app)} className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-brand-soft/60">
                        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${EVENT_META[e.type].dot}`} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{e.app.company_name}</span>
                          <span className="block truncate text-xs text-ink/60">{EVENT_META[e.type].label} · {e.app.job_title}</span>
                        </span>
                        <span className="shrink-0 text-xs text-ink/60">{format(e.date, e.type === "interview" ? "MMM d, h:mm a" : "MMM d")}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
            <section className="card p-4">
              <h2 className="mb-3 text-xl font-semibold">Recent activity</h2>
              <ul className="space-y-2">
                {recent.map((a) => (
                  <li key={a.id}>
                    <button onClick={() => setDrawer(a)} className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-brand-soft/60">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{a.company_name}</span>
                        <span className="block truncate text-xs text-ink/60">Updated {formatDistanceToNow(new Date(a.updated_at), { addSuffix: true })}</span>
                      </span>
                      <StatusBadge status={a.status} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}
      {drawer && <ApplicationDrawer key={drawer === "new" ? "new" : drawer.id} app={drawer === "new" ? null : drawer} onClose={() => setDrawer(null)} onChanged={reload} />}
    </>
  );
}
