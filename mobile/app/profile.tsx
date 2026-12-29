import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity } from "react-native";
export default function Profile() {
 return <ScrollView style={s.page} contentContainerStyle={s.body}>
  <TouchableOpacity onPress={() => router.back()}><Text style={s.back}>← НАЗАД</Text></TouchableOpacity>
  <Text style={s.kicker}>NEW PROFILE</Text><Text style={s.title}>Твоё пространство.</Text>
  <Text style={s.copy}>В будущей версии здесь будут профиль, настройки приватности, отправленные обращения и их статусы.</Text>
  <Text style={s.note}>ВХОД И РЕГИСТРАЦИЯ БУДУТ ДОБАВЛЕНЫ ПОСЛЕ НАСТРОЙКИ ЗАЩИЩЁННОЙ АВТОРИЗАЦИИ.</Text>
 </ScrollView>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:"#101010"},body:{padding:24,paddingTop:34},back:{color:"#C8A66A",fontSize:10,letterSpacing:2,marginBottom:50},kicker:{color:"#C8A66A",fontSize:10,letterSpacing:2},title:{color:"#F4F0E8",fontSize:36,marginTop:16},copy:{color:"#AAA49A",fontSize:15,lineHeight:24,marginTop:18},note:{color:"#77716A",fontSize:10,lineHeight:18,letterSpacing:1.2,marginTop:40}});
