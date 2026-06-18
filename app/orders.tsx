import api from "@/src/services/api";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter, useFocusEffect } from "expo-router";
import React, { useState, useCallback, useMemo } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

const TABS = ["Semua", "Dikemas", "Dikirim", "Selesai", "Return"];

export default function OrdersScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("Semua");
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // FUNGSI UTAMA: Ambil data pesanan asli dari Laravel
  const fetchUserOrders = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("userToken");
      
      if (!token) {
        router.replace("/(auth)/login");
        return;
      }

      // Ambil riwayat transaksi milik user yang sedang login
      const res = await api.get("/orders");
      
      // ---> TARUH PERSIS DI SINI BOS: <---
      console.log("=== DATA DARI LARAVEL ===", JSON.stringify(res.data, null, 2));

      if (res.data && res.data.status === "success") {
        setOrders(res.data.data);
      } else if (Array.isArray(res.data)) {
        // Antisipasi jika API kamu langsung mengembalikan array data murni
        setOrders(res.data);
      }
    } catch (error) {
      console.log("Gagal mengambil riwayat pesanan:", error);
    } finally {
      setLoading(false);
    }
  };

  // Trigger fetch setiap kali halaman ini dibuka/difokuskan kembali
  useFocusEffect(
    useCallback(() => {
      fetchUserOrders();
    }, [])
  );

  // ENGINE FILTER LOKAL (Kebal Case-Insensitive antara tab vs status database)
  const filteredOrders = useMemo(() => {
    if (activeTab === "Semua") return orders;
    return orders.filter(
      (o) => (o.status || o.status_pesanan || "").toLowerCase() === activeTab.toLowerCase()
    );
  }, [orders, activeTab]);

  const renderOrder = ({ item }: { item: any }) => {
    // Pengaman format mata uang dan data teks dari server
    const orderId = item.invoice_no || item.id || "INV-000";
    const namaToko = item.nama_toko || item.toko || "Mitra PondasiKita";
    const statusDinamis = item.status || item.status_pesanan || "Pending";
    const namaBarang = item.nama_barang || item.produk || "Material Bangunan";
    const hargaBarang = parseFloat(item.harga || 0);
    const qtyBarang = parseInt(item.qty || item.jumlah || 1);
    const totalBayar = parseFloat(item.total || item.total_harga || (hargaBarang * qtyBarang));

    // Pengaman URL gambar produk
    const imgUrl = item.gambar_utama || item.gambar || item.img;
    const finalImg = imgUrl && imgUrl.startsWith("http") 
      ? imgUrl 
      : "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=200";

    // Format tampilan status agar huruf depannya kapital (Capitalize)
    const displayStatus = statusDinamis.charAt(0).toUpperCase() + statusDinamis.slice(1).toLowerCase();

    return (
      <View style={styles.orderCard}>
        <View style={styles.cardHeader}>
          <View style={styles.storeInfo}>
            <Ionicons name="storefront" size={14} color="#4b5563" />
            <Text style={styles.storeName}>{namaToko}</Text>
          </View>
          <Text style={[
            styles.statusText, 
            displayStatus === "Selesai" ? styles.statusSuccess : styles.statusWarning
          ]}>
            {displayStatus}
          </Text>
        </View>

        <View style={styles.productRow}>
          <Image source={{ uri: finalImg }} style={styles.productImg} />
          <View style={styles.productDetails}>
            <Text style={styles.productName} numberOfLines={2}>{namaBarang}</Text>
            <Text style={styles.productQty}>x{qtyBarang}</Text>
            <Text style={styles.productPrice}>Rp {hargaBarang.toLocaleString("id-ID")}</Text>
          </View>
        </View>

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Pesanan:</Text>
          <Text style={styles.totalValue}>Rp {totalBayar.toLocaleString("id-ID")}</Text>
        </View>

        <View style={styles.actionRow}>
          {displayStatus === "Selesai" ? (
            <>
              <TouchableOpacity style={styles.btnOutline} onPress={() => router.push(`/return?id=${orderId}`)}>
                <Text style={styles.btnOutlineText}>Ajukan Return</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnPrimary} onPress={() => router.push(`/review?id=${orderId}`)}>
                <Text style={styles.btnPrimaryText}>Beri Ulasan</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity style={styles.btnOutline} onPress={() => router.push(`/report?id=${orderId}`)}>
              <Text style={styles.btnOutlineText}>Laporkan Masalah</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Riwayat Pesanan</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.tabContainer}>
        <FlatList
          data={TABS}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={[styles.tabItem, activeTab === item && styles.tabActive]}
              onPress={() => setActiveTab(item)}
            >
              <Text style={[styles.tabText, activeTab === item && styles.tabTextActive]}>{item}</Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {loading ? (
        <View style={styles.centerLoading}>
          <ActivityIndicator size="large" color="#2563eb" />
          <Text style={{ marginTop: 10, color: "#6b7280", fontSize: 13 }}>Memuat transaksi...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredOrders}
          keyExtractor={(item, index) => (item.id ? item.id.toString() : index.toString())}
          renderItem={renderOrder}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="receipt-outline" size={60} color="#d1d5db" />
              <Text style={styles.emptyText}>Belum ada pesanan dalam kategori ini.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f3f4f6" },
  centerLoading: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#fff", paddingHorizontal: 15, height: 60, borderBottomWidth: 1, borderColor: "#e5e7eb" },
  backBtn: { padding: 5 },
  headerTitle: { fontSize: 16, fontWeight: "bold", color: "#1f2937" },
  tabContainer: { backgroundColor: "#fff", borderBottomWidth: 1, borderColor: "#e5e7eb" },
  tabItem: { paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 2, borderColor: "transparent" },
  tabActive: { borderColor: "#2563eb" },
  tabText: { fontSize: 13, color: "#6b7280", fontWeight: "600" },
  tabTextActive: { color: "#2563eb", fontWeight: "bold" },
  listContent: { padding: 15, paddingBottom: 40 },
  orderCard: { backgroundColor: "#fff", borderRadius: 8, padding: 15, marginBottom: 15, elevation: 1 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderBottomWidth: 1, borderColor: "#f3f4f6", paddingBottom: 10, marginBottom: 10 },
  storeInfo: { flexDirection: "row", alignItems: "center", gap: 6 },
  storeName: { fontSize: 13, fontWeight: "bold", color: "#1f2937" },
  statusText: { fontSize: 12, fontWeight: "bold" },
  statusSuccess: { color: "#10b981" },
  statusWarning: { color: "#f59e0b" },
  productRow: { flexDirection: "row", gap: 10 },
  productImg: { width: 60, height: 60, borderRadius: 6, backgroundColor: "#f3f4f6" },
  productDetails: { flex: 1 },
  productName: { fontSize: 13, color: "#374151", fontWeight: "500", marginBottom: 4 },
  productQty: { fontSize: 12, color: "#6b7280", marginBottom: 2 },
  productPrice: { fontSize: 13, fontWeight: "bold", color: "#1f2937" },
  totalRow: { flexDirection: "row", justifyContent: "flex-end", alignItems: "center", marginTop: 15, paddingTop: 15, borderTopWidth: 1, borderColor: "#f3f4f6", gap: 8 },
  totalLabel: { fontSize: 12, color: "#4b5563" },
  totalValue: { fontSize: 14, fontWeight: "900", color: "#ea580c" },
  actionRow: { flexDirection: "row", justifyContent: "flex-end", marginTop: 15, gap: 10 },
  btnOutline: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 6, borderWidth: 1, borderColor: "#d1d5db" },
  btnOutlineText: { fontSize: 12, fontWeight: "bold", color: "#4b5563" },
  btnPrimary: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 6, backgroundColor: "#2563eb" },
  btnPrimaryText: { fontSize: 12, fontWeight: "bold", color: "#fff" },
  emptyState: { alignItems: "center", marginTop: 100 },
  emptyText: { marginTop: 10, fontSize: 14, color: "#9ca3af" }
}); 