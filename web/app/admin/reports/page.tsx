import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageFrame } from "../../../components/site-shell";
import { createClient } from "../../../lib/supabase/server";
import { updateReportStatus } from "./actions";

export const metadata: Metadata = { title: "Жалобы — NEW ADMIN" };
const reasons:Record<string,string> = {
  harassment:"Травля или преследование", threats:"Угрозы или шантаж",
  privacy:"Нарушение частной жизни", impersonation:"Выдача себя за другого",
  misinformation:"Ложная информация", unsafe_content:"Опасный материал", other:"Другое"
};
const statuses:Record<string,string> = {pending:"Новая",reviewing:"На рассмотрении",resolved:"Решена",dismissed:"Отклонена"};

export default async function AdminReportsPage({searchParams}:{searchParams:Promise<{error?:string;updated?:string}>}) {
  const params=await searchParams;
  const supabase=await createClient();
  if(!supabase) return <PageFrame><section className="page-hero"><h1>Жалобы</h1><p>Подключите Supabase.</p></section></PageFrame>;
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/login");
  if(!["editor","admin"].includes(String(user.app_metadata?.role??""))) return <PageFrame><section className="page-hero"><h1>Доступ<br/><em>ограничен.</em></h1></section></PageFrame>;

  const {data:reports,error}=await supabase.from("user_reports").select("id,reporter_id,subject_type,subject_reference,reason,details,status,created_at").order("created_at",{ascending:false}).limit(100);
  const {data:audit}=await supabase.from("user_report_audit").select("id,report_id,old_status,new_status,note,created_at").order("created_at",{ascending:false}).limit(100);
  const reportRows = (reports ?? []) as unknown as Array<{id:string;reporter_id:string;subject_type:string;subject_reference:string|null;reason:string;details:string;status:string;created_at:string}>;
  const auditRows = (audit ?? []) as unknown as Array<{id:string;report_id:string;old_status:string;new_status:string;note:string|null;created_at:string}>;
  return <PageFrame>
    <section className="page-hero"><p className="eyebrow">NEW ADMIN · SAFETY</p><h1>Очередь<br/><em>жалоб.</em></h1><p>Материалы доступны только уполномоченной редакции. Каждое изменение статуса фиксируется в журнале.</p></section>
    <section className="inner-section admin-section">
      {params.updated&&<p className="auth-message" role="status">Статус жалобы обновлён.</p>}
      {params.error&&<p className="admin-warning" role="alert">Не удалось выполнить действие. Проверьте миграцию и права доступа.</p>}
      {error?<p className="demo-note">Очередь жалоб недоступна. Примените миграцию безопасности.</p>:!reportRows.length?<p className="demo-note">Новых жалоб нет.</p>:reportRows.map(report=><article className="admin-item" key={report.id}>
        <p className="eyebrow">{reasons[report.reason]??report.reason} · {statuses[report.status]??report.status}</p>
        <p className="admin-meta">{new Date(report.created_at).toLocaleString("ru-RU")} · {report.subject_type} · заявитель {report.reporter_id}</p>
        {report.subject_reference&&<p className="admin-meta">Объект: {report.subject_reference}</p>}
        <div className="admin-story">{report.details}</div>
        <form action={updateReportStatus} className="admin-actions">
          <input type="hidden" name="report_id" value={report.id}/>
          <label>Внутренняя заметка для журнала<input name="note" maxLength={1000}/></label>
          <label>Сообщение заявителю (необязательно)<input name="reporter_message" maxLength={2000} placeholder="Ответ по результатам проверки"/></label>
          <div className="admin-buttons">
            {report.status!=="reviewing"&&<button name="new_status" value="reviewing">Взять в работу</button>}
            {report.status!=="resolved"&&<button name="new_status" value="resolved">Решена</button>}
            {report.status!=="dismissed"&&<button name="new_status" value="dismissed">Отклонить</button>}
          </div>
        </form>
      </article>)}
      {!!auditRows.length&&<div className="admin-audit"><p className="eyebrow">ЖУРНАЛ РАССМОТРЕНИЯ ЖАЛОБ</p>{auditRows.map(item=><article key={item.id}><p><strong>{statuses[item.old_status]??item.old_status}</strong> → <strong>{statuses[item.new_status]??item.new_status}</strong></p><span>{new Date(item.created_at).toLocaleString("ru-RU")}</span>{item.note&&<p>{item.note}</p>}</article>)}</div>}
    </section>
  </PageFrame>;
}
