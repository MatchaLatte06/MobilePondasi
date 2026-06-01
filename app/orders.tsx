import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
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

const DUMMY_ORDERS = [
  {
    id: "INV-001",
    toko: "QISAStoree666",
    status: "Selesai",
    produk: "Semen Tiga Roda 50kg",
    harga: 65000,
    qty: 10,
    total: 650000,
    img: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=200",
  },
  {
    id: "INV-002",
    toko: "Toko Material Jaya",
    status: "Dikirim",
    produk: "Besi Beton Polos 10mm",
    harga: 75000,
    qty: 20,
    total: 1500000,
    img: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=200",
  },
];

export default function OrdersScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("Semua");

  const filteredOrders = activeTab === "Semua" 
    ? DUMMY_ORDERS 
    : DUMMY_ORDERS.filter(o => o.status === activeTab);

  const renderOrder = ({ item }: { item: any }) => (
    <View style={styles.orderCard}>
      <View style={styles.cardHeader}>
        <View style={styles.storeInfo}>
          <Ionicons name="storefront" size={14} color="#4b5563" />
          <Text style={styles.storeName}>{item.toko}</Text>
        </View>
        <Text style={[styles.statusText, item.status === "Selesai" ? styles.statusSuccess : styles.statusWarning]}>
          {item.status}
        </Text>
      </View>

      <View style={styles.productRow}>
        <Image source={{ uri: item.img }} style={styles.productImg} />
        <View style={styles.productDetails}>
          <Text style={styles.productName} numberOfLines={2}>{item.produk}</Text>
          <Text style={styles.productQty}>x{item.qty}</Text>
          <Text style={styles.productPrice}>Rp {item.harga.toLocaleString("id-ID")}</Text>
        </View>
      </View>

      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total Pesanan:</Text>
        <Text style={styles.totalValue}>Rp {item.total.toLocaleString("id-ID")}</Text>
      </View>

      <View style={styles.actionRow}>
        {item.status === "Selesai" ? (
          <>
            <TouchableOpacity style={styles.btnOutline} onPress={() => router.push(`/return?id=${item.id}`)}>
              <Text style={styles.btnOutlineText}>Ajukan Return</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnPrimary} onPress={() => router.push(`/review?id=${item.id}`)}>
              <Text style={styles.btnPrimaryText}>Beri Ulasan</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity style={styles.btnOutline} onPress={() => router.push(`/report?id=${item.id}`)}>
            <Text style={styles.btnOutlineText}>Laporkan Masalah</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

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

      <FlatList
        data={filteredOrders}
        keyExtractor={(item) => item.id}
        renderItem={renderOrder}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={60} color="#d1d5db" />
            <Text style={styles.emptyText}>Belum ada pesanan.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f3f4f6" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#fff", paddingHorizontal: 15, height: 60, borderBottomWidth: 1, borderColor: "#e5e7eb" },
  backBtn: { padding: 5 },
  headerTitle: { fontSize: 16, fontWeight: "bold", color: "#1f2937" },
  tabContainer: { backgroundColor: "#fff", borderBottomWidth: 1, borderColor: "#e5e7eb" },
  tabItem: { paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 2, borderColor: "transparent" },
  tabActive: { borderColor: "#2563eb" },
  tabText: { fontSize: 13, color: "#6b7280", fontWeight: "600" },
  tabTextActive: { color: "#2563eb", fontWeight: "bold" },
  listContent: { padding: 15 },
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