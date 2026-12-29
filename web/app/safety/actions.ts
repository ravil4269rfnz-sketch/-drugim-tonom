"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";

async function getUserClient() {
  const supabase = await createClient();
  if (!supabase) redirect("/safety?error=not-configured");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return supabase;
}

export async function submitSafetyReport(formData: FormData) {
  const supabase = await getUserClient();
  const subjectType = String(formData.get("subject_type") ?? "");
  const subjectReference = String(formData.get("subject_reference") ?? "");
  const reason = String(formData.get("reason") ?? "");
  const details = String(formData.get("details") ?? "").trim();
  if (!["story","account","platform","other"].includes(subjectType) ||
      !["harassment","threats","privacy","impersonation","misinformation","unsafe_content","other"].includes(reason) ||
      details.length < 10 || details.length > 4000 || subjectReference.length > 300) {
    redirect("/safety?error=invalid-report");
  }
  const { error } = await supabase.rpc("submit_safety_report", {
    p_subject_type: subjectType,
    p_subject_reference: subjectReference,
    p_reason: reason,
    p_details: details
  });
  if (error) redirect("/safety?error=report-failed");
  revalidatePath("/safety");
  redirect("/safety?reported=1");
}

export async function blockAccount(formData: FormData) {
  const supabase = await getUserClient();
  const accountId = String(formData.get("account_id") ?? "").trim();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(accountId)) {
    redirect("/safety?error=invalid-account");
  }
  const { error } = await supabase.rpc("block_user", { p_blocked_user_id: accountId });
  if (error) redirect("/safety?error=block-failed");
  revalidatePath("/safety");
  redirect("/safety?blocked=1");
}

export async function unblockAccount(formData: FormData) {
  const supabase = await getUserClient();
  const accountId = String(formData.get("account_id") ?? "").trim();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(accountId)) {
    redirect("/safety?error=invalid-account");
  }
  const { error } = await supabase.rpc("unblock_user", { p_blocked_user_id: accountId });
  if (error) redirect("/safety?error=unblock-failed");
  revalidatePath("/safety");
  redirect("/safety?unblocked=1");
}
