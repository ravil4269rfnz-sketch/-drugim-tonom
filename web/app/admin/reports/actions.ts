"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "../../../lib/supabase/server";

export async function updateReportStatus(formData: FormData) {
  const supabase = await createClient();
  if (!supabase) redirect("/admin/reports?error=not-configured");
  const {data:{user}} = await supabase.auth.getUser();
  if (!user) redirect("/login");
  if (!["editor","admin"].includes(String(user.app_metadata?.role ?? ""))) redirect("/?error=forbidden");

  const reportId = String(formData.get("report_id") ?? "");
  const status = String(formData.get("new_status") ?? "");
  const note = String(formData.get("note") ?? "");
  const reporterMessage = String(formData.get("reporter_message") ?? "").trim().slice(0,2000);
  if (!/^[0-9a-f-]{36}$/i.test(reportId) || !["reviewing","resolved","dismissed"].includes(status)) redirect("/admin/reports?error=invalid");
  // Keep the verified RPC argument contract explicit while avoiding the generated void-RPC overload issue.
  const editorialRpc = supabase.rpc.bind(supabase) as unknown as (
    name: string,
    args: Record<string, string>
  ) => Promise<{ error: { message: string } | null }>;
  const {error} = await editorialRpc("editor_update_report_status_with_message", {
    p_report_id: reportId, p_new_status: status, p_note: note, p_reporter_message: reporterMessage
  });
  if (error) redirect("/admin/reports?error=update-failed");
  revalidatePath("/admin/reports");
  revalidatePath("/notifications");
  redirect("/admin/reports?updated=1");
}
