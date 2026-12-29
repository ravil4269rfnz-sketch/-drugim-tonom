import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageFrame } from "../../components/site-shell";
import { SignOutButton } from "../../components/sign-out-button";
import { createClient } from "../../lib/supabase/server";

export const metadata: Metadata = { title: "Личный кабинет — Другим тоном" };

export default async function ProfilePage() {
  const supabase = await createClient();
  if (!supabase) return <PageFrame><section className="page-hero"><p className="eyebrow">NEW COMMUNITY</p><h1>Личное<br /><em>пространство.</em></h1><p>Чтобы открыть кабинет, сначала подключите проект Supabase и настройте переменные окружения.</p></section></PageFrame>;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return <PageFrame><section className="page-hero"><p className="eyebrow">NEW COMMUNITY</p><h1>Твоё личное<br /><em>пространство.</em></h1><p>Вход выполнен для {user.email}. Здесь будут храниться твои обращения и настройки согласий.</p></section><section className="inner-section feature-panel"><p className="eyebrow">ТВОЙ АККАУНТ</p><h2>Добро пожаловать.</h2><p>Сейчас кабинет находится на первом этапе. Истории пока не принимаются, пока не завершены проверка безопасности и настройка модерации.</p><SignOutButton /></section></PageFrame>;
}
