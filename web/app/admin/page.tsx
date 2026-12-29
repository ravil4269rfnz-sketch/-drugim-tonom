import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageFrame } from "../../components/site-shell";
import { createClient } from "../../lib/supabase/server";
import { updateEditorialStatus } from "./actions";

export const metadata: Metadata = { title: "Редакционная панель — Другим тоном" };

type SubmissionRecord = {
  id: string;
  title: string;
  category: string;
  body: string;
  status: string;
  created_at: string;
  author_id: string;
};
type ConsentRecord = { submission_id: string; consent_type: string; granted: boolean };
type SubmissionAuditRecord = { id: string; submission_id: string; old_status: string; new_status: string; note: string | null; created_at: string };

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

  const [{ data: submissions, error }, { data: consentRecords }] = await Promise.all([
    context.supabase
      .from("submissions")
      .select("id,title,category,body,status,created_at,author_id")
      .order("created_at", { ascending: false })
      .limit(100),
    context.supabase
      .from("submission_consents")
      .select("submission_id,consent_type,granted")
  ]);
  const submissionRows = (submissions ?? []) as unknown as SubmissionRecord[];
  const consentRows = (consentRecords ?? []) as unknown as ConsentRecord[];
  const submissionsWithConsents = submissionRows.map((item) => ({
    ...item,
    submission_consents: consentRows.filter((consent) => consent.submission_id === item.id)
  }));

  const { data: auditEntries } = await context.supabase
    .from("submission_status_audit")
    .select("id,submission_id,old_status,new_status,note,created_at")
    .order("created_at", { ascending: false })
    .limit(100);
  const auditRows = (auditEntries ?? []) as unknown as SubmissionAuditRecord[];

  return <PageFrame>
    <section className="page-hero"><p className="eyebrow">NEW ADMIN · ЗАКРЫТЫЙ ДОСТУП</p><h1>Редакционная<br /><em>панель.</em></h1><p>Закрытая очередь обращений. Решения фиксируются в журнале. Одобрение редакцией само по себе не публикует историю.</p></section>
    <section className="inner-section admin-section"><p><a className="primary" href="/admin/reports">ОТКРЫТЬ ОЧЕРЕДЬ ЖАЛОБ ↗</a></p>
      {params.updated && <p className="auth-message" role="status">Статус обновлён. Действие записано в журнал.</p>}
      {params.error && <p className="admin-warning" role="alert">Не удалось выполнить действие. Проверьте права доступа и применённые миграции.</p>}
      {error ? <div className="intake-closed"><strong>Очередь пока недоступна.</strong><p>Примените миграции Supabase по порядку, включая миграцию редакционной очереди.</p></div> :
        !submissionsWithConsents.length ? <p className="demo-note">Очередь пуста. Новые обращения не принимаются, пока не завершены проверки безопасности.</p> :
        <div className="admin-queue">
          <p className="eyebrow">ПОСЛЕДНИЕ ОБРАЩЕНИЯ · ДО 100</p>
          {submissionsWithConsents.map((item) => <article className="admin-item" key={item.id}>
            <div className="admin-item-head"><div><p className="eyebrow">{item.category.replaceAll("_"," ").toUpperCase()}</p><h2>{item.title}</h2><p className="admin-meta">{new Date(item.created_at).toLocaleString("ru-RU")} · {labels[item.status] ?? item.status}</p></div></div>
            <p className="admin-consent">{item.submission_consents?.some((consent: { consent_type: string; granted: boolean }) => consent.consent_type === "text_publication" && consent.granted) ? "Есть отдельное согласие на рассмотрение публикации." : "Нет согласия на публикацию — одобрение заблокировано."}</p>
            <div className="admin-story">{item.body}</div>
            {item.status !== "withdrawn" && <form action={updateEditorialStatus} className="admin-actions">
              <input type="hidden" name="submission_id" value={item.id} />
              <label>Внутренняя заметка редакции (не видна автору)<input name="note" maxLength={1000} placeholder="Комментарий для журнала действий" /></label>
              <label>Сообщение автору (необязательно)<input name="author_message" maxLength={2000} placeholder="Личный ответ автору обращения" /></label>
              <div className="admin-buttons">
                {item.status !== "reviewing" && <button name="new_status" value="reviewing">Взять в работу</button>}
                {item.status !== "approved" && <button name="new_status" value="approved" disabled={!item.submission_consents?.some((consent: { consent_type: string; granted: boolean }) => consent.consent_type === "text_publication" && consent.granted)}>Одобрить редакцией</button>}
                {item.status !== "rejected" && <button name="new_status" value="rejected">Отклонить</button>}
              </div>
            </form>}
          </article>)}
        </div>
      }
      {!!auditRows.length && <div className="admin-audit"><p className="eyebrow">ЖУРНАЛ ДЕЙСТВИЙ · ПОСЛЕДНИЕ 100</p>
        {auditRows.map((entry) => <article key={entry.id}><p><strong>{labels[entry.old_status] ?? entry.old_status}</strong> → <strong>{labels[entry.new_status] ?? entry.new_status}</strong></p><span>{new Date(entry.created_at).toLocaleString("ru-RU")}</span>{entry.note && <p>{entry.note}</p>}</article>)}
      </div>}
    </section>
  </PageFrame>;
}
