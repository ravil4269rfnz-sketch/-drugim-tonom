import type { Metadata } from "next";
import { PageFrame } from "../../../components/site-shell";
import { PrivateStoryForm } from "../../../components/private-story-form";

export const metadata: Metadata = { title: "Отправить историю — Другим тоном", description: "Закрытая форма обращения в редакцию." };

export default function SubmitStoryPage(){
  return <PageFrame><section className="page-hero"><p className="eyebrow">NEW VOICE · ЗАКРЫТОЕ ОБРАЩЕНИЕ</p><h1>Расскажи<br /><em>свою историю.</em></h1><p>Обращение попадёт в закрытую редакционную очередь. Оно не станет публичным автоматически.</p></section><section className="inner-section"><PrivateStoryForm /></section></PageFrame>;
}
