"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";

async function getAuthorizedClient() {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const role = user.app_metadata?.role;
  if (role !== "editor" && role !== "admin") return { forbidden: true as const };
  return { supabase, forbidden: false as const };
}

export async function updateEditorialStatus(formData: FormData) {
  "use server";
  const context = await getAuthorizedClient();
  if (!context) redirect("/admin?error=not-configured");
  if (context.forbidden) redirect("/?error=forbidden");

  const submissionId = String(formData.get("submission_id") ?? "");
  const nextStatus = String(formData.get("new_status") ?? "");
  const note = String(formData.get("note") ?? "");
  const authorMessage = String(formData.get("author_message") ?? "").trim().slice(0,2000);
  if (!/^[0-9a-f-]{36}$/i.test(submissionId)) redirect("/admin?error=invalid-id");
  if (!["reviewing", "approved", "rejected"].includes(nextStatus)) redirect("/admin?error=invalid-status");

  // Supabase's generated RPC overload type currently resolves this void-returning endpoint incorrectly.
  // Keep the exact verified argument contract at this boundary.
  const editorialRpc = context.supabase.rpc.bind(context.supabase) as unknown as (
    name: string,
    args: Record<string, string>
  ) => Promise<{ error: { message: string } | null }>;
  const { error } = await editorialRpc("editor_update_submission_status_with_message", {
    p_submission_id: submissionId,
    p_new_status: nextStatus,
    p_note: note,
    p_author_message: authorMessage
  });
  if (error) redirect("/admin?error=update-failed");
  revalidatePath("/admin");
  revalidatePath("/profile");
  revalidatePath("/notifications");
  redirect("/admin?updated=1");
}
