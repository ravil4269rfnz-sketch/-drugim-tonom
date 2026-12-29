import type { Metadata } from "next";
import { PageFrame } from "../../components/site-shell";

export const metadata: Metadata = { title: "NEW VOICE — Поделиться историей", description: "Информация о безопасной отправке личных историй." };

export default function VoicePage() {
  return <PageFrame><section className="page-hero"><p className="eyebrow">NEW VOICE</p><h1>Твои слова<br /><em>имеют значение.</em></h1><p>Можно рассказать историю, написать письмо или поделиться голосовым обращением. Решение о публикации всегда остаётся за тобой.</p></section>
    <section className="inner-section feature-panel"><p className="eyebrow">ПРИЁМ ОБРАЩЕНИЙ</p><h2>Защищённая форма ещё готовится.</h2><p>Мы пока не принимаем личные данные и файлы через этот сайт. Сначала будут настроены защищённое хранение, ограничение доступа, модерация и отдельные согласия на обработку данных и публикацию.</p><p className="demo-note">Не отправляй сейчас через публичные комментарии или сторонние ссылки личные документы, адреса, телефоны и сведения о других людях.</p><p><a className="primary" href="/voice/submit">ОТКРЫТЬ ФОРМУ ОБРАЩЕНИЯ ↗</a></p></section>
  </PageFrame>;
}
