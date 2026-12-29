import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
export default function ForgiveMe(){return <ScrollView style={s.page} contentContainerStyle={s.body}>
<TouchableOpacity onPress={()=>router.back()}><Text style={s.back}>← НАЗАД</Text></TouchableOpacity>
<Text style={s.kicker}>ДРУГИМ ТОНОМ · ОСОБАЯ РУБРИКА</Text>
<Text style={s.title}>Прости меня.</Text>
<Text style={s.copy}>Иногда самые важные слова — самые трудные. Эта рубрика для тех, кто хочет признать ошибку, попросить прощения и попробовать начать разговор заново.</Text>
<View style={s.panel}><Text style={s.label}>ИСТОРИИ ПРОЩЕНИЯ</Text><Text style={s.card}>Не требуем ответа. Не торопим примирение. Даём словам прозвучать.</Text><Text style={s.copy}>Публикация историй возможна только после отдельного согласия автора и редакционной проверки. Приём новых историй пока закрыт.</Text></View>
</ScrollView>}
const s=StyleSheet.create({page:{flex:1,backgroundColor:"#101010"},body:{padding:24,paddingTop:34},back:{color:"#C8A66A",fontSize:10,letterSpacing:2,marginBottom:50},kicker:{color:"#C8A66A",fontSize:10,letterSpacing:2},title:{color:"#F4F0E8",fontSize:42,lineHeight:49,marginTop:16},copy:{color:"#AAA49A",fontSize:15,lineHeight:24,marginTop:18},panel:{backgroundColor:"#191816",borderWidth:1,borderColor:"#302B23",padding:22,marginTop:40},label:{color:"#C8A66A",fontSize:9,letterSpacing:2},card:{color:"#F4F0E8",fontSize:22,lineHeight:29,marginTop:14}});
