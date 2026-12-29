import type { Metadata } from "next";
import { PageFrame } from "../../components/site-shell";

export const metadata: Metadata = { title: "О проекте — Другим тоном", description: "Миссия и принципы международной платформы «Другим тоном»." };

export default function AboutPage() {
  return <PageFrame><section className="page-hero"><p className="eyebrow">НАША МИССИЯ</p><h1>Иногда важно<br /><em>услышать.</em></h1><p>«Другим тоном» — пространство человеческих историй, признаний, благодарности и добровольных попыток восстановить диалог.</p></section>
    <section className="inner-section principles"><article><span>01</span><div><h2>Уважение прежде просмотров</h2><p>Чужая боль не становится развлечением. Мы не строим контент на унижении, сенсационности или давлении.</p></div></article><article><span>02</span><div><h2>Только добровольное участие</h2><p>Никто не обязан отвечать, прощать, встречаться или публично раскрывать личные обстоятельства.</p></div></article><article><span>03</span><div><h2>Согласие и безопасность</h2><p>Публикация, использование изображения и голоса требуют отдельных осознанных согласий.</p></div></article><article><span>04</span><div><h2>Честность</h2><p>Демонстрационные материалы обозначаются как примеры. Реальные истории проходят редакционную проверку.</p></div></article></section>
  </PageFrame>;
}
