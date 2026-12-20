import { parseISO } from "date-fns";
import type { AppRow } from "./types";

export type EventType = "deadline" | "interview" | "follow_up";
export interface CalEvent { key: string; app: AppRow; type: EventType; date: Date }

export const EVENT_META: Record<EventType, { label: string; pill: string; dot: string }> = {
  deadline: { label: "Deadline", pill: "bg-rose-100 text-rose-700", dot: "bg-rose-500" },
  interview: { label: "Interview", pill: "bg-violet-100 text-violet-700", dot: "bg-violet-500" },
  follow_up: { label: "Follow-up", pill: "bg-amber-100 text-amber-700", dot: "bg-amber-500" },
};

export function buildEvents(apps: AppRow[]): CalEvent[] {
  const out: CalEvent[] = [];
  for (const app of apps) {
    if (app.deadline_date) out.push({ key: app.id + "d", app, type: "deadline", date: parseISO(app.deadline_date) });
    if (app.interview_date) out.push({ key: app.id + "i", app, type: "interview", date: parseISO(app.interview_date) });
    if (app.follow_up_date) out.push({ key: app.id + "f", app, type: "follow_up", date: parseISO(app.follow_up_date) });
  }
  return out.sort((a, b) => a.date.getTime() - b.date.getTime());
}
