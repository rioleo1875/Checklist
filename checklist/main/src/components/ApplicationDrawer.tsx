"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ExternalLink, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ROLE_TYPES, STATUSES, type AppRow, type RoleType, type Status } from "@/lib/types";
import { toLocalInput } from "@/lib/utils";
import Checklist from "./Checklist";

interface Form {
  company_name: string; job_title: string; role_type: RoleType; location: string; application_url: string;
  status: Status; applied_date: string; deadline_date: string; interview_date: string; follow_up_date: string;
  salary_details: string; notes: string;
}
const EMPTY: Form = {
  company_name: "", job_title: "", role_type: "Full-Time", location: "", application_url: "", status: "Saved",
  applied_date: "", deadline_date: "", interview_date: "", follow_up_date: "", salary_details: "", notes: "",
};

function formFromApp(app: AppRow): Form {
  return {
    company_name: app.company_name,
    job_title: app.job_title,
    role_type: app.role_type,
    location: app.location ?? "",
    application_url: app.application_url ?? "",
    status: app.status,
    // Fix #1: all date fields use the same normalisation path so the form
    // always holds plain yyyy-MM-dd (or datetime-local) strings, never raw
    // timestamptz values that would be re-saved verbatim.
    applied_date: app.applied_date ?? "",
    deadline_date: app.deadline_date ?? "",
    interview_date: toLocalInput(app.interview_date),
    follow_up_date: app.follow_up_date ?? "",
    salary_details: app.salary_details ?? "",
    notes: app.notes ?? "",
  };
}

export default function ApplicationDrawer({
  app,
  onClose,
  onChanged,
}: {
  app: AppRow | null;
  onClose: () => void;
  onChanged: () => void;
}) {
  const supabase = useMemo(() => createClient(), []);

  // Fix #2: derive id and form from the app prop via useEffect so that if the
  // prop changes (without an unmount) the form updates to the new record.
  const [id, setId] = useState<string | null>(app?.id ?? null);
  const [f, setF] = useState<Form>(app ? formFromApp(app) : EMPTY);
  useEffect(() => {
    setId(app?.id ?? null);
    setF(app ? formFromApp(app) : EMPTY);
    setSaved(false);
    setError(null);
  }, [app]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  // Fix #8: track whether the user has made unsaved changes
  const isDirty = useRef(false);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setF((p) => ({ ...p, [k]: v }));
    setSaved(false);
    isDirty.current = true;
  };

  function handleClose() {
    if (isDirty.current && !window.confirm("You have unsaved changes. Close anyway?")) return;
    onClose();
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const errs: string[] = [];
    if (!f.company_name.trim()) errs.push("Company name is required");
    if (!f.job_title.trim()) errs.push("Job title is required");
    if (f.application_url.trim() && !/^https?:\/\/\S+$/i.test(f.application_url.trim()))
      errs.push("Link must start with http:// or https://");
    if (errs.length) return setError(errs.join(". ") + ".");
    setSaving(true);
    setError(null);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return setError("Not authenticated.");
    const payload = {
      ...(id ? {} : { user_id: user.id }),
      company_name: f.company_name.trim(),
      job_title: f.job_title.trim(),
      role_type: f.role_type,
      status: f.status,
      location: f.location.trim() || null,
      application_url: f.application_url.trim() || null,
      // Fix #1: date fields are stored as plain dates; only interview_date is a
      // timestamptz so it needs ISO conversion. The others are sent as-is.
      applied_date: f.applied_date || null,
      deadline_date: f.deadline_date || null,
      follow_up_date: f.follow_up_date || null,
      interview_date: f.interview_date ? new Date(f.interview_date).toISOString() : null,
      salary_details: f.salary_details.trim() || null,
      notes: f.notes.trim() || null,
    };
    const res = id
      ? await supabase.from("applications").update(payload).eq("id", id).select("id").single()
      : await supabase.from("applications").insert(payload).select("id").single();
    setSaving(false);
    if (res.error) return setError(res.error.message);
    setId(res.data.id);
    setSaved(true);
    isDirty.current = false;
    onChanged();
  }

  const field = (label: string, key: keyof Form, type = "text", extra = "") => (
    <div className={extra}>
      <label className="label" htmlFor={key}>{label}</label>
      <input id={key} type={type} className="input" value={f[key]} onChange={(e) => set(key, e.target.value as never)} />
    </div>
  );

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <button aria-label="Close" className="absolute inset-0 bg-ink/30" onClick={handleClose} />
      <div role="dialog" aria-modal="true" aria-label="Application details" className="relative h-full w-full max-w-lg overflow-y-auto bg-white dark:bg-[#1e1730] p-5 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-semibold">{id ? "Application" : "New application"}</h2>
          <button aria-label="Close" onClick={handleClose} className="rounded-lg p-1 hover:bg-brand-soft"><X size={20} /></button>
        </div>
        <form onSubmit={save} className="grid grid-cols-2 gap-3" noValidate>
          {field("Company *", "company_name", "text", "col-span-2 sm:col-span-1")}
          {field("Job title *", "job_title", "text", "col-span-2 sm:col-span-1")}
          <div>
            <label className="label" htmlFor="role_type">Role type</label>
            <select id="role_type" className="input" value={f.role_type} onChange={(e) => set("role_type", e.target.value as RoleType)}>
              {ROLE_TYPES.map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="status">Status</label>
            <select id="status" className="input" value={f.status} onChange={(e) => set("status", e.target.value as Status)}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          {field("Location", "location", "text", "col-span-2 sm:col-span-1")}
          {field("Salary / stipend", "salary_details", "text", "col-span-2 sm:col-span-1")}
          <div className="col-span-2">
            <label className="label" htmlFor="application_url">Application link</label>
            <div className="flex gap-2">
              <input
                id="application_url"
                className="input"
                placeholder="https://"
                value={f.application_url}
                onChange={(e) => set("application_url", e.target.value)}
              />
              {id && f.application_url && (
                <a aria-label="Open link" href={f.application_url} target="_blank" rel="noreferrer" className="btn-ghost px-2.5">
                  <ExternalLink size={16} />
                </a>
              )}
            </div>
          </div>
          {field("Applied on", "applied_date", "date")}
          {field("Deadline", "deadline_date", "date")}
          {field("Interview", "interview_date", "datetime-local")}
          {field("Follow-up", "follow_up_date", "date")}
          <div className="col-span-2">
            <label className="label" htmlFor="notes">Notes</label>
            <textarea id="notes" rows={4} className="input" value={f.notes} onChange={(e) => set("notes", e.target.value)} />
          </div>
          {error && <p role="alert" className="col-span-2 text-sm text-rose-600">{error}</p>}
          <div className="col-span-2 flex items-center gap-3">
            <button className="btn-primary" disabled={saving}>{saving ? "Saving…" : id ? "Save changes" : "Add application"}</button>
            {saved && <span className="text-sm text-emerald-700">Saved</span>}
          </div>
        </form>
        {id
          ? <Checklist applicationId={id} onChanged={onChanged} />
          : <p className="mt-6 text-sm text-ink/60">Save the application to add a requirements checklist.</p>}
      </div>
    </div>
  );
}
