import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageFrame } from "../../components/site-shell";
import { createClient } from "../../lib/supabase/server";
import { blockAccount, submitSafetyReport, unblockAccount } from "./actions";

export const metadata: Metadata = { title: "Безопасность и жалобы — Другим тоном" };

const reasonLabels: Record<string,string> = {
  harassment: "Травля или преследование",
  threats: "Угрозы или шантаж",
  privacy: "Нарушение частной жизни",
  impersonation: "Выдача себя за другого",
  misinformation: "Ложная или вводящая в заблуждение информация",
  unsafe_content: "Опасный или незаконный материал",
  other: "Другое"
};

export default async function SafetyPage({searchParams}:{searchParams:Promise<Record<string,string|undefined>>}) {
  const params = await searchParams;
  const supabase = await createClient();
  if (!supabase) return <PageFrame><section className="page-hero"><p className="eyebrow">SAFETY & TRUST</p><h1>Безопасность<br /><em>участников.</em></h1><p>Подключите Supabase, чтобы использовать защищённые инструменты безопасности.</p></section></PageFrame>;
  const {data:{user}} = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const {data:blocks} = await supabase.from("user_blocks").select("blocked_user_id,created_at").eq("blocker_id",user.id).order("created_at",{ascending:false});
  const blockRows = (blocks ?? []) as unknown as Array<{blocked_user_id:string;created_at:string}>;
  const messages:Record<string,string> = {
    reported:"Жалоба передана в закрытую очередь. Спасибо, что сообщили.",
    blocked:"Аккаунт заблокирован.",
    unblocked:"Блокировка снята.",
    "invalid-report":"Проверьте категорию и текст жалобы.",
    "report-failed":"Не удалось отправить жалобу. Проверьте, применена ли миграция безопасности.",
    "invalid-account":"Укажите корректный ID аккаунта.",
    "block-failed":"Не удалось заблокировать аккаунт. Проверьте ID и миграцию.",
    "unblock-failed":"Не удалось снять блокировку.",
    "not-configured":"Сначала подключите базу данных."
  };

  return <PageFrame>
    <section className="page-hero"><p className="eyebrow">SAFETY & TRUST</p><h1>Твоё спокойствие<br /><em>важно.</em></h1><p>Можно сообщить о нарушении правил и управлять списком заблокированных аккаунтов. Жалобы доступны только тебе и уполномоченной команде.</p></section>
    <section className="inner-section safety-layout">
      {params.reported || params.blocked || params.unblocked || params.error ? <p className="auth-message" role="status">{messages[params.error ?? (params.reported?"reported":params.blocked?"blocked":"unblocked")]}</p> : null}
      <div className="feature-panel safety-panel"><p className="eyebrow">СООБЩИТЬ О ПРОБЛЕМЕ</p><h2>Отправить жалобу</h2><p>Не включай пароли, документы, адреса или лишние личные сведения. Укажи только то, что нужно команде для проверки.</p>
        <form action={submitSafetyReport} className="auth-form">
          <label>На что жалоба<select name="subject_type" required><option value="platform">Работа платформы</option><option value="story">История или материал</option><option value="account">Аккаунт пользователя</option><option value="other">Другое</option></select></label>
          <label>Ссылка или идентификатор материала/аккаунта (необязательно)<input name="subject_reference" maxLength={300} placeholder="URL или ID обращения" /></label>
          <label>Причина<select name="reason" required>{Object.entries(reasonLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
          <label>Что произошло?<textarea name="details" rows={6} minLength={10} maxLength={4000} required placeholder="Опиши ситуацию спокойно и по существу…" /></label>
          <button type="submit">ОТПРАВИТЬ ЖАЛОБУ</button>
        </form>
      </div>
      <div className="feature-panel safety-panel"><p className="eyebrow">ЛИЧНЫЕ ГРАНИЦЫ</p><h2>Заблокированные аккаунты</h2><p>Блокировка действует на уровне аккаунта. Пока в платформе не включены личные сообщения и публичные профили, она служит заделом для будущих функций взаимодействия.</p>
        <form action={blockAccount} className="auth-form"><label>ID аккаунта<input name="account_id" required maxLength={36} placeholder="UUID аккаунта" /></label><button type="submit">ЗАБЛОКИРОВАТЬ</button></form>
        {!blockRows.length ? <p className="demo-note">Список блокировок пуст.</p> : <div className="blocked-list">{blockRows.map((item)=><article key={item.blocked_user_id}><span>{item.blocked_user_id}</span><form action={unblockAccount}><input type="hidden" name="account_id" value={item.blocked_user_id}/><button className="profile-action" type="submit">Разблокировать</button></form></article>)}</div>}
      </div>
      <p className="demo-note">Если кому-либо угрожает непосредственная опасность, не жди ответа платформы — обратись в местные экстренные службы.</p>
    </section>
  </PageFrame>;
}
