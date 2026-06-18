import api from "@/src/services/api";
import { FontAwesome5, Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function FollowingStoresScreen() {
  const router = useRouter();
  
  const [stores, setStores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<number | null>(null);

  // 1. FUNGSI MENGAMBIL DATA TOKO YANG DI-FOLLOW DARI LARAVEL
  const fetchFollowingStores = async () => {
    try {
      // Pastikan kamu punya rute GET /following-stores di api.php Laravel
      const res = await api.get("/following-stores"); 
      if (res.data && res.data.status === "success") {
        setStores(res.data.data);
      }
    } catch (error: any) {
      console.log("Error fetch following stores:", error.response?.data || error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchFollowingStores();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchFollowingStores();
  };

  // 2. FUNGSI UNFOLLOW (Sama dengan logika toggleFollowToko di web-mu)
  const handleUnfollow = async (tokoId: number, namaToko: string) => {
    Alert.alert(
      "Berhenti Mengikuti",
      `Apakah Anda yakin ingin berhenti mengikuti ${namaToko}?`,
      [
        { text: "Batal", style: "cancel" },
        { 
          text: "Berhenti", 
          style: "destructive",
          onPress: async () => {
            setProcessingId(tokoId);
            try {
              // Menembak API follow/unfollow yang sama seperti di web
              const res = await api.post("/toko/follow", { toko_id: tokoId });
              
              if (res.data && res.data.status === "success") {
                // Hapus toko dari daftar secara real-time di layar HP
                setStores(stores.filter(store => store.id !== tokoId));
              }
            } catch (error) {
              Alert.alert("Gagal", "Terjadi kesalahan saat memproses permintaan.");
            } finally {
              setProcessingId(null);
            }
          }
        }
      ]
    );
  };

  // 3. KOMPONEN KARTU TOKO
  const renderStoreCard = ({ item }: { item: any }) => {
    // Logika Badge sama seperti web
    const isOfficial = item.tier_toko === 'official_store';
    const isPro = item.tier_toko === 'power_merchant' || item.tier_toko === 'pro_merchant';
    const tierColor = isOfficial ? '#a855f7' : isPro ? '#10b981' : '#2563eb';
    const tierLabel = isOfficial ? 'OFFICIAL' : isPro ? 'PRO' : 'VERIFIED';
    
    // Inisial Toko
    const getInitials = (name: string) => {
      return name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase();
    };

    return (
      <TouchableOpacity 
        style={styles.storeCard} 
        activeOpacity={0.8}
        onPress={() => router.push(`/store-detail?slug=${item.slug}`)}
      >
        <View style={styles.cardContent}>
          {/* Foto Profil / Inisial */}
          <View style={styles.avatarContainer}>
            {item.logo_toko ? (
              <Image source={{ uri: item.logo_toko }} style={styles.avatarImage} />
            ) : (
              <View style={[styles.avatarFallback, { backgroundColor: item.color || tierColor }]}>
                <Text style={styles.avatarFallbackText}>{getInitials(item.nama_toko)}</Text>
              </View>
            )}
            
            {/* Badge Bintang/Official */}
            <View style={[styles.tierBadge, { backgroundColor: tierColor }]}>
              <FontAwesome5 name={isOfficial ? "check-circle" : "star"} size={8} color="#fff" />
            </View>
          </View>

          {/* Info Toko */}
          <View style={styles.storeInfo}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text style={styles.storeName} numberOfLines={1}>{item.nama_toko}</Text>
            </View>
            <Text style={styles.storeLocation} numberOfLines={1}>
              <Ionicons name="location-outline" size={12} color="#64748b" /> {item.kota || "Area Nasional"}
            </Text>
            <View style={styles.storeStats}>
              <Text style={styles.statText}><FontAwesome5 name="box" size={10} color="#94a3b8" /> {item.total_produk || 0} Produk</Text>
              <View style={styles.dotSeparator} />
              <Text style={styles.statText}><FontAwesome5 name="star" size={10} color="#f59e0b" solid /> {item.rating || "0.0"}</Text>
            </View>
          </View>
        </View>

        {/* Tombol Batal Ikuti */}
        <TouchableOpacity 
          style={styles.unfollowBtn}
          disabled={processingId === item.id}
          onPress={() => handleUnfollow(item.id, item.nama_toko)}
        >
          {processingId === item.id ? (
            <ActivityIndicator size="small" color="#64748b" />
          ) : (
            <Text style={styles.unfollowBtnText}>Batal Ikuti</Text>
          )}
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1e293b" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Toko Diikuti</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* LIST TOKO */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#2563eb" />
          <Text style={{ marginTop: 10, color: "#64748b", fontWeight: "bold" }}>Memuat daftar toko...</Text>
        </View>
      ) : (
        <FlatList
          data={stores}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#2563eb" />}
          renderItem={renderStoreCard}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconBox}>
                <Ionicons name="storefront-outline" size={50} color="#cbd5e1" />
              </View>
              <Text style={styles.emptyTitle}>Belum Mengikuti Toko</Text>
              <Text style={styles.emptyDesc}>
                Temukan dan ikuti toko material favorit Anda untuk mendapatkan pembaruan produk dan promo terbaru.
              </Text>
              <TouchableOpacity style={styles.exploreBtn} onPress={() => router.push("/(tabs)/stores")}>
                <Text style={styles.exploreBtnText}>Eksplorasi Toko</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f8fafc" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#fff", paddingHorizontal: 15, height: 60, borderBottomWidth: 1, borderColor: "#e2e8f0" },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 16, fontWeight: "900", color: "#1e293b" },
  
  listContainer: { padding: 15, paddingBottom: 30 },
  
  storeCard: { backgroundColor: "#fff", borderRadius: 12, padding: 15, marginBottom: 12, borderWidth: 1, borderColor: "#e2e8f0", elevation: 1, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 3 },
  cardContent: { flexDirection: "row", alignItems: "center" },
  
  avatarContainer: { position: "relative", marginRight: 15 },
  avatarImage: { width: 54, height: 54, borderRadius: 27, borderWidth: 1, borderColor: "#e2e8f0", backgroundColor: "#fff" },
  avatarFallback: { width: 54, height: 54, borderRadius: 27, justifyContent: "center", alignItems: "center" },
  avatarFallbackText: { color: "#fff", fontSize: 18, fontWeight: "900" },
  tierBadge: { position: "absolute", bottom: -2, right: -2, width: 18, height: 18, borderRadius: 9, justifyContent: "center", alignItems: "center", borderWidth: 2, borderColor: "#fff" },
  
  storeInfo: { flex: 1 },
  storeName: { fontSize: 15, fontWeight: "bold", color: "#1e293b", marginBottom: 2 },
  storeLocation: { fontSize: 12, color: "#64748b", marginBottom: 6 },
  
  storeStats: { flexDirection: "row", alignItems: "center" },
  statText: { fontSize: 11, color: "#64748b", fontWeight: "600" },
  dotSeparator: { width: 4, height: 4, borderRadius: 2, backgroundColor: "#cbd5e1", marginHorizontal: 6 },
  
  unfollowBtn: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderColor: "#f1f5f9", alignItems: "center", justifyContent: "center" },
  unfollowBtnText: { fontSize: 13, fontWeight: "bold", color: "#64748b" },
  
  emptyContainer: { alignItems: "center", justifyContent: "center", paddingTop: 60, paddingHorizontal: 20 },
  emptyIconBox: { width: 100, height: 100, borderRadius: 50, backgroundColor: "#f1f5f9", justifyContent: "center", alignItems: "center", marginBottom: 20 },
  emptyTitle: { fontSize: 18, fontWeight: "900", color: "#1e293b", marginBottom: 10 },
  emptyDesc: { fontSize: 13, color: "#64748b", textAlign: "center", lineHeight: 20, marginBottom: 25 },
  exploreBtn: { backgroundColor: "#2563eb", paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  exploreBtnText: { color: "#fff", fontSize: 14, fontWeight: "bold" },
});