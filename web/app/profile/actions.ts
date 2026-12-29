"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";

export async function withdrawOwnSubmission(formData: FormData) {
  const submissionId = String(formData.get("submission_id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(submissionId)) redirect("/profile?error=invalid-id");

  const supabase = await createClient();
  if (!supabase) redirect("/profile?error=not-configured");

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.rpc("author_withdraw_submission", {
    p_submission_id: submissionId
  });

  if (error) redirect("/profile?error=withdraw-failed");
  revalidatePath("/profile");
  revalidatePath("/admin");
  redirect("/profile?withdrawn=1");
}
