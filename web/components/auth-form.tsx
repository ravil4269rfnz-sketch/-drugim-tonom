"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "../lib/supabase/client";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  const signup = mode === "signup";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      if (signup) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback` }
        });
        if (error) throw error;
        setMessage("Проверь почту: если подтверждение регистрации включено, мы отправили письмо со ссылкой.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        window.location.assign("/profile");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Не удалось выполнить действие. Попробуй ещё раз.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="auth-wrap"><div className="auth-panel">
    <p className="eyebrow">NEW COMMUNITY</p>
    <h1>{signup ? "Создать аккаунт." : "С возвращением."}</h1>
    <p>{signup ? "Регистрация позволит сохранять свои обращения и управлять согласиями. Публикация не происходит автоматически." : "Войди, чтобы перейти к своему личному пространству."}</p>
    <form className="auth-form" onSubmit={submit}>
      <label>Электронная почта<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} /></label>
      <label>Пароль<input type="password" autoComplete={signup ? "new-password" : "current-password"} minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} /></label>
      <button type="submit" disabled={busy}>{busy ? "ПОДОЖДИ…" : signup ? "СОЗДАТЬ АККАУНТ" : "ВОЙТИ"}</button>
    </form>
    {message && <p className="auth-message" role="status">{message}</p>}
    <div className="auth-switch">{signup ? <>Уже есть аккаунт? <Link href="/login">Войти</Link></> : <>Впервые здесь? <Link href="/signup">Создать аккаунт</Link></>}</div>
    <p className="demo-note">Не используй чужую почту. Никому не сообщай пароль. Настройка реальной авторизации требует подключения проекта Supabase.</p>
  </div></section>;
}
