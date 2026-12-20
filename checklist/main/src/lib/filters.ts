import type { AppRow, RoleType, Status } from "./types";

export interface Filters {
  q: string;
  status: Status | "all";
  role: RoleType | "all";
  sort: "updated" | "deadline" | "applied";
}
export const defaultFilters: Filters = { q: "", status: "all", role: "all", sort: "updated" };

export function applyFilters(apps: AppRow[], f: Filters): AppRow[] {
  const q = f.q.trim().toLowerCase();

  const key = (a: AppRow) =>
    f.sort === "deadline" ? a.deadline_date : f.sort === "applied" ? a.applied_date : a.updated_at;

  return apps
    .filter(
      (a) =>
        (!q || a.company_name.toLowerCase().includes(q) || a.job_title.toLowerCase().includes(q)) &&
        (f.status === "all" || a.status === f.status) &&
        (f.role === "all" || a.role_type === f.role),
    )
    .sort((a, b) => {
      const ka = key(a), kb = key(b);
      // Fix #6: nulls always sort to the end regardless of direction.
      if (!ka && !kb) return 0;
      if (!ka) return 1;
      if (!kb) return -1;
      // Fix #5: deadline sorts ascending (soonest first); all other sorts
      // descend (most-recent first). Direction is now consistent and explicit.
      return f.sort === "deadline" ? ka.localeCompare(kb) : kb.localeCompare(ka);
    });
}
