import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const stories = [
  { tag: "ПРОЩЕНИЕ", title: "Слова, которые я не успел сказать", detail: "История о втором шансе", mark: "01" },
  { tag: "БЛАГОДАРНОСТЬ", title: "Спасибо, что однажды поверил в меня", detail: "История, которая изменила жизнь", mark: "02" }
];

function Action({ title, onPress }: { title: string; onPress: () => void }) {
  return <TouchableOpacity style={styles.action} onPress={onPress} activeOpacity={0.8}>
    <Text style={styles.actionText}>{title}</Text><Text style={styles.arrow}>↗</Text>
  </TouchableOpacity>;
}

export default function HomeScreen() {
  return <ScrollView style={styles.page} contentContainerStyle={styles.content}>
    <View style={styles.top}><Text style={styles.brand}>ДРУГИМ <Text style={styles.gold}>ТОНОМ</Text></Text><Text style={styles.edition}>A NEW BEGINNING · 001</Text></View>
    <View style={styles.hero}>
      <Text style={styles.kicker}>ИНОГДА ОДИН РАЗГОВОР МЕНЯЕТ ВСЁ</Text>
      <Text style={styles.heading}>Скажи то,<Text style={styles.gold}> что важно.</Text></Text>
      <Text style={styles.lead}>У каждого человека есть слова, которые он не успел сказать. Здесь можно начать разговор другим тоном.</Text>
      <Action title="РАССКАЗАТЬ СВОЮ ИСТОРИЮ" onPress={() => router.push("/submit")} />
    </View>
    <View style={styles.sectionHead}><Text style={styles.sectionTitle}>ИСТОРИИ ЛЮДЕЙ</Text><Text style={styles.sectionNote}>ГОЛОСА, КОТОРЫЕ СТОИТ УСЛЫШАТЬ</Text></View>
    {stories.map((item) => <View key={item.mark} style={styles.story}>
      <Text style={styles.storyMark}>{item.mark}</Text><Text style={styles.tag}>{item.tag}</Text><Text style={styles.storyTitle}>{item.title}</Text><Text style={styles.detail}>{item.detail}</Text>
    </View>)}
    <View style={styles.grid}>
      <Action title="ИСТОРИИ" onPress={() => router.push("/stories")} />
      <Action title="МЕДИА" onPress={() => router.push("/media")} />
      <Action title="МОЙ ПРОФИЛЬ" onPress={() => router.push("/profile")} />
    </View>
    <Text style={styles.footer}>ДРУГИМ ТОНОМ · A NEW VOICE</Text>
  </ScrollView>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#101010" },
  content: { padding: 24, paddingTop: 30, paddingBottom: 54 },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 58 },
  brand: { color: "#F4F0E8", fontSize: 17, letterSpacing: 2, fontWeight: "800" },
  gold: { color: "#C8A66A" },
  edition: { color: "#77716A", fontSize: 8, letterSpacing: 1.5 },
  hero: { minHeight: 370, justifyContent: "center", paddingBottom: 34 },
  kicker: { color: "#C8A66A", fontSize: 9, letterSpacing: 2, marginBottom: 20 },
  heading: { color: "#F4F0E8", fontSize: 43, lineHeight: 49, fontWeight: "300", letterSpacing: -1.5, maxWidth: 330 },
  lead: { color: "#AAA49A", fontSize: 15, lineHeight: 24, marginTop: 20, marginBottom: 28, maxWidth: 330 },
  action: { borderWidth: 1, borderColor: "#64543B", paddingVertical: 17, paddingHorizontal: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  actionText: { color: "#F4F0E8", fontSize: 10, letterSpacing: 1.2, fontWeight: "600" },
  arrow: { color: "#C8A66A", fontSize: 18 },
  sectionHead: { borderTopWidth: 1, borderTopColor: "#33302B", paddingTop: 22, marginTop: 12, marginBottom: 16 },
  sectionTitle: { color: "#F4F0E8", fontSize: 13, letterSpacing: 2, fontWeight: "700" },
  sectionNote: { color: "#77716A", fontSize: 8, letterSpacing: 1.4, marginTop: 7 },
  story: { backgroundColor: "#191816", padding: 20, marginBottom: 10, borderWidth: 1, borderColor: "#292621" },
  storyMark: { color: "#5B5143", fontSize: 28, fontWeight: "200", marginBottom: 18 },
  tag: { color: "#C8A66A", fontSize: 9, letterSpacing: 1.8, marginBottom: 9 },
  storyTitle: { color: "#F4F0E8", fontSize: 20, lineHeight: 27 },
  detail: { color: "#827D74", fontSize: 12, marginTop: 8 },
  grid: { marginTop: 18 },
  footer: { color: "#5F5A52", textAlign: "center", fontSize: 9, letterSpacing: 2, marginTop: 32 }
});