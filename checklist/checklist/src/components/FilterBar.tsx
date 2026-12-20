"use client";
import { Search } from "lucide-react";
import { ROLE_TYPES, STATUSES } from "@/lib/types";
import type { Filters } from "@/lib/filters";

export default function FilterBar({ value, onChange }: { value: Filters; onChange: (f: Filters) => void }) {
  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => onChange({ ...value, [k]: v });
  return (
    <div className="mb-4 flex flex-wrap gap-2">
      <div className="relative min-w-[200px] flex-1">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" />
        <input aria-label="Search" className="input pl-9" placeholder="Search company or title" value={value.q} onChange={(e) => set("q", e.target.value)} />
      </div>
      <select aria-label="Status" className="input w-auto" value={value.status} onChange={(e) => set("status", e.target.value as Filters["status"])}>
        <option value="all">All statuses</option>
        {STATUSES.map((s) => <option key={s}>{s}</option>)}
      </select>
      <select aria-label="Role type" className="input w-auto" value={value.role} onChange={(e) => set("role", e.target.value as Filters["role"])}>
        <option value="all">All roles</option>
        {ROLE_TYPES.map((r) => <option key={r}>{r}</option>)}
      </select>
      <select aria-label="Sort" className="input w-auto" value={value.sort} onChange={(e) => set("sort", e.target.value as Filters["sort"])}>
        <option value="updated">Last updated</option>
        <option value="deadline">Deadline</option>
        <option value="applied">Application date</option>
      </select>
    </div>
  );
}
