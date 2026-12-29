import { useEffect, useState } from "react";
import { router } from "expo-router";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { supabase } from "../lib/supabase";

export default function Profile() {
 const [email,setEmail] = useState<string | null>(null);
 const [loading,setLoading] = useState(true);
 useEffect(() => {
  let active = true;
  if (!supabase) { setLoading(false); return; }
  supabase.auth.getUser().then(({data}) => {
   if (active) { setEmail(data.user?.email ?? null); setLoading(false); }
  }).catch(() => { if (active) setLoading(false); });
  const { data: listener } = supabase.auth.onAuthStateChange((_event,session) => {
   if (active) setEmail(session?.user.email ?? null);
  });
  return () => { active = false; listener.subscription.unsubscribe(); };
 }, []);
 async function logout() { if (!supabase) return; await supabase.auth.signOut(); setEmail(null); }
 return <ScrollView style={s.page} contentContainerStyle={s.body}>
  <TouchableOpacity onPress={() => router.back()}><Text style={s.back}>← НАЗАД</Text></TouchableOpacity>
  <Text style={s.kicker}>NEW PROFILE</Text><Text style={s.title}>Твоё пространство.</Text>
  {loading ? <ActivityIndicator color="#C8A66A" style={{marginTop:24}} /> : email ? <>
   <Text style={s.copy}>Ты вошёл как {email}.</Text>
   <Text style={s.copy}>Здесь будут храниться твои обращения и настройки согласий. Отправка историй пока закрыта до завершения настройки модерации.</Text>
   <TouchableOpacity style={s.action} onPress={logout}><Text style={s.actionText}>ВЫЙТИ ИЗ АККАУНТА</Text></TouchableOpacity>
  </> : <>
   <Text style={s.copy}>Войди или создай аккаунт, чтобы получить личное пространство.</Text>
   <TouchableOpacity style={s.action} onPress={() => router.push("/login")}><Text style={s.actionText}>ВОЙТИ / РЕГИСТРАЦИЯ ↗</Text></TouchableOpacity>
  </>}
  <Text style={s.note}>ТВОИ ОБРАЩЕНИЯ НЕ ПУБЛИКУЮТСЯ АВТОМАТИЧЕСКИ.</Text>
 </ScrollView>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:"#101010"},body:{padding:24,paddingTop:34},back:{color:"#C8A66A",fontSize:10,letterSpacing:2,marginBottom:50},kicker:{color:"#C8A66A",fontSize:10,letterSpacing:2},title:{color:"#F4F0E8",fontSize:36,marginTop:16},copy:{color:"#AAA49A",fontSize:15,lineHeight:24,marginTop:18},note:{color:"#77716A",fontSize:10,lineHeight:18,letterSpacing:1.2,marginTop:40},action:{borderWidth:1,borderColor:"#C8A66A",padding:16,marginTop:25},actionText:{color:"#F4F0E8",fontSize:10,letterSpacing:1.2}});
