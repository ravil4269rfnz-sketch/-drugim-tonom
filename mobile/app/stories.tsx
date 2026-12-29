import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
export default function Stories() {
  return <ScrollView style={s.page} contentContainerStyle={s.body}>
    <TouchableOpacity onPress={() => router.back()}><Text style={s.back}>← НАЗАД</Text></TouchableOpacity>
    <Text style={s.kicker}>NEW STORIES</Text><Text style={s.title}>Истории,<Text style={s.gold}> которые сближают.</Text></Text>
    <Text style={s.copy}>Здесь будут публиковаться истории людей — только с их осознанного согласия и после редакционной проверки.</Text>
    <View style={s.panel}><Text style={s.label}>СКОРО</Text><Text style={s.cardTitle}>Настоящие истории. Настоящие голоса.</Text><Text style={s.copy}>Мы готовим пространство, где личный опыт можно рассказать бережно и безопасно.</Text></View>
  </ScrollView>;
}
const s = StyleSheet.create({page:{flex:1,backgroundColor:"#101010"},body:{padding:24,paddingTop:34},back:{color:"#C8A66A",fontSize:10,letterSpacing:2,marginBottom:50},kicker:{color:"#C8A66A",fontSize:10,letterSpacing:2},title:{color:"#F4F0E8",fontSize:36,lineHeight:43,marginTop:16},gold:{color:"#C8A66A"},copy:{color:"#AAA49A",fontSize:15,lineHeight:24,marginTop:18},panel:{backgroundColor:"#191816",borderWidth:1,borderColor:"#302B23",padding:22,marginTop:40},label:{color:"#C8A66A",fontSize:9,letterSpacing:2},cardTitle:{color:"#F4F0E8",fontSize:22,marginTop:14}});