import { useState } from "react";
import { router } from "expo-router";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { supabase } from "../lib/supabase";

export default function Login() {
 const [email,setEmail]=useState("");
 const [password,setPassword]=useState("");
 const [signup,setSignup]=useState(false);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 async function submit() {
  if (!supabase) { setMessage("Авторизация ещё не подключена. Нужны настройки проекта Supabase."); return; }
  setBusy(true); setMessage("");
  try {
   if (signup) {
    const {error}=await supabase.auth.signUp({email:email.trim(),password});
    if(error) throw error;
    setMessage("Проверь почту для подтверждения регистрации. Если подтверждение отключено, можешь перейти в профиль.");
   } else {
    const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
    if(error) throw error;
    router.replace("/profile");
   }
  } catch(e) { setMessage(e instanceof Error ? e.message : "Не удалось выполнить действие."); }
  finally { setBusy(false); }
 }
 return <KeyboardAvoidingView style={s.page} behavior={Platform.OS==="ios"?"padding":undefined}><ScrollView contentContainerStyle={s.body}>
  <TouchableOpacity onPress={()=>router.back()}><Text style={s.back}>← НАЗАД</Text></TouchableOpacity>
  <Text style={s.kicker}>NEW COMMUNITY</Text><Text style={s.title}>{signup?"Создать аккаунт.":"С возвращением."}</Text>
  <Text style={s.copy}>{signup?"Создай личный аккаунт. Твои истории не будут опубликованы автоматически.":"Войди в своё личное пространство."}</Text>
  <TextInput style={s.input} placeholder="Электронная почта" placeholderTextColor="#77716A" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail}/>
  <TextInput style={s.input} placeholder="Пароль (минимум 8 символов)" placeholderTextColor="#77716A" secureTextEntry value={password} onChangeText={setPassword}/>
  <TouchableOpacity style={s.action} onPress={submit} disabled={busy}><Text style={s.actionText}>{busy?"ПОДОЖДИ…":signup?"СОЗДАТЬ АККАУНТ":"ВОЙТИ"}</Text></TouchableOpacity>
  {!!message && <Text style={s.message}>{message}</Text>}
  <TouchableOpacity onPress={()=>{setSignup(!signup);setMessage("");}}><Text style={s.switch}>{signup?"Уже есть аккаунт? Войти":"Нет аккаунта? Зарегистрироваться"}</Text></TouchableOpacity>
  <Text style={s.note}>Используй только свою почту. Не сообщай пароль другим людям.</Text>
 </ScrollView></KeyboardAvoidingView>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:"#101010"},body:{padding:24,paddingTop:34,flexGrow:1},back:{color:"#C8A66A",fontSize:10,letterSpacing:2,marginBottom:50},kicker:{color:"#C8A66A",fontSize:10,letterSpacing:2},title:{color:"#F4F0E8",fontSize:36,marginTop:16},copy:{color:"#AAA49A",fontSize:15,lineHeight:24,marginTop:18,marginBottom:22},input:{borderWidth:1,borderColor:"#484033",backgroundColor:"#191816",color:"#F4F0E8",padding:16,marginBottom:12},action:{borderWidth:1,borderColor:"#C8A66A",padding:17,marginTop:10},actionText:{color:"#F4F0E8",textAlign:"center",fontSize:11,letterSpacing:1.4},message:{color:"#C8A66A",fontSize:13,lineHeight:20,marginTop:18},switch:{color:"#C8A66A",fontSize:13,marginTop:24},note:{color:"#77716A",fontSize:10,lineHeight:18,marginTop:34}});
