import type { Metadata } from "next";
import { PageFrame } from "../../components/site-shell";

export const metadata: Metadata = { title: "Медиа — Другим тоном", description: "Документальные истории, интервью и специальные проекты." };

export default function MediaPage() {
  return <PageFrame><section className="page-hero"><p className="eyebrow">NEW MEDIA</p><h1>Истории в<br /><em>живом голосе.</em></h1><p>Документальные фильмы, интервью и специальные проекты о людях, отношениях и моментах, которые меняют нас.</p></section>
    <section className="inner-section feature-panel"><p className="eyebrow">ПЕРВЫЙ ЭТАП</p><h2>Медиа-раздел готовится к запуску.</h2><p>Здесь будут появляться авторские форматы и документальные истории. Мы не используем вымышленные сюжеты, выдавая их за реальные события.</p></section>
  </PageFrame>;
}
