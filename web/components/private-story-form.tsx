"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "../lib/supabase/client";

const INTAKE_ENABLED = process.env.NEXT_PUBLIC_STORY_INTAKE_ENABLED === "true";

export function PrivateStoryForm() {
  const [category,setCategory]=useState("life_story");
  const [title,setTitle]=useState("");
  const [body,setBody]=useState("");
  const [processing,setProcessing]=useState(false);
  const [publication,setPublication]=useState(false);
  const [userReady,setUserReady]=useState(false);
  const [signedIn,setSignedIn]=useState(false);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");

  useEffect(()=>{
    let active=true;
    try {
      const supabase=createClient();
      supabase.auth.getUser().then(({data})=>{
        if(active){setSignedIn(!!data.user);setUserReady(true);}
      }).catch(()=>{if(active)setUserReady(true);});
    } catch { setUserReady(true); }
    return ()=>{active=false;};
  },[]);

  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(!INTAKE_ENABLED){setMessage("Приём обращений пока закрыт.");return;}
    if(!processing){setMessage("Нужно подтвердить согласие на обработку данных.");return;}
    setBusy(true);setMessage("");
    try{
      const supabase=createClient();
      const {data:{user}}=await supabase.auth.getUser();
      if(!user){setSignedIn(false);throw new Error("Сначала войди в свой аккаунт.");}
      const {data,error}=await supabase.rpc("submit_private_story",{
        p_category:category,
        p_title:title,
        p_body:body,
        p_data_processing_consent:processing,
        p_text_publication_consent:publication
      });
      if(error) throw error;
      setTitle("");setBody("");setProcessing(false);setPublication(false);
      setMessage("Обращение принято в закрытую очередь. Оно не опубликовано. Номер: "+String(data));
    }catch(error){
      setMessage(error instanceof Error?error.message:"Не удалось отправить обращение.");
    }finally{setBusy(false);}
  }

  if(!userReady)return <div className="feature-panel"><p>Проверяем статус аккаунта…</p></div>;
  return <section className="intake-panel">
    {!INTAKE_ENABLED && <div className="intake-closed"><strong>Приём пока закрыт.</strong><p>Мы завершаем юридическую проверку, настройку базы и процедуры модерации. Сейчас форма не отправляет и не сохраняет введённый текст.</p></div>}
    {!signedIn && <p className="intake-hint">Для отправки обращения потребуется личный аккаунт. <Link href="/login">Войти или зарегистрироваться ↗</Link></p>}
    <form className="auth-form" onSubmit={submit}>
      <label>Тип истории
        <select value={category} onChange={e=>setCategory(e.target.value)}>
          <option value="life_story">Моя история</option><option value="apology">Просьба о прощении</option><option value="gratitude">Благодарность</option><option value="reconciliation">Попытка восстановить диалог</option><option value="other">Другое</option>
        </select>
      </label>
      <label>Заголовок<input maxLength={180} value={title} onChange={e=>setTitle(e.target.value)} required /></label>
      <label>Текст истории<textarea rows={8} maxLength={20000} value={body} onChange={e=>setBody(e.target.value)} required /></label>
      <label className="consent-row"><input type="checkbox" checked={processing} onChange={e=>setProcessing(e.target.checked)} /><span>После открытия приёма я подтвержу передачу текста оператору для закрытого рассмотрения и ознакомлюсь с утверждённой <Link href="/privacy">Политикой конфиденциальности</Link>. Сейчас эта форма не принимает обращения.</span></label>
      <label className="consent-row"><input type="checkbox" checked={publication} onChange={e=>setPublication(e.target.checked)} />Я отдельно разрешаю редакции рассмотреть возможность публикации текста. Я понимаю, что это не гарантирует публикацию.</label>
      <button type="submit" disabled={!INTAKE_ENABLED||!signedIn||busy}>{busy?"ОТПРАВКА…":"ОТПРАВИТЬ В ЗАКРЫТУЮ РЕДАКЦИЮ"}</button>
    </form>
    {message&&<p className="auth-message" role="status">{message}</p>}
    <p className="demo-note">Не указывай чужие адреса, телефоны, документы, медицинские или интимные сведения. Не отправляй истории о несовершеннолетних через этот раздел. Не прикрепляй файлы: вложения пока не поддерживаются.</p>
  </section>;
}
