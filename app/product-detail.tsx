import api from "@/src/services/api";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function ProductDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [cartCount, setCartCount] = useState(0);

  // STATE UNTUK FITUR FOLLOW
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  // 1. INISIALISASI HALAMAN & KERANJANG (DENGAN REAL-TIME POLLING)
  useEffect(() => {
    const productId = Array.isArray(id) ? id[0] : id;

    if (productId) {
      // Ambil data pertama kali
      fetchProductDetail(productId);

      // REAL-TIME RATING: Polling data secara background (silent) setiap 5 detik
      const pollingInterval = setInterval(() => {
        fetchProductDetail(productId, true); // true = mode silent, tanpa loading screen
      }, 5000);

      // Bersihkan interval ketika user keluar dari halaman ini
      return () => clearInterval(pollingInterval);
    } else {
      const timer = setTimeout(() => setLoading(false), 1000);
      return () => clearTimeout(timer);
    }
  }, [id]);

  useFocusEffect(
    React.useCallback(() => {
      loadCartCount();
    }, [])
  );

  // 2. FUNGSI LOAD ANGKA KERANJANG
  const loadCartCount = async () => {
    try {
      const cartData = await AsyncStorage.getItem("pota_cart");
      if (cartData) {
        const cart = JSON.parse(cartData);
        const totalQty = cart.reduce((sum: number, item: any) => sum + item.qty, 0);
        setCartCount(totalQty);
      }
    } catch (error) {}
  };

  // 3. FUNGSI FETCH DATA PRODUK (Dimodifikasi untuk mendukung Silent Fetch)
  const fetchProductDetail = async (productId: string, isSilent = false) => {
    if (!isSilent) setLoading(true);
    
    try {
      const res = await api.get(`/products/${productId}`);
      if (res.data && res.data.status === "success") {
        setProduct(res.data.data);
        setIsFollowing(res.data.data.toko?.is_following || false);
      }
    } catch (error: any) {
      if (!isSilent) console.log("Gagal memuat detail:", error);
    } finally {
      if (!isSilent) setLoading(false);
    }
  };

  // 4. FUNGSI TOGGLE FOLLOW TOKO
  const handleToggleFollow = async () => {
    if (!product?.toko?.id) return;
    
    setFollowLoading(true);
    try {
      const res = await api.post("/toko/follow", { toko_id: product.toko.id });
      
      if (res.data && res.data.status === "success") {
        setIsFollowing(res.data.action === "followed");
      }
    } catch (error: any) {
      if (error.response?.status === 401) {
        Alert.alert(
          "Akses Ditolak", 
          "Silakan login terlebih dahulu untuk mengikuti toko ini.",
          [
            { text: "Batal", style: "cancel" },
            { text: "Login", onPress: () => router.push("/(auth)/login") }
          ]
        );
      } else {
        Alert.alert("Gagal", "Terjadi kesalahan saat memproses permintaan.");
      }
    } finally {
      setFollowLoading(false);
    }
  };

  // 5. FUNGSI TAMBAH BARANG KE KERANJANG
  const handleAddToCart = async () => {
    if (!product) return;
    try {
      const cartData = await AsyncStorage.getItem("pota_cart");
      let cart = cartData ? JSON.parse(cartData) : [];
      const existingItem = cart.find((item: any) => item.id === product.id);
      
      if (existingItem) {
        existingItem.qty += 1;
      } else {
        cart.push({
          id: product.id,
          nama_barang: product.nama_barang,
          harga: product.harga,
          gambar: product.gambar,
          toko: product.toko?.nama || "Mitra PondasiKita",
          qty: 1
        });
      }

      await AsyncStorage.setItem("pota_cart", JSON.stringify(cart));
      
      const totalQty = cart.reduce((sum: number, item: any) => sum + item.qty, 0);
      setCartCount(totalQty);

      if (Platform.OS === 'web') {
        window.alert("Berhasil! Produk ditambahkan ke keranjang.");
      } else {
        Alert.alert("Berhasil", "Produk ditambahkan ke keranjang!");
      }

    } catch (error) {
      if (Platform.OS === 'web') window.alert("Gagal memasukkan ke keranjang.");
      else Alert.alert("Error", "Gagal memasukkan ke keranjang.");
    }
  };

  // 6. FUNGSI BELI LANGSUNG
  const handleBeliLangsung = () => {
    if (!product) return;

    try {
      router.push({
        pathname: "/checkout",
        params: {
          direct_purchase: "1",      
          product_id: product.id,    
          jumlah: "1",               
        }
      });
    } catch (error) {
      console.log("Gagal packing barang beli langsung:", error);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={{ marginTop: 10, color: "#666", fontWeight: "bold" }}>Memuat Detail Produk...</Text>
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.center}>
        <Text style={{ fontSize: 16, color: "#4b5563", fontWeight: "bold" }}>Produk tidak ditemukan.</Text>
        <TouchableOpacity style={styles.btnBackHome} onPress={() => router.replace("/(tabs)")}>
          <Text style={{ color: "#fff", fontWeight: "bold" }}>Kembali ke Beranda</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => {
          if (router.canGoBack()) router.back();
          else router.replace("/(tabs)");
        }}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconBtn}>
            <Ionicons name="share-social-outline" size={24} color="#333" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={() => router.push("/cart")}>
            <Ionicons name="cart-outline" size={24} color="#333" />
            {cartCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        <Image source={{ uri: product.gambar }} style={styles.productImage} />

        <View style={styles.infoContainer}>
          <Text style={styles.priceText}>Rp {parseFloat(product.harga).toLocaleString("id-ID")}</Text>
          <Text style={styles.titleText}>{product.nama_barang}</Text>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color="#f59e0b" />
            {/* RATING DAN ULASAN SEKARANG TERUPDATE REAL-TIME */}
            <Text style={styles.ratingText}>{product.rating} <Text style={styles.reviewText}>({product.ulasan} ulasan)</Text></Text>
            <View style={styles.dotSeparator} />
            <Text style={styles.soldText}>{product.terjual} Terjual</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* KARTU TOKO DENGAN FITUR FOLLOW */}
        <View style={styles.storeContainer}>
          <TouchableOpacity 
            style={styles.storeProfileArea} 
            onPress={() => router.push(`/store-detail?slug=${product.toko?.slug}`)}
          >
            <View style={styles.storeAvatar}>
              <Text style={styles.storeAvatarText}>{product.toko?.avatar || "TK"}</Text>
            </View>
            <View style={styles.storeInfo}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View style={[styles.storeBadge, { backgroundColor: product.toko?.badge === 'OFFICIAL' ? '#a855f7' : '#2563eb' }]}>
                  <Text style={styles.storeBadgeText}>{product.toko?.badge || "VERIFIED"}</Text>
                </View>
                <Text style={styles.storeName}>{product.toko?.nama}</Text>
              </View>
              <View style={styles.storeLocationRow}>
                <Ionicons name="location-outline" size={12} color="#666" />
                <Text style={styles.storeLocationText}>{product.toko?.lokasi || "Nasional"}</Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* ACTION BUTTONS (IKUTI & KUNJUNGI) */}
          <View style={styles.storeActionRow}>
            <TouchableOpacity 
              style={[styles.btnFollow, isFollowing && styles.btnFollowing]} 
              onPress={handleToggleFollow}
              disabled={followLoading}
            >
              {followLoading ? (
                <ActivityIndicator size="small" color={isFollowing ? "#64748b" : "#fff"} />
              ) : (
                <>
                  <Ionicons 
                    name={isFollowing ? "checkmark" : "add"} 
                    size={12} 
                    color={isFollowing ? "#64748b" : "#fff"} 
                    style={{ marginRight: 4 }} 
                  />
                  <Text style={[styles.btnFollowText, isFollowing && styles.btnFollowingText]}>
                    {isFollowing ? "Mengikuti" : "Ikuti"}
                  </Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.btnVisitStore} 
              onPress={() => router.push(`/store-detail?slug=${product.toko?.slug}`)}
            >
              <Text style={styles.btnVisitStoreText}>Kunjungi</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.descContainer}>
          <Text style={styles.sectionTitle}>Detail Produk</Text>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Kategori</Text>
            <Text style={styles.detailValueBlue}>{product.kategori}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Stok</Text>
            <Text style={styles.detailValue}>{product.stok}</Text>
          </View>
          <Text style={[styles.sectionTitle, { marginTop: 15 }]}>Deskripsi</Text>
          <Text style={styles.descText}>{product.deskripsi}</Text>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity 
          style={styles.actionIconBtn} 
          onPress={() => {
            if(product?.toko?.id) {
              router.push(`/chat-room?toko_id=${product.toko.id}&nama_toko=${product.toko.nama}`);
            } else {
              alert("Data toko belum tersedia");
            }
          }}
        >
          <Ionicons name="chatbubbles-outline" size={22} color="#2563eb" />
          <Text style={styles.actionIconText}>Chat</Text>
        </TouchableOpacity>
        <View style={styles.verticalDivider} />
        
        <TouchableOpacity style={styles.btnAddToCart} onPress={handleAddToCart}>
          <Text style={styles.btnAddToCartText}>Keranjang</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.btnBuyNow} onPress={handleBeliLangsung}>
          <Text style={styles.btnBuyNowText}>Beli Sekarang</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },
  btnBackHome: { marginTop: 15, backgroundColor: "#2563eb", paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  header: { position: "absolute", top: 0, left: 0, right: 0, zIndex: 10, flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 15, paddingVertical: 10, backgroundColor: "rgba(255, 255, 255, 0.9)", borderBottomWidth: 1, borderBottomColor: "#f0f0f0" },
  headerRight: { flexDirection: "row" },
  iconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#f5f5f5", justifyContent: "center", alignItems: "center", marginLeft: 10 },
  badge: { position: "absolute", top: -2, right: -2, backgroundColor: "#ef4444", borderRadius: 10, minWidth: 18, height: 18, justifyContent: "center", alignItems: "center", borderWidth: 1, borderColor: "#fff" },
  badgeText: { color: "#fff", fontSize: 10, fontWeight: "bold" },
  productImage: { width: width, height: width, resizeMode: "cover", marginTop: 60 },
  infoContainer: { padding: 15, backgroundColor: "#fff" },
  priceText: { fontSize: 24, fontWeight: "900", color: "#ea580c", marginBottom: 8 },
  titleText: { fontSize: 16, color: "#1f2937", lineHeight: 22 },
  ratingRow: { flexDirection: "row", alignItems: "center", marginTop: 10 },
  ratingText: { fontSize: 13, fontWeight: "bold", color: "#333", marginLeft: 4 },
  reviewText: { color: "#6b7280", fontWeight: "normal" },
  dotSeparator: { width: 4, height: 4, borderRadius: 2, backgroundColor: "#cbd5e1", marginHorizontal: 8 },
  soldText: { fontSize: 13, color: "#6b7280" },
  divider: { height: 8, backgroundColor: "#f3f4f6" },
  
  storeContainer: { flexDirection: "column", padding: 15, backgroundColor: "#fff" },
  storeProfileArea: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  storeAvatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: "#1e293b", justifyContent: "center", alignItems: "center" },
  storeAvatarText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  storeInfo: { flex: 1, marginLeft: 12 },
  storeBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginRight: 6 },
  storeBadgeText: { color: "#fff", fontSize: 9, fontWeight: "bold" },
  storeName: { fontSize: 14, fontWeight: "bold", color: "#1f2937" },
  storeLocationRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  storeLocationText: { fontSize: 12, color: "#6b7280", marginLeft: 4 },
  
  storeActionRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  btnFollow: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: "#2563eb", paddingVertical: 8, borderRadius: 6, borderWidth: 1, borderColor: "#2563eb" },
  btnFollowing: { backgroundColor: "#f8fafc", borderColor: "#cbd5e1" },
  btnFollowText: { color: "#fff", fontSize: 12, fontWeight: "bold" },
  btnFollowingText: { color: "#64748b" },
  
  btnVisitStore: { flex: 1, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#2563eb", paddingVertical: 8, borderRadius: 6 },
  btnVisitStoreText: { color: "#2563eb", fontSize: 12, fontWeight: "bold" },
  
  descContainer: { padding: 15, backgroundColor: "#fff" },
  sectionTitle: { fontSize: 15, fontWeight: "bold", color: "#1f2937", marginBottom: 10 },
  detailRow: { flexDirection: "row", marginBottom: 8 },
  detailLabel: { width: 100, fontSize: 13, color: "#6b7280" },
  detailValue: { flex: 1, fontSize: 13, color: "#374151" },
  detailValueBlue: { flex: 1, fontSize: 13, color: "#2563eb", fontWeight: "500" },
  descText: { fontSize: 13, color: "#4b5563", lineHeight: 22 },
  
  bottomBar: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "#fff", flexDirection: "row", alignItems: "center", paddingHorizontal: 10, paddingVertical: 10, borderTopWidth: 1, borderTopColor: "#e5e7eb" },
  actionIconBtn: { alignItems: "center", justifyContent: "center", paddingHorizontal: 12 },
  actionIconText: { fontSize: 10, color: "#666", marginTop: 2 },
  verticalDivider: { width: 1, height: 24, backgroundColor: "#e5e7eb", marginHorizontal: 5 },
  btnAddToCart: { flex: 1, borderWidth: 1, borderColor: "#2563eb", backgroundColor: "#eff6ff", paddingVertical: 12, borderRadius: 8, alignItems: "center", marginHorizontal: 5 },
  btnAddToCartText: { color: "#2563eb", fontSize: 13, fontWeight: "bold" },
  btnBuyNow: { flex: 1, backgroundColor: "#2563eb", paddingVertical: 12, borderRadius: 8, alignItems: "center", marginHorizontal: 5 },
  btnBuyNowText: { color: "#fff", fontSize: 13, fontWeight: "bold" },
});