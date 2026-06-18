import api from "@/src/services/api";
import { FontAwesome5, Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function StoreDetailScreen() {
  const router = useRouter();
  const { slug } = useLocalSearchParams();

  const [toko, setToko] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // STATE BARU UNTUK FITUR FOLLOW (Biar Real-time)
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);

  // 1. Fungsi Mengambil Data Toko
  const fetchStoreDetail = async () => {
    try {
      const slugToko = Array.isArray(slug) ? slug[0] : slug;
      if (!slugToko) return; 
      
      const res = await api.get(`/stores/${slugToko}`);
      
      if (res.data && res.data.toko) {
        const dataToko = res.data.toko;
        setToko(dataToko);
        setProducts(res.data.products || []);
        
        // Ambil jumlah follower dari backend (jika dikirim backend)
        setFollowerCount(dataToko.total_followers || dataToko.followers || 0);

        // Ambil status follow dari backend, atau cek mandiri
        if (dataToko.is_following !== undefined) {
          setIsFollowing(dataToko.is_following);
        } else {
          checkFollowStatus(dataToko.id);
        }
      } else {
        setToko(res.data);
      }
    } catch (e: any) {
      if (e.message.includes("timeout")) {
        Alert.alert("Koneksi Lambat", "Server merespon terlalu lama. Silakan coba lagi nanti.");
      } else {
        Alert.alert("Gagal Memuat", "Tidak dapat mengambil data toko.");
        if (router.canGoBack()) router.back();
        else router.replace("/(tabs)/stores"); 
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Fungsi Backup: Cek status follow kalau backend tidak ngirim "is_following"
  const checkFollowStatus = async (tokoId: any) => {
    try {
      const token = await AsyncStorage.getItem("userToken");
      if (!token) return;
      const res = await api.get("/following-stores");
      if (res.data && res.data.status === "success") {
        const isFollowed = res.data.data.some((store: any) => Number(store.id) === Number(tokoId));
        setIsFollowing(isFollowed);
      }
    } catch (error) {}
  };

  useEffect(() => {
    fetchStoreDetail();
  }, [slug]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchStoreDetail();
  };

  // PERBAIKAN: Fungsi Follow Asli yang Menembak API Server
  const handleToggleFollow = async () => {
    if (!toko || !toko.id) return;
    
    setFollowLoading(true);
    try {
      const res = await api.post("/toko/follow", { toko_id: Number(toko.id) });
      
      if (res.data && res.data.status === "success") {
        const isNowFollowing = res.data.action === "followed";
        setIsFollowing(isNowFollowing);
        
        // Update angka follower langsung
        if (res.data.total_followers !== undefined) {
          setFollowerCount(res.data.total_followers);
        } else {
          setFollowerCount(prev => isNowFollowing ? prev + 1 : (prev > 0 ? prev - 1 : 0));
        }
      }
    } catch (error: any) {
      if (error.response?.status === 401) {
        Alert.alert("Akses Ditolak", "Silakan login terlebih dahulu.", [
          { text: "Batal", style: "cancel" },
          { text: "Login", onPress: () => router.push("/(auth)/login") }
        ]);
      } else {
        Alert.alert("Gagal", "Terjadi kesalahan sistem.");
      }
    } finally {
      setFollowLoading(false);
    }
  };

  const handleChat = () => {
    if (toko && toko.id) {
      router.push(`/chat-room?toko_id=${toko.id}&nama_toko=${toko.nama_toko || "Mitra Toko"}`);
    } else {
      Alert.alert("Tunggu", "Data toko sedang disiapkan.");
    }
  };

  const formatNumber = (num: number) => {
    if (!num) return "0";
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "JT";
    if (num >= 1000) return (num / 1000).toFixed(1) + "RB";
    return num.toString();
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#e11d48" />
        <Text style={{ marginTop: 10, color: "#666" }}>Membuka Etalase...</Text>
      </View>
    );
  }

  if (!toko) return <View style={styles.center}><Text>Toko tidak ditemukan.</Text></View>;

  const isOfficial = toko.tier_toko === 'official_store';
  const themeColor = isOfficial ? "#7e22ce" : "#2563eb"; // Diubah sedikit biar official ungu, selain itu biru pota
  const bannerUrl = toko.banner_toko ? toko.banner_toko : "https://picsum.photos/800/300";
  const logoUrl = toko.logo_toko ? toko.logo_toko : null;
  const initials = toko.nama_toko ? toko.nama_toko.substring(0, 2).toUpperCase() : "TK";
  const displayRating = toko.rating ? parseFloat(toko.rating).toFixed(1) : "0.0"; // Rating dinamis

  const renderHeader = () => (
    <View style={styles.headerWrapper}>
      <View style={styles.bannerContainer}>
        <Image source={{ uri: bannerUrl }} style={styles.bannerImage} />
        <View style={styles.bannerOverlay} />
        
        <TouchableOpacity style={styles.backButton} onPress={() => {
          if (router.canGoBack()) router.back();
          else router.replace("/(tabs)/stores");
        }}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.shareButton} onPress={() => alert("Bagikan toko")}>
          <Ionicons name="share-social" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={styles.profileContainer}>
        <View style={styles.logoWrapper}>
          {logoUrl ? (
            <Image source={{ uri: logoUrl }} style={styles.logoImage} />
          ) : (
            <View style={[styles.logoFallback, { backgroundColor: themeColor }]}>
              <Text style={styles.logoFallbackText}>{initials}</Text>
            </View>
          )}
          {isOfficial && (
            <View style={styles.officialBadge}>
              <Ionicons name="checkmark-circle" size={12} color="#fff" />
            </View>
          )}
        </View>

        <View style={styles.infoWrapper}>
          <Text style={styles.storeName} numberOfLines={1}>{toko.nama_toko}</Text>
          <View style={styles.locationRow}>
            <Ionicons name="location-sharp" size={12} color={themeColor} />
            <Text style={styles.locationText}>{toko.kota || "Nasional"}</Text>
            <Text style={styles.bullet}>•</Text>
            <Text style={styles.statusText}>Buka</Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity style={[styles.btnChat, { borderColor: themeColor }]} onPress={handleChat}>
            <Ionicons name="chatbubble-ellipses-outline" size={16} color={themeColor} />
            <Text style={[styles.btnChatText, { color: themeColor }]}>Chat</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.btnFollow, isFollowing ? styles.btnFollowing : { backgroundColor: themeColor }]} 
            onPress={handleToggleFollow}
            disabled={followLoading}
          >
            {followLoading ? (
               <ActivityIndicator size="small" color={isFollowing ? "#666" : "#fff"} />
            ) : (
              <>
                <Ionicons name={isFollowing ? "checkmark" : "add"} size={16} color={isFollowing ? "#666" : "#fff"} />
                <Text style={[styles.btnFollowText, isFollowing ? { color: "#666" } : { color: "#fff" }]}>
                  {isFollowing ? "Mengikuti" : "Ikuti"}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{formatNumber(toko.jumlah_produk || products.length)}</Text>
            <Text style={styles.statLabel}>Produk</Text>
          </View>
          <View style={styles.statDivider} />
          
          {/* PERBAIKAN: Angka Pengikut Menggunakan State Dinamis */}
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{formatNumber(followerCount)}</Text>
            <Text style={styles.statLabel}>Pengikut</Text>
          </View>
          <View style={styles.statDivider} />
          
          {/* PERBAIKAN: Angka Rating Menggunakan Data Asli */}
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{displayRating} <Ionicons name="star" size={10} color="#f59e0b" /></Text>
            <Text style={styles.statLabel}>Penilaian</Text>
          </View>
        </View>

        <View style={styles.tabsContainer}>
          <View style={[styles.tabItem, { borderBottomColor: themeColor }]}>
            <Text style={[styles.tabTextActive, { color: themeColor }]}>Produk</Text>
          </View>
          <View style={styles.tabItem}>
            <Text style={styles.tabTextInactive}>Kategori</Text>
          </View>
          <View style={styles.tabItem}>
            <Text style={styles.tabTextInactive}>Profil</Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderProduct = ({ item }: { item: any }) => {
    if (typeof item === 'number') {
      return (
        <View style={styles.productCard}>
          <View style={[styles.productImage, { justifyContent: 'center', alignItems: 'center' }]}>
            <FontAwesome5 name="box-open" size={24} color="#ccc" />
          </View>
          <View style={styles.productInfo}>
            <Text style={styles.productName}>Belum Ada Produk</Text>
          </View>
        </View>
      );
    }

    const imageUrl = item.gambar_utama ? item.gambar_utama : "https://picsum.photos/200/200";
    return (
      <TouchableOpacity style={styles.productCard} onPress={() => router.push(`/product-detail?id=${item.id}`)}>
        <Image source={{ uri: imageUrl }} style={styles.productImage} />
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={2}>{item.nama_barang || "Produk Toko"}</Text>
          <Text style={styles.productPrice}>Rp {parseFloat(item.harga || 0).toLocaleString("id-ID")}</Text>
          <View style={styles.deliveryBadge}>
            <FontAwesome5 name="truck" size={8} color="#059669" />
            <Text style={styles.deliveryText}>Bisa Dikirim</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <FlatList
        data={products.length > 0 ? products : [1,2,3,4,5,6]} 
        keyExtractor={(item, index) => (item.id ? item.id.toString() : index.toString())}
        numColumns={2}
        columnWrapperStyle={styles.rowWrapper}
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={themeColor} />}
        ListHeaderComponent={renderHeader}
        renderItem={renderProduct}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f4f6f8" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  headerWrapper: { marginBottom: 15 },
  bannerContainer: { height: 160, width: "100%", position: "relative" },
  bannerImage: { width: "100%", height: "100%", resizeMode: "cover" },
  bannerOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.3)" },
  backButton: { position: "absolute", top: 15, left: 15, width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center", alignItems: "center" },
  shareButton: { position: "absolute", top: 15, right: 15, width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "center", alignItems: "center" },
  profileContainer: { backgroundColor: "#fff", paddingTop: 0, paddingBottom: 0, borderBottomWidth: 1, borderBottomColor: "#eee" },
  logoWrapper: { position: "absolute", top: -40, left: 15, zIndex: 10 },
  logoImage: { width: 80, height: 80, borderRadius: 40, borderWidth: 3, borderColor: "#fff", backgroundColor: "#fff" },
  logoFallback: { width: 80, height: 80, borderRadius: 40, borderWidth: 3, borderColor: "#fff", justifyContent: "center", alignItems: "center" },
  logoFallbackText: { color: "#fff", fontSize: 24, fontWeight: "900" },
  officialBadge: { position: "absolute", bottom: 0, right: 0, width: 22, height: 22, borderRadius: 11, backgroundColor: "#7e22ce", justifyContent: "center", alignItems: "center", borderWidth: 2, borderColor: "#fff" },
  infoWrapper: { marginLeft: 105, marginTop: 10, minHeight: 45 },
  storeName: { fontSize: 18, fontWeight: "bold", color: "#111827" },
  locationRow: { flexDirection: "row", alignItems: "center", marginTop: 2 },
  locationText: { fontSize: 11, color: "#6b7280", marginLeft: 4, fontWeight: "600" },
  bullet: { fontSize: 12, color: "#d1d5db", marginHorizontal: 6 },
  statusText: { fontSize: 11, color: "#059669", fontWeight: "bold" },
  actionRow: { flexDirection: "row", paddingHorizontal: 15, marginTop: 20, gap: 10 },
  btnChat: { flex: 1, flexDirection: "row", justifyContent: "center", alignItems: "center", paddingVertical: 8, borderRadius: 6, borderWidth: 1, backgroundColor: "#fff" },
  btnChatText: { fontSize: 13, fontWeight: "bold", marginLeft: 6 },
  btnFollow: { flex: 1, flexDirection: "row", justifyContent: "center", alignItems: "center", paddingVertical: 8, borderRadius: 6 },
  btnFollowing: { backgroundColor: "#f3f4f6", borderWidth: 1, borderColor: "#e5e7eb" },
  btnFollowText: { fontSize: 13, fontWeight: "bold", marginLeft: 6 },
  statsRow: { flexDirection: "row", marginTop: 20, paddingVertical: 15, borderTopWidth: 1, borderTopColor: "#f3f4f6" },
  statItem: { flex: 1, alignItems: "center" },
  statValue: { fontSize: 14, fontWeight: "900", color: "#1f2937" },
  statLabel: { fontSize: 11, color: "#6b7280", marginTop: 2 },
  statDivider: { width: 1, height: "70%", backgroundColor: "#e5e7eb", alignSelf: "center" },
  tabsContainer: { flexDirection: "row", borderTopWidth: 4, borderTopColor: "#f4f6f8" },
  tabItem: { flex: 1, paddingVertical: 12, alignItems: "center", borderBottomWidth: 2, borderBottomColor: "transparent" },
  tabTextActive: { fontSize: 13, fontWeight: "bold" },
  tabTextInactive: { fontSize: 13, fontWeight: "600", color: "#6b7280" },
  rowWrapper: { paddingHorizontal: 12, justifyContent: "space-between" },
  productCard: { width: (width - 36) / 2, backgroundColor: "#fff", marginBottom: 12, borderRadius: 8, overflow: "hidden", borderWidth: 1, borderColor: "#f3f4f6" },
  productImage: { width: "100%", aspectRatio: 1, backgroundColor: "#f9f9f9" },
  productInfo: { padding: 10 },
  productName: { fontSize: 12, color: "#374151", lineHeight: 16, minHeight: 32 },
  productPrice: { fontSize: 15, fontWeight: "bold", color: "#111827", marginTop: 6 },
  deliveryBadge: { flexDirection: "row", alignItems: "center", backgroundColor: "#ecfdf5", alignSelf: "flex-start", paddingHorizontal: 6, paddingVertical: 3, borderRadius: 4, marginTop: 6 },
  deliveryText: { fontSize: 9, color: "#059669", fontWeight: "bold", marginLeft: 4 },
});