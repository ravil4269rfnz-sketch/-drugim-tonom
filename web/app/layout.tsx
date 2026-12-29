import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Другим тоном — A new beginning",
  description: "Другим тоном — международная платформа человеческих историй, признаний, благодарности и добровольного диалога."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
