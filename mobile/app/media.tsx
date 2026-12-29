import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
export default function Media() {
 return <ScrollView style={s.page} contentContainerStyle={s.body}>
  <TouchableOpacity onPress={() => router.back()}><Text style={s.back}>← НАЗАД</Text></TouchableOpacity>
  <Text style={s.kicker}>NEW MEDIA</Text><Text style={s.title}>Истории в движении.</Text>
  <Text style={s.copy}>Документальные фильмы, интервью и разговоры без сценарной фальши.</Text>
  <View style={s.panel}><Text style={s.label}>ПЕРВЫЙ СЕЗОН</Text><Text style={s.card}>Скоро здесь появятся первые выпуски NEW MEDIA.</Text></View>
 </ScrollView>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:"#101010"},body:{padding:24,paddingTop:34},back:{color:"#C8A66A",fontSize:10,letterSpacing:2,marginBottom:50},kicker:{color:"#C8A66A",fontSize:10,letterSpacing:2},title:{color:"#F4F0E8",fontSize:38,lineHeight:44,marginTop:16},copy:{color:"#AAA49A",fontSize:15,lineHeight:24,marginTop:18},panel:{backgroundColor:"#191816",borderWidth:1,borderColor:"#302B23",padding:22,marginTop:40},label:{color:"#C8A66A",fontSize:9,letterSpacing:2},card:{color:"#F4F0E8",fontSize:21,lineHeight:29,marginTop:15}});