import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageFrame } from "../../components/site-shell";
import { createClient } from "../../lib/supabase/server";
import { updateEditorialStatus } from "./actions";

export const metadata: Metadata = { title: "Редакционная панель — Другим тоном" };

const labels: Record<string, string> = {
  pending: "Ожидает рассмотрения",
  reviewing: "На рассмотрении",
  approved: "Одобрено редакцией",
  rejected: "Не принято",
  withdrawn: "Отозвано автором"
};

async function getAuthorizedClient() {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const role = user.app_metadata?.role;
  if (role !== "editor" && role !== "admin") return { forbidden: true as const };
  return { supabase, forbidden: false as const };
}



export default async function AdminPage({
  searchParams
}: {
  searchParams: Promise<{ error?: string; updated?: string }>;
}) {
  const context = await getAuthorizedClient();
  const params = await searchParams;

  if (!context) return <PageFrame><section className="page-hero"><p className="eyebrow">NEW ADMIN</p><h1>Редакционная<br /><em>панель.</em></h1><p>Подключите Supabase, примените миграции и назначьте редакторскую роль через защищённые app_metadata.</p></section></PageFrame>;
  if (context.forbidden) return <PageFrame><section className="page-hero"><p className="eyebrow">ДОСТУП ОГРАНИЧЕН</p><h1>Только для<br /><em>редакции.</em></h1><p>У этой учётной записи нет редакторских прав. Роль нельзя назначить из пользовательского интерфейса.</p></section></PageFrame>;

  const { data: submissions, error } = await context.supabase
    .from("submissions")
    .select("id,title,category,body,status,created_at,author_id")
    .order("created_at", { ascending: false })
    .limit(100);

  return <PageFrame>
    <section className="page-hero"><p className="eyebrow">NEW ADMIN · ЗАКРЫТЫЙ ДОСТУП</p><h1>Редакционная<br /><em>панель.</em></h1><p>Закрытая очередь обращений. Решения фиксируются в журнале. Одобрение редакцией само по себе не публикует историю.</p></section>
    <section className="inner-section admin-section">
      {params.updated && <p className="auth-message" role="status">Статус обновлён. Действие записано в журнал.</p>}
      {params.error && <p className="admin-warning" role="alert">Не удалось выполнить действие. Проверьте права доступа и применённые миграции.</p>}
      {error ? <div className="intake-closed"><strong>Очередь пока недоступна.</strong><p>Примените миграции Supabase по порядку, включая миграцию редакционной очереди.</p></div> :
        !submissions?.length ? <p className="demo-note">Очередь пуста. Новые обращения не принимаются, пока не завершены проверки безопасности.</p> :
        <div className="admin-queue">
          <p className="eyebrow">ПОСЛЕДНИЕ ОБРАЩЕНИЯ · ДО 100</p>
          {submissions.map((item) => <article className="admin-item" key={item.id}>
            <div className="admin-item-head"><div><p className="eyebrow">{item.category.replaceAll("_"," ").toUpperCase()}</p><h2>{item.title}</h2><p className="admin-meta">{new Date(item.created_at).toLocaleString("ru-RU")} · {labels[item.status] ?? item.status}</p></div></div>
            <div className="admin-story">{item.body}</div>
            {item.status !== "withdrawn" && <form action={updateEditorialStatus} className="admin-actions">
              <input type="hidden" name="submission_id" value={item.id} />
              <label>Внутренняя заметка (необязательно)<input name="note" maxLength={1000} placeholder="Комментарий для журнала действий" /></label>
              <div className="admin-buttons">
                {item.status !== "reviewing" && <button name="new_status" value="reviewing">Взять в работу</button>}
                {item.status !== "approved" && <button name="new_status" value="approved">Одобрить редакцией</button>}
                {item.status !== "rejected" && <button name="new_status" value="rejected">Отклонить</button>}
              </div>
            </form>}
          </article>)}
        </div>
      }
    </section>
  </PageFrame>;
}
