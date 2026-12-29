"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";
export async function markNotificationRead(formData: FormData) {
  const id=String(formData.get("notification_id")??"");
  if(!/^[0-9a-f-]{36}$/i.test(id)) redirect("/notifications?error=invalid");
  const supabase=await createClient(); if(!supabase) redirect("/notifications?error=not-configured");
  const {data:{user}}=await supabase.auth.getUser(); if(!user) redirect("/login");
  const {error}=await supabase.rpc("mark_notification_read",{p_notification_id:id});
  if(error) redirect("/notifications?error=update-failed");
  revalidatePath("/notifications"); revalidatePath("/profile"); redirect("/notifications");
}
export async function markAllNotificationsRead() {
  const supabase=await createClient(); if(!supabase) redirect("/notifications?error=not-configured");
  const {data:{user}}=await supabase.auth.getUser(); if(!user) redirect("/login");
  const {error}=await supabase.rpc("mark_all_notifications_read");
  if(error) redirect("/notifications?error=update-failed");
  revalidatePath("/notifications"); revalidatePath("/profile"); redirect("/notifications");
}