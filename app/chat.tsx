import api from "@/src/services/api";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ChatScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("seller");
  const [chats, setChats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchChatList = async () => {
    try {
      // PERBAIKAN: Ubah /chat menjadi /m-chat
      const res = await api.get("/m-chat/contacts"); 
      
      if (Array.isArray(res.data)) {
        setChats(res.data);
      }
    } catch (e: any) {
      console.log("BOCORAN ERROR INBOX:", e.response?.data?.message || e.message);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchChatList();
    }, [])
  );

  const renderSellerChat = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.chatCard}
      onPress={() => router.push(`/chat-room?toko_id=${item.store_id}&nama_toko=${item.nama_toko}`)}
    >
      {/* PENYEMPURNAAN AVATAR: Menampilkan foto asli jika ada */}
      <View style={[styles.avatar, { backgroundColor: "#2563eb", overflow: "hidden" }]}>
        {item.logo_toko ? (
          <Image source={{ uri: item.logo_toko }} style={{ width: "100%", height: "100%" }} />
        ) : (
          <Text style={styles.avatarText}>
            {item.nama_toko ? item.nama_toko.substring(0, 2).toUpperCase() : "TK"}
          </Text>
        )}
      </View>
      
      <View style={styles.chatInfo}>
        <View style={styles.chatHeader}>
          <Text style={styles.storeName}>{item.nama_toko}</Text>
          <Text style={[styles.timeText, item.unread_count > 0 && styles.timeTextUnread]}>
            {item.last_time || "Baru saja"}
          </Text>
        </View>
        <View style={styles.messageRow}>
          <Text style={styles.lastMessage} numberOfLines={1}>
            {item.last_message || "Mulai obrolan..."}
          </Text>
          {item.unread_count > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadText}>{item.unread_count}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pesan</Text>
        <TouchableOpacity style={styles.iconButton}>
          <Ionicons name="search" size={22} color="#333" />
        </TouchableOpacity>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity style={[styles.tabButton, activeTab === "seller" && styles.tabActive]} onPress={() => setActiveTab("seller")}>
          <Ionicons name="storefront" size={18} color={activeTab === "seller" ? "#2563eb" : "#9ca3af"} />
          <Text style={[styles.tabText, activeTab === "seller" && styles.tabTextActive]}>Mitra Toko</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.tabButton, activeTab === "ai" && styles.tabActive]} onPress={() => setActiveTab("ai")}>
          <MaterialCommunityIcons name="robot-outline" size={20} color={activeTab === "ai" ? "#2563eb" : "#9ca3af"} />
          <Text style={[styles.tabText, activeTab === "ai" && styles.tabTextActive]}>Asisten AI</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.contentContainer}>
        {activeTab === "seller" ? (
          loading ? (
            <ActivityIndicator size="large" color="#2563eb" style={{ marginTop: 30 }} />
          ) : (
            <FlatList
              data={chats}
              keyExtractor={(item, index) => item.store_id ? item.store_id.toString() : index.toString()}
              renderItem={renderSellerChat}
              contentContainerStyle={styles.listPadding}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={{ alignItems: "center", marginTop: 50 }}>
                  <Ionicons name="chatbubbles-outline" size={50} color="#d1d5db" />
                  <Text style={{ color: "#9ca3af", marginTop: 10 }}>Belum ada pesan dengan penjual.</Text>
                </View>
              }
            />
          )
        ) : (
          <View style={styles.aiContainer}>
            <View style={styles.aiGreetingCard}>
              <View style={styles.aiIconCircle}>
                <MaterialCommunityIcons name="robot-happy" size={40} color="#fff" />
              </View>
              <Text style={styles.aiTitle}>PondasiBot AI</Text>
              <Text style={styles.aiSubtitle}>
                Asisten cerdas Anda untuk menghitung estimasi material, memberikan rekomendasi bahan bangunan, dan panduan teknis proyek.
              </Text>
              
              <TouchableOpacity style={styles.btnStartAi} onPress={() => router.push("/ai-chat")}>
                <Ionicons name="chatbubbles" size={18} color="#fff" style={{ marginRight: 8 }} />
                <Text style={styles.btnStartAiText}>Mulai Konsultasi Baru</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.aiHistorySection}>
              <Text style={styles.sectionTitle}>Riwayat Konsultasi</Text>
              <Text style={{ color: "#9ca3af", fontSize: 13 }}>Riwayat AI akan muncul di sini.</Text>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 15, paddingVertical: 12, backgroundColor: "#fff", elevation: 2, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 3, zIndex: 10 },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 16, fontWeight: "bold", color: "#1f2937" },
  iconButton: { padding: 4 },
  tabContainer: { flexDirection: "row", backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#e5e7eb" },
  tabButton: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 14, borderBottomWidth: 2, borderBottomColor: "transparent" },
  tabActive: { borderBottomColor: "#2563eb" },
  tabText: { fontSize: 13, fontWeight: "600", color: "#9ca3af", marginLeft: 8 },
  tabTextActive: { color: "#2563eb" },
  contentContainer: { flex: 1, backgroundColor: "#f9fafb" },
  listPadding: { paddingVertical: 10 },
  chatCard: { flexDirection: "row", paddingHorizontal: 15, paddingVertical: 12, backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  avatar: { width: 50, height: 50, borderRadius: 25, justifyContent: "center", alignItems: "center" },
  avatarText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  chatInfo: { flex: 1, marginLeft: 12, justifyContent: "center" },
  chatHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  storeName: { fontSize: 14, fontWeight: "bold", color: "#1f2937" },
  timeText: { fontSize: 11, color: "#9ca3af" },
  timeTextUnread: { color: "#2563eb", fontWeight: "bold" },
  messageRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  lastMessage: { fontSize: 13, color: "#6b7280", flex: 1, paddingRight: 10 },
  unreadBadge: { backgroundColor: "#2563eb", minWidth: 18, height: 18, borderRadius: 9, justifyContent: "center", alignItems: "center", paddingHorizontal: 4 },
  unreadText: { color: "#fff", fontSize: 10, fontWeight: "bold" },
  aiContainer: { flex: 1, padding: 15 },
  aiGreetingCard: { backgroundColor: "#fff", borderRadius: 16, padding: 20, alignItems: "center", elevation: 2, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 5, marginBottom: 20, borderWidth: 1, borderColor: "#eff6ff" },
  aiIconCircle: { width: 70, height: 70, borderRadius: 35, backgroundColor: "#2563eb", justifyContent: "center", alignItems: "center", marginBottom: 12 },
  aiTitle: { fontSize: 18, fontWeight: "bold", color: "#1f2937", marginBottom: 8 },
  aiSubtitle: { fontSize: 13, color: "#6b7280", textAlign: "center", lineHeight: 20, marginBottom: 20 },
  btnStartAi: { flexDirection: "row", backgroundColor: "#2563eb", paddingHorizontal: 20, paddingVertical: 12, borderRadius: 25, alignItems: "center", width: "100%", justifyContent: "center" },
  btnStartAiText: { color: "#fff", fontSize: 14, fontWeight: "bold" },
  aiHistorySection: { flex: 1 },
  sectionTitle: { fontSize: 14, fontWeight: "bold", color: "#374151", marginBottom: 12 },
});