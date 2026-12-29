"use client";
import { useState } from "react";
import { createClient } from "../lib/supabase/client";

export function SignOutButton() {
  const [busy,setBusy] = useState(false);
  async function signOut() {
    setBusy(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      window.location.assign("/");
    } finally { setBusy(false); }
  }
  return <button className="profile-action" onClick={signOut} disabled={busy}>{busy ? "Выход…" : "Выйти из аккаунта"}</button>;
}
