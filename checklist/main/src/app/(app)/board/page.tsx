"use client";
export const dynamic = "force-dynamic";
import { useMemo, useState } from "react";
import { DndContext, DragOverlay, PointerSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent, type DragStartEvent } from "@dnd-kit/core";
import { GripVertical, Plus } from "lucide-react";
import { useApplications } from "@/lib/use-applications";
import { applyFilters, defaultFilters } from "@/lib/filters";
import { STATUSES, STATUS_STYLE, type AppRow, type Status } from "@/lib/types";
import { cn, deadlineInfo, progressOf } from "@/lib/utils";
import ApplicationDrawer from "@/components/ApplicationDrawer";
import FilterBar from "@/components/FilterBar";
import { ErrorMsg, Loading, PageHeader, ProgressBar, RoleBadge } from "@/components/ui";

function CardBody({ app }: { app: AppRow }) {
  const d = deadlineInfo(app.deadline_date);
  const p = progressOf(app);
  return (
    <>
      <p className="truncate text-sm font-medium">{app.company_name}</p>
      <p className="truncate text-xs text-ink/60">{app.job_title}</p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <RoleBadge role={app.role_type} />
        {d && <span className={cn("text-[11px]", d.cls)}>{d.label}</span>}
      </div>
      <div className="mt-2"><ProgressBar pct={p.pct} /><p className="mt-1 text-[11px] text-ink/60">{p.done}/{p.total} tasks</p></div>
    </>
  );
}

function BoardCard({ app, onOpen, onMove }: { app: AppRow; onOpen: () => void; onMove: (s: Status) => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: app.id });
  return (
    <div ref={setNodeRef} className={cn("card flex gap-1 p-2", isDragging && "opacity-40")}>
      <button aria-label="Drag to move" className="touch-none self-start rounded p-0.5 text-ink/30 hover:text-brand" {...listeners} {...attributes}><GripVertical size={16} /></button>
      <div className="min-w-0 flex-1">
        <button onClick={onOpen} className="block w-full text-left"><CardBody app={app} /></button>
        <select aria-label={`Move ${app.company_name}`} className="input mt-2 py-1 text-xs" value={app.status} onChange={(e) => onMove(e.target.value as Status)}>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
    </div>
  );
}

function Column({ status, children, count }: { status: Status; children: React.ReactNode; count: number }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <section ref={setNodeRef} className={cn("flex w-64 shrink-0 flex-col rounded-xl border border-line bg-brand-soft/40 p-2", isOver && "ring-2 ring-brand/40")}>
      <h2 className="mb-2 flex items-center gap-2 px-1 text-base font-semibold">
        <span className={cn("h-2.5 w-2.5 rounded-full", STATUS_STYLE[status].bar)} />{status}<span className="ml-auto text-xs font-normal text-ink/60">{count}</span>
      </h2>
      <div className="flex min-h-[80px] flex-1 flex-col gap-2">{children}</div>
    </section>
  );
}

export default function BoardPage() {
  const { apps, loading, error, reload, moveStatus } = useApplications();
  const [filters, setFilters] = useState(defaultFilters);
  const [drawer, setDrawer] = useState<AppRow | "new" | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const list = useMemo(() => applyFilters(apps, filters), [apps, filters]);
  const active = apps.find((a) => a.id === activeId) ?? null;

  function onDragEnd(e: DragEndEvent) {
    setActiveId(null);
    const target = e.over?.id as Status | undefined;
    const app = apps.find((a) => a.id === e.active.id);
    if (target && app && app.status !== target) moveStatus(app.id, target);
  }

  return (
    <>
      <PageHeader title="Board">
        <button className="btn-primary" onClick={() => setDrawer("new")}><Plus size={16} /> Add application</button>
      </PageHeader>
      <FilterBar value={filters} onChange={setFilters} />
      <ErrorMsg message={error} />
      {loading ? <Loading /> : (
        <DndContext sensors={sensors} onDragStart={(e: DragStartEvent) => setActiveId(String(e.active.id))} onDragEnd={onDragEnd} onDragCancel={() => setActiveId(null)}>
          <div className="flex gap-3 overflow-x-auto pb-3">
            {STATUSES.map((s) => {
              const col = list.filter((a) => a.status === s);
              return (
                <Column key={s} status={s} count={col.length}>
                  {col.map((a) => <BoardCard key={a.id} app={a} onOpen={() => setDrawer(a)} onMove={(st) => moveStatus(a.id, st)} />)}
                  {col.length === 0 && <p className="px-1 py-3 text-xs text-ink/40">Nothing here yet.</p>}
                </Column>
              );
            })}
          </div>
          <DragOverlay>{active && <div className="card w-60 p-3 shadow-lg"><CardBody app={active} /></div>}</DragOverlay>
        </DndContext>
      )}
      {drawer && <ApplicationDrawer key={drawer === "new" ? "new" : drawer.id} app={drawer === "new" ? null : drawer} onClose={() => setDrawer(null)} onChanged={reload} />}
    </>
  );
}
