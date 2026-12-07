import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase";

export async function POST(request: Request) {
  const { podId, content } = await request.json();

  const trimmed = (content as string)?.trim();
  if (!trimmed) {
    return NextResponse.json({ error: "Message cannot be empty" }, { status: 400 });
  }
  if (!podId) {
    return NextResponse.json({ error: "Pod ID is required" }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  // Verify pod exists and is not expired
  const { data: pod } = await supabase
    .from("pods")
    .select("expires_at")
    .eq("id", podId)
    .single();

  if (!pod) {
    return NextResponse.json({ error: "Pod not found" }, { status: 404 });
  }
  if (new Date(pod.expires_at) <= new Date()) {
    return NextResponse.json({ error: "This pod has ended" }, { status: 400 });
  }

  // Verify membership before attempting insert (clearer error than RLS violation)
  const { data: membership } = await supabase
    .from("pod_members")
    .select("pod_id")
    .eq("pod_id", podId)
    .eq("user_id", user.id)
    .single();

  if (!membership) {
    return NextResponse.json(
      { error: "You are not a member of this pod" },
      { status: 403 }
    );
  }

  const { error } = await supabase
    .from("messages")
    .insert({ pod_id: podId, user_id: user.id, content: trimmed });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
