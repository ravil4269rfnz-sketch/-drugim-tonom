const stories = [
  { number: "01", category: "ПРОЩЕНИЕ", title: "Слова, которые я не успел сказать", description: "Иногда самый важный разговор начинается с одного честного предложения." },
  { number: "02", category: "БЛАГОДАРНОСТЬ", title: "Спасибо, что однажды поверил в меня", description: "История о человеке, чья поддержка изменила всё." },
  { number: "03", category: "НОВОЕ НАЧАЛО", title: "Мы решили услышать друг друга", description: "Когда появляется возможность поговорить без обвинений." }
];

export default function Home() {
  return (
    <main>
      <header className="topbar">
        <a className="wordmark" href="/">ДРУГИМ <span>ТОНОМ</span></a>
        <nav><a href="/stories">Истории</a><a href="/media">Медиа</a><a href="/about">О проекте</a><a href="/login">Войти</a><a className="nav-cta" href="/voice">Рассказать историю ↗</a></nav>
      </header>

      <section className="hero">
        <div className="hero-inner">
          <p className="eyebrow">A NEW BEGINNING · A NEW VOICE</p>
          <h1>Скажи то,<br /><em>что важно.</em></h1>
          <p className="hero-copy">У каждого человека есть слова, которые он не успел сказать. Здесь можно начать разговор другим тоном.</p>
          <a className="primary" href="#share">РАССКАЗАТЬ СВОЮ ИСТОРИЮ <span>↗</span></a>
          <p className="hero-foot">НАСТОЯЩИЕ ИСТОРИИ. БЕРЕЖНОЕ ОТНОШЕНИЕ. ДОБРОВОЛЬНОЕ УЧАСТИЕ.</p>
        </div>
        <div className="hero-index">01 / 07<br /><span>NEW STORIES</span></div>
      </section>

      <section className="manifesto" id="about">
        <p className="eyebrow">НАША ИДЕЯ</p>
        <h2>Иногда нужно не<br />говорить <em>громче.</em><br />Нужно говорить иначе.</h2>
        <p className="manifesto-copy">«Другим тоном» — пространство человеческих историй, признаний, благодарности и попыток услышать друг друга. Без давления. Без постановочной боли. С уважением к каждому человеку.</p>
      </section>

      <section className="stories" id="stories">
        <div className="section-heading"><div><p className="eyebrow">NEW STORIES</p><h2>Истории людей</h2></div><span>ГОЛОСА, КОТОРЫЕ СТОИТ УСЛЫШАТЬ</span></div>
        <div className="story-grid">{stories.map((story) => <article className="story-card" key={story.number}>
          <span className="story-number">{story.number}</span><p className="eyebrow">{story.category}</p><h3>{story.title}</h3><p>{story.description}</p><span className="story-line" />
        </article>)}</div>
        <p className="demo-note">Это демонстрационные карточки. Реальные истории появятся только после проверки и получения согласия авторов.</p>
      </section>

      <section className="share" id="share">
        <p className="eyebrow">NEW VOICE</p>
        <h2>Есть слова,<br /><em>которые ждут.</em></h2>
        <p>Ты можешь поделиться своей историей. Отправка обращений будет открыта после запуска защищённой системы приёма и модерации.</p>
        <a className="primary" href="/voice">ПОДРОБНЕЕ О NEW VOICE <span>↗</span></a>
        <small>Защищённая отправка историй будет открыта после настройки хранения и модерации.</small>
      </section>

      <footer className="site-footer"><a className="wordmark" href="/">ДРУГИМ <span>ТОНОМ</span></a><p>A NEW BEGINNING. A NEW VOICE.</p><div><a href="/privacy">Конфиденциальность</a><a href="/terms">Правила платформы</a></div><p>© {new Date().getFullYear()} ДРУГИМ ТОНОМ</p></footer>
    </main>
  );
}
