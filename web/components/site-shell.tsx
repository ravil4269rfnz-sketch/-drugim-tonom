import Link from "next/link";

export function SiteHeader() {
  return <header className="topbar">
    <Link className="wordmark" href="/">ДРУГИМ <span>ТОНОМ</span></Link>
    <nav>
      <Link href="/stories">Истории</Link>
      <Link href="/media">Медиа</Link>
      <Link href="/about">О проекте</Link>
      <Link href="/login">Войти</Link><Link className="nav-cta" href="/voice">Поделиться историей ↗</Link>
    </nav>
  </header>;
}

export function SiteFooter() {
  return <footer className="site-footer">
    <Link className="wordmark" href="/">ДРУГИМ <span>ТОНОМ</span></Link>
    <p>A NEW BEGINNING. A NEW VOICE.</p>
    <div><Link href="/privacy">Конфиденциальность</Link><Link href="/terms">Правила платформы</Link><Link href="/consent">Согласие</Link><Link href="/safety">Безопасность</Link></div>
    <p>© {new Date().getFullYear()} ДРУГИМ ТОНОМ</p>
  </footer>;
}

export function PageFrame({ children }: { children: React.ReactNode }) {
  return <><SiteHeader /><main className="inner-page">{children}</main><SiteFooter /></>;
}
