import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Alert } from "react-native";
export default function Submit() {
 return <ScrollView style={s.page} contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
  <TouchableOpacity onPress={() => router.back()}><Text style={s.back}>← НАЗАД</Text></TouchableOpacity>
  <Text style={s.kicker}>NEW VOICE</Text><Text style={s.title}>Твоя история.</Text>
  <Text style={s.copy}>Расскажи то, что давно хотелось произнести. Сейчас это демонстрационная форма: данные никуда не отправляются.</Text>
  <Text style={s.label}>КАК ТЕБЯ НАЗЫВАТЬ? (НЕОБЯЗАТЕЛЬНО)</Text><TextInput placeholder="Имя или псевдоним" placeholderTextColor="#777" style={s.input}/>
  <Text style={s.label}>ТВОЁ СООБЩЕНИЕ</Text><TextInput multiline textAlignVertical="top" placeholder="Начни с того, что для тебя важно..." placeholderTextColor="#777" style={[s.input,s.area]}/>
  <View style={s.notice}><Text style={s.noticeText}>Перед публикацией понадобится отдельное согласие. Не указывай чужие личные данные без разрешения.</Text></View>
  <TouchableOpacity style={s.button} onPress={() => Alert.alert("Демонстрационная версия","Отправка пока не подключена. Текст не сохранён и не отправлен.")}><Text style={s.buttonText}>ПРОДОЛЖИТЬ</Text></TouchableOpacity>
 </ScrollView>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:"#101010"},body:{padding:24,paddingTop:34,paddingBottom:60},back:{color:"#C8A66A",fontSize:10,letterSpacing:2,marginBottom:45},kicker:{color:"#C8A66A",fontSize:10,letterSpacing:2},title:{color:"#F4F0E8",fontSize:38,marginTop:14},copy:{color:"#AAA49A",fontSize:14,lineHeight:22,marginTop:14,marginBottom:28},label:{color:"#C8A66A",fontSize:9,letterSpacing:1.5,marginTop:18,marginBottom:9},input:{borderWidth:1,borderColor:"#38332B",backgroundColor:"#191816",color:"#F4F0E8",padding:15,fontSize:14},area:{height:170},notice:{borderLeftWidth:2,borderLeftColor:"#C8A66A",paddingLeft:13,marginTop:22},noticeText:{color:"#918A7F",fontSize:12,lineHeight:19},button:{borderWidth:1,borderColor:"#C8A66A",padding:18,alignItems:"center",marginTop:26},buttonText:{color:"#F4F0E8",fontSize:10,letterSpacing:2}});
