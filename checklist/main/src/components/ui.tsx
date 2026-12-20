import { STATUS_STYLE, type Status } from "@/lib/types";
import { cn } from "@/lib/utils";

export function StatusBadge({ status }: { status: Status }) {
  return <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", STATUS_STYLE[status].badge)}>{status}</span>;
}
export function RoleBadge({ role }: { role: string }) {
  return <span className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand">{role}</span>;
}
export function ProgressBar({ pct }: { pct: number }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-brand-soft" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${pct}%` }} />
    </div>
  );
}
export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-3xl font-semibold">{title}</h1>
      {children}
    </div>
  );
}
export function Loading() {
  return <p className="py-10 text-center text-sm text-ink/60">Loading…</p>;
}
export function ErrorMsg({ message }: { message: string | null }) {
  return message ? <p role="alert" className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{message}</p> : null;
}
export function Empty({ text, children }: { text: string; children?: React.ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-4 py-12 text-center">
      <p className="text-sm text-ink/60">{text}</p>
      {children}
    </div>
  );
}
