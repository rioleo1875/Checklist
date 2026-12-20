import { differenceInCalendarDays, format, parseISO } from "date-fns";
import type { AppRow } from "./types";

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
export const fmtDate = (d: string | null) => (d ? format(parseISO(d), "MMM d, yyyy") : "—");
export const toLocalInput = (d: string | null) => (d ? format(parseISO(d), "yyyy-MM-dd'T'HH:mm") : "");

export function deadlineInfo(date: string | null) {
  if (!date) return null;
  const d = differenceInCalendarDays(parseISO(date), new Date());
  if (d < 0) return { label: `${-d}d overdue`, cls: "text-rose-600" };
  if (d === 0) return { label: "Due today", cls: "text-amber-600" };
  if (d <= 7) return { label: `Due in ${d}d`, cls: "text-amber-600" };
  return { label: format(parseISO(date), "MMM d"), cls: "text-ink/60" };
}

export function progressOf(a: AppRow) {
  const total = a.checklist_items.length;
  const done = a.checklist_items.filter((i) => i.is_completed).length;
  return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
}
