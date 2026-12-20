export const STATUSES = ["Saved", "Applied", "Assessment", "Interview", "Offer", "Rejected"] as const;
export type Status = (typeof STATUSES)[number];
export const ROLE_TYPES = ["Full-Time", "Internship", "Part-Time", "Contract"] as const;
export type RoleType = (typeof ROLE_TYPES)[number];

export interface Application {
  id: string;
  user_id: string;
  company_name: string;
  job_title: string;
  role_type: RoleType;
  location: string | null;
  application_url: string | null;
  status: Status;
  applied_date: string | null;
  deadline_date: string | null;
  interview_date: string | null;
  follow_up_date: string | null;
  salary_details: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}
export type AppRow = Application & { checklist_items: { id: string; is_completed: boolean }[] };

export interface ChecklistItem {
  id: string;
  application_id: string;
  title: string;
  is_completed: boolean;
  position: number;
}

export const STATUS_STYLE: Record<Status, { badge: string; bar: string }> = {
  Saved: { badge: "bg-slate-100 text-slate-700", bar: "bg-slate-400" },
  Applied: { badge: "bg-sky-100 text-sky-700", bar: "bg-sky-500" },
  Assessment: { badge: "bg-amber-100 text-amber-700", bar: "bg-amber-500" },
  Interview: { badge: "bg-violet-100 text-violet-700", bar: "bg-violet-500" },
  Offer: { badge: "bg-emerald-100 text-emerald-700", bar: "bg-emerald-500" },
  Rejected: { badge: "bg-rose-100 text-rose-700", bar: "bg-rose-400" },
};
