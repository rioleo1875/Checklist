"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { ChecklistItem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ProgressBar } from "./ui";

const PRESETS = ["Resume", "Portfolio", "Cover Letter", "References"];

export default function Checklist({ applicationId, onChanged }: { applicationId: string; onChanged: () => void }) {
  const supabase = useMemo(() => createClient(), []);
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  // Fix #9: track whether the rename input was committed (Enter / button) vs
  // abandoned (Escape or accidental focus loss) so blur doesn't save partial input.
  const renameCommitted = useRef(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("checklist_items")
      .select("*")
      .eq("application_id", applicationId)
      .order("position")
      .order("created_at");
    if (error) setError(error.message);
    else setItems((data ?? []) as ChecklistItem[]);
    setLoading(false);
  }, [supabase, applicationId]);

  useEffect(() => { load(); }, [load]);

  async function run(p: PromiseLike<{ error: { message: string } | null }>) {
    const { error } = await p;
    if (error) setError(error.message);
    else { setError(null); await load(); onChanged(); }
  }

  const add = (t: string) => {
    const v = t.trim();
    if (!v) return;
    setTitle("");
    return run(supabase.from("checklist_items").insert({ application_id: applicationId, title: v, position: items.length }));
  };

  // Fix #3: snapshot the previous items before the optimistic update so we can
  // revert on error.
  const toggle = (it: ChecklistItem) => {
    const prev = items;
    setItems((l) => l.map((x) => (x.id === it.id ? { ...x, is_completed: !x.is_completed } : x)));
    supabase.from("checklist_items").update({ is_completed: !it.is_completed }).eq("id", it.id).then(({ error }) => {
      if (error) { setItems(prev); setError(error.message); }
      else { setError(null); onChanged(); }
    });
  };

  const commitRename = (id: string) => {
    renameCommitted.current = true;
    const v = draft.trim();
    setEditing(null);
    if (v) return run(supabase.from("checklist_items").update({ title: v }).eq("id", id));
  };

  // Fix #9: only save on blur if the user committed via Enter/button, not on
  // accidental focus loss or Escape.
  const handleRenameBlur = (id: string) => {
    if (!renameCommitted.current) {
      setEditing(null);
    }
    renameCommitted.current = false;
  };

  const startEditing = (it: ChecklistItem) => {
    renameCommitted.current = false;
    setEditing(it.id);
    setDraft(it.title);
  };

  const remove = (id: string) => run(supabase.from("checklist_items").delete().eq("id", id));

  const done = items.filter((i) => i.is_completed).length;
  const pct = items.length ? Math.round((done / items.length) * 100) : 0;
  const missing = PRESETS.filter((p) => !items.some((i) => i.title.toLowerCase() === p.toLowerCase()));

  return (
    <section className="mt-6 border-t border-line pt-5">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-lg font-semibold">Requirements</h3>
        <span className="text-xs text-ink/60">{done}/{items.length} done</span>
      </div>
      <ProgressBar pct={pct} />
      {error && <p role="alert" className="mt-2 text-sm text-rose-600">{error}</p>}
      {loading ? (
        <p className="mt-3 text-sm text-ink/60">Loading…</p>
      ) : items.length === 0 ? (
        <p className="mt-3 text-sm text-ink/60">No tasks yet. Add one below or pick a preset.</p>
      ) : (
        <ul className="mt-3 space-y-1.5">
          {items.map((it) => (
            <li key={it.id} className="flex items-center gap-2 rounded-lg border border-line px-2 py-1.5 dark:border-[#3a2f50]">
              <button
                aria-label={it.is_completed ? "Mark as pending" : "Mark as done"}
                onClick={() => toggle(it)}
                className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded border", it.is_completed ? "border-brand bg-brand text-white" : "border-line bg-white dark:bg-[#2e2445] dark:border-[#3a2f50]")}
              >
                {it.is_completed && <Check size={14} />}
              </button>
              {editing === it.id ? (
                <input
                  autoFocus
                  className="input py-1"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onBlur={() => handleRenameBlur(it.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") { e.preventDefault(); commitRename(it.id); }
                    if (e.key === "Escape") { renameCommitted.current = false; setEditing(null); }
                  }}
                />
              ) : (
                <span className={cn("flex-1 text-sm", it.is_completed && "text-ink/40 line-through")}>{it.title}</span>
              )}
              <button aria-label="Edit task" className="text-ink/40 hover:text-brand" onClick={() => startEditing(it)}>
                <Pencil size={14} />
              </button>
              <button aria-label="Delete task" className="text-ink/40 hover:text-rose-600" onClick={() => remove(it.id)}>
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); add(title); }}>
        <input aria-label="New task" className="input" placeholder="Add a task" value={title} onChange={(e) => setTitle(e.target.value)} />
        <button className="btn-primary" aria-label="Add task"><Plus size={16} /></button>
      </form>
      {missing.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {missing.map((p) => (
            <button key={p} className="rounded-full border border-line px-2.5 py-1 text-xs text-ink/70 hover:bg-brand-soft dark:border-[#3a2f50]" onClick={() => add(p)}>
              + {p}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
