"use client";
export const dynamic = "force-dynamic";
import { useMemo, useState } from "react";
import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, isToday, startOfMonth, startOfWeek } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useApplications } from "@/lib/use-applications";
import { buildEvents, EVENT_META, type CalEvent } from "@/lib/events";
import type { AppRow } from "@/lib/types";
import { cn } from "@/lib/utils";
import ApplicationDrawer from "@/components/ApplicationDrawer";
import { ErrorMsg, Loading, PageHeader } from "@/components/ui";

export default function CalendarPage() {
  const { apps, loading, error, reload } = useApplications();
  const [month, setMonth] = useState(startOfMonth(new Date()));
  const [selected, setSelected] = useState(new Date());
  const [drawer, setDrawer] = useState<AppRow | null>(null);
  const events = useMemo(() => buildEvents(apps), [apps]);
  const days = eachDayOfInterval({ start: startOfWeek(month), end: endOfWeek(endOfMonth(month)) });
  const on = (d: Date): CalEvent[] => events.filter((e) => isSameDay(e.date, d));
  const selectedEvents = on(selected);

  return (
    <>
      <PageHeader title="Calendar">
        <div className="flex items-center gap-2">
          <button aria-label="Previous month" className="btn-ghost px-2.5" onClick={() => setMonth(addMonths(month, -1))}><ChevronLeft size={16} /></button>
          <span className="w-36 text-center font-display text-lg font-semibold">{format(month, "MMMM yyyy")}</span>
          <button aria-label="Next month" className="btn-ghost px-2.5" onClick={() => setMonth(addMonths(month, 1))}><ChevronRight size={16} /></button>
          <button className="btn-ghost" onClick={() => { setMonth(startOfMonth(new Date())); setSelected(new Date()); }}>Today</button>
        </div>
      </PageHeader>
      <ErrorMsg message={error} />
      <div className="mb-3 flex gap-4 text-xs text-ink/70">
        {(Object.keys(EVENT_META) as (keyof typeof EVENT_META)[]).map((t) => (
          <span key={t} className="flex items-center gap-1.5"><span className={cn("h-2.5 w-2.5 rounded-full", EVENT_META[t].dot)} />{EVENT_META[t].label}</span>
        ))}
      </div>
      {loading ? <Loading /> : (
        <>
          <div className="card overflow-hidden">
            <div className="grid grid-cols-7 border-b border-line bg-brand-soft/50 text-center text-xs font-medium text-ink/60">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <div key={d} className="py-2">{d}</div>)}
            </div>
            <div className="grid grid-cols-7">
              {days.map((d) => {
                const evs = on(d);
                return (
                  <div key={d.toISOString()} onClick={() => setSelected(d)} className={cn("min-h-[64px] cursor-pointer border-b border-r border-line p-1 sm:min-h-[96px]", !isSameMonth(d, month) && "bg-paper/70 text-ink/40", isSameDay(d, selected) && "bg-brand-soft/60")}>
                    <span className={cn("inline-flex h-6 w-6 items-center justify-center rounded-full text-xs", isToday(d) && "bg-brand text-white")}>{format(d, "d")}</span>
                    <div className="mt-1 hidden space-y-0.5 sm:block">
                      {evs.slice(0, 3).map((e) => (
                        <button key={e.key} onClick={(ev) => { ev.stopPropagation(); setDrawer(e.app); }} className={cn("block w-full truncate rounded px-1 py-0.5 text-left text-[11px]", EVENT_META[e.type].pill)}>{e.app.company_name}</button>
                      ))}
                      {evs.length > 3 && <p className="px-1 text-[11px] text-ink/60">+{evs.length - 3} more</p>}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-0.5 sm:hidden">
                      {evs.slice(0, 4).map((e) => <span key={e.key} className={cn("h-1.5 w-1.5 rounded-full", EVENT_META[e.type].dot)} />)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <section className="card mt-4 p-4">
            <h2 className="mb-2 text-xl font-semibold">{format(selected, "EEEE, MMM d")}</h2>
            {selectedEvents.length === 0 ? <p className="text-sm text-ink/60">Nothing scheduled.</p> : (
              <ul className="space-y-1.5">
                {selectedEvents.map((e) => (
                  <li key={e.key}>
                    <button onClick={() => setDrawer(e.app)} className="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-brand-soft/60">
                      <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", EVENT_META[e.type].pill)}>{EVENT_META[e.type].label}</span>
                      <span className="text-sm font-medium">{e.app.company_name}</span>
                      <span className="truncate text-sm text-ink/60">{e.app.job_title}</span>
                      {e.type === "interview" && <span className="ml-auto text-xs text-ink/60">{format(e.date, "h:mm a")}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
      {drawer && <ApplicationDrawer key={drawer.id} app={drawer} onClose={() => setDrawer(null)} onChanged={reload} />}
    </>
  );
}
