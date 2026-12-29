import type { Metadata } from "next";
import { PageFrame } from "../../components/site-shell";

export const metadata: Metadata = { title: "Истории — Другим тоном", description: "Истории признаний, благодарности, прощения и новых начал." };

const categories = [
  ["ПРОЩЕНИЕ", "Слова, которые я не успел сказать", "История о смелости признать свои ошибки и попросить о разговоре."],
  ["БЛАГОДАРНОСТЬ", "Спасибо, что был рядом", "История о человеке, чья поддержка осталась с нами на всю жизнь."],
  ["НОВОЕ НАЧАЛО", "Мы услышали друг друга", "История о возможности начать диалог без давления и обвинений."]
];

export default function StoriesPage() {
  return <PageFrame><section className="page-hero"><p className="eyebrow">NEW STORIES</p><h1>Истории,<br /><em>которые сближают.</em></h1><p>Каждая история — прежде всего человек. Мы относимся к личному опыту бережно и публикуем материалы только с согласия участников.</p></section>
    <section className="inner-section"><div className="story-grid">{categories.map(([category,title,description],i)=><article className="story-card" key={title}><span className="story-number">0{i+1}</span><p className="eyebrow">{category}</p><h3>{title}</h3><p>{description}</p><span className="story-line" /></article>)}</div><p className="demo-note">Представленные карточки — демонстрационные примеры, а не реальные истории. Публичная библиотека будет открыта после запуска редакционной проверки.</p></section>
  </PageFrame>;
}
