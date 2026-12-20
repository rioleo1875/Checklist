"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "./supabase/client";
import type { AppRow, Status } from "./types";

export function useApplications() {
  const supabase = useMemo(() => createClient(), []);
  const [apps, setApps] = useState<AppRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    const { data, error } = await supabase
      .from("applications")
      .select("*, checklist_items(id, is_completed)")
      .order("updated_at", { ascending: false });
    // Fix #4: on error, preserve the existing apps list so the UI does not
    // show a stale empty state. Only clear apps when we have fresh data.
    if (error) {
      setError(error.message);
    } else {
      setApps((data ?? []) as AppRow[]);
      setError(null);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => { reload(); }, [reload]);

  const moveStatus = useCallback(async (id: string, status: Status) => {
    let prev: AppRow[] = [];
    setApps((a) => { prev = a; return a.map((x) => (x.id === id ? { ...x, status } : x)); });
    const { error } = await supabase.from("applications").update({ status }).eq("id", id);
    if (error) { setApps(prev); setError(error.message); }
  }, [supabase]);

  const remove = useCallback(async (id: string) => {
    const { error } = await supabase.from("applications").delete().eq("id", id);
    if (error) setError(error.message);
    else setApps((a) => a.filter((x) => x.id !== id));
  }, [supabase]);

  return { apps, loading, error, reload, moveStatus, remove };
}
