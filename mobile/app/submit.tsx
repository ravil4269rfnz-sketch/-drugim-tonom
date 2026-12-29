import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function Submit() {
 return <ScrollView style={s.page} contentContainerStyle={s.body}>
  <TouchableOpacity onPress={() => router.back()}><Text style={s.back}>← НАЗАД</Text></TouchableOpacity>
  <Text style={s.kicker}>NEW VOICE</Text><Text style={s.title}>Твоя история.</Text>
  <Text style={s.copy}>Мы хотим принять твою историю бережно и безопасно. Для этого сначала завершаем настройку защищённой базы, согласий и редакционной модерации.</Text>
  <View style={s.notice}><Text style={s.noticeTitle}>ПРИЁМ ОБРАЩЕНИЙ ПОКА ЗАКРЫТ</Text><Text style={s.noticeText}>Сейчас приложение не собирает и не сохраняет текст историй. Когда приём откроется, ты сможешь отдельно решить, разрешать ли редакции рассматривать текст для публикации. Публикация никогда не будет автоматической.</Text></View>
  <TouchableOpacity style={s.button} onPress={() => router.push("/profile")}><Text style={s.buttonText}>МОЙ ПРОФИЛЬ ↗</Text></TouchableOpacity>
  <Text style={s.note}>Не отправляй личные документы, адреса, телефоны или сведения о других людях в открытые каналы связи.</Text>
 </ScrollView>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:"#101010"},body:{padding:24,paddingTop:34,paddingBottom:60},back:{color:"#C8A66A",fontSize:10,letterSpacing:2,marginBottom:45},kicker:{color:"#C8A66A",fontSize:10,letterSpacing:2},title:{color:"#F4F0E8",fontSize:38,marginTop:14},copy:{color:"#AAA49A",fontSize:14,lineHeight:22,marginTop:14,marginBottom:28},notice:{borderWidth:1,borderColor:"#705d3d",backgroundColor:"#211d16",padding:20,marginTop:10},noticeTitle:{color:"#C8A66A",fontSize:10,letterSpacing:1.5,marginBottom:12},noticeText:{color:"#AAA49A",fontSize:13,lineHeight:21},button:{borderWidth:1,borderColor:"#C8A66A",padding:18,alignItems:"center",marginTop:26},buttonText:{color:"#F4F0E8",fontSize:10,letterSpacing:2},note:{color:"#77716A",fontSize:11,lineHeight:18,marginTop:26}});
