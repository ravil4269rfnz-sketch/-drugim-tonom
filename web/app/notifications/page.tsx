import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { PageFrame } from "../../components/site-shell";
import { createClient } from "../../lib/supabase/server";
import { markAllNotificationsRead, markNotificationRead } from "./actions";
export const metadata: Metadata = { title: "Уведомления — Другим тоном" };
export default async function NotificationsPage({searchParams}:{searchParams:Promise<{error?:string}>}) {
 const params=await searchParams; const supabase=await createClient();
 if(!supabase) return <PageFrame><section className="page-hero"><p className="eyebrow">NEW COMMUNITY</p><h1>Твои<br/><em>уведомления.</em></h1><p>Подключите Supabase, чтобы включить уведомления.</p></section></PageFrame>;
 const {data:{user}}=await supabase.auth.getUser(); if(!user) redirect("/login");
 const {data:items,error}=await supabase.from("notifications").select("id,notification_type,title,message,submission_id,report_id,created_at,read_at").eq("recipient_id",user.id).order("created_at",{ascending:false}).limit(50);
 const notificationRows = (items ?? []) as unknown as Array<{id:string;notification_type:string;title:string;message:string;submission_id:string|null;report_id:string|null;created_at:string;read_at:string|null}>;
 const unread=notificationRows.filter(item=>!item.read_at).length;
 return <PageFrame><section className="page-hero"><p className="eyebrow">NEW COMMUNITY · INBOX</p><h1>Твои<br/><em>уведомления.</em></h1><p>Обновления по твоим обращениям и жалобам. Эти сообщения доступны только владельцу аккаунта.</p></section>
 <section className="inner-section notification-section"><div className="notification-toolbar"><p className="eyebrow">{unread} НЕПРОЧИТАННЫХ</p>{unread>0&&<form action={markAllNotificationsRead}><button className="profile-action" type="submit">Отметить всё прочитанным</button></form>}</div>
 {params.error&&<p className="admin-warning" role="alert">Не удалось обновить уведомления. Проверьте подключение базы.</p>}
 {error?<p className="demo-note">Уведомления появятся после применения миграции №008.</p>:!notificationRows.length?<p className="demo-note">Пока уведомлений нет. Когда редакция примет или обновит обращение, сообщение появится здесь.</p>:
 <div className="notification-list">{notificationRows.map(item=><article className={item.read_at?"notification-item is-read":"notification-item is-unread"} key={item.id}><div className="notification-copy"><p className="eyebrow">{item.read_at?"ПРОЧИТАНО":"НОВОЕ"} · {new Date(item.created_at).toLocaleString("ru-RU")}</p><h2>{item.title}</h2><p>{item.message}</p>{item.submission_id&&<Link href="/profile">Открыть мои обращения ↗</Link>}{item.report_id&&<Link href="/safety">Центр безопасности ↗</Link>}</div>
 {!item.read_at&&<form action={markNotificationRead}><input type="hidden" name="notification_id" value={item.id}/><button className="profile-action" type="submit">Прочитано</button></form>}</article>)}</div>}</section></PageFrame>;
}