import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { PageFrame } from "../../components/site-shell";
import { SignOutButton } from "../../components/sign-out-button";
import { WithdrawSubmissionButton } from "../../components/withdraw-submission-button";
import { createClient } from "../../lib/supabase/server";

export const metadata: Metadata = { title: "Личный кабинет — Другим тоном" };

const statusLabels: Record<string,string> = {
  pending: "Ожидает рассмотрения",
  reviewing: "На рассмотрении",
  approved: "Одобрено редакцией",
  rejected: "Не принято к публикации",
  withdrawn: "Отозвано автором"
};

export default async function ProfilePage({
  searchParams
}: {
  searchParams: Promise<{ error?: string; withdrawn?: string }>
}) {
  const params = await searchParams;
  const supabase = await createClient();
  if (!supabase) return <PageFrame><section className="page-hero"><p className="eyebrow">NEW COMMUNITY</p><h1>Личное<br /><em>пространство.</em></h1><p>Чтобы открыть кабинет, сначала подключите проект Supabase и настройте переменные окружения.</p></section></PageFrame>;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: submissions, error } = await supabase
    .from("submissions")
    .select("id,title,category,status,created_at")
    .eq("author_id", user.id)
    .order("created_at", { ascending: false });
  const submissionRows = (submissions ?? []) as unknown as Array<{ id: string; title: string; category: string; status: string; created_at: string }>;

  const { count: unreadNotifications } = await supabase.from("notifications").select("id", { count: "exact", head: true }).eq("recipient_id", user.id).is("read_at", null);

  const message = params.withdrawn
    ? "Обращение отозвано. Редакция больше не должна продолжать его рассмотрение."
    : params.error === "withdraw-failed"
      ? "Не удалось отозвать обращение. Возможно, оно уже отозвано или база ещё не обновлена."
      : params.error === "not-configured"
        ? "Сначала необходимо подключить базу данных."
        : null;

  return <PageFrame>
    <section className="page-hero"><p className="eyebrow">NEW COMMUNITY</p><h1>Твоё личное<br /><em>пространство.</em></h1><p>Вход выполнен для {user.email}. Здесь видны только твои обращения.</p></section>
    <section className="inner-section">
      <div className="feature-panel"><p className="eyebrow">ТВОЙ АККАУНТ</p><p><Link className="primary" href="/notifications">УВЕДОМЛЕНИЯ · {unreadNotifications ?? 0} НОВЫХ ↗</Link></p><h2>Добро пожаловать.</h2><p>Публикация не происходит автоматически. Ты можешь отдельно разрешить редакции рассмотреть текст для возможной публикации.</p><Link className="primary" href="/voice/submit">ПЕРЕЙТИ К NEW VOICE ↗</Link><SignOutButton /></div>
      <div className="submission-list"><p className="eyebrow">МОИ ОБРАЩЕНИЯ</p>
        {message && <p className="demo-note" role="status">{message}</p>}
        {error ? <p className="demo-note">Список появится после установки миграций базы данных Supabase.</p> :
          !submissionRows.length ? <p className="demo-note">Пока обращений нет. Приём историй откроется после завершения всех проверок.</p> :
          submissionRows.map((item) => <article className="submission-item" key={item.id}>
            <div><h3>{item.title}</h3><p>{new Date(item.created_at).toLocaleDateString("ru-RU")}</p></div>
            <span>{statusLabels[item.status] ?? "Статус обновляется"}</span>
            {item.status !== "withdrawn" && <WithdrawSubmissionButton submissionId={item.id} />}
          </article>)
        }
      </div>
    </section>
  </PageFrame>;
}
