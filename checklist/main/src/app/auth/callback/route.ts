import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}/dashboard`);
    // Fix #12: surface the reason for failure instead of silently redirecting.
    const url = new URL(`${origin}/login`);
    url.searchParams.set("error", error.message);
    return NextResponse.redirect(url.toString());
  }
  // No code in the URL — redirect to login with a generic message.
  const url = new URL(`${origin}/login`);
  url.searchParams.set("error", "Missing confirmation code.");
  return NextResponse.redirect(url.toString());
}
