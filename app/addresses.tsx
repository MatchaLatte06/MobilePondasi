import api from "@/src/services/api";
import { Ionicons, FontAwesome5 } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AddressesScreen() {
  const router = useRouter();
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAddresses = async () => {
    try {
      const res = await api.get("/addresses");
      if (res.data && res.data.status === "success") {
        setAddresses(res.data.data || []);
      }
    } catch (error: any) {
      console.log("Gagal memuat alamat:", error.message);
      // Fallback dummy disesuaikan dengan skema DB X-Force
      setAddresses([
        { id: 1, label_alamat: "Rumah Utama", nama_penerima: "Moch Zidan Sudrajat", telepon_penerima: "081234567890", alamat_lengkap: "Jl. Terusan Jenderal Sudirman No.3, Blok TRPL 2B, Kota Subang", is_utama: 1 },
        { id: 2, label_alamat: "Proyek Unsub", nama_penerima: "Prabu (X-Force Team)", telepon_penerima: "089876543210", alamat_lengkap: "Area Konstruksi Gedung Baru Kampus Unsub, Kota Subang", is_utama: 0 }
      ]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchAddresses();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchAddresses();
  };

  const handleSetUtama = async (id: number) => {
    try {
      const res = await api.post(`/addresses/${id}/set-utama`);
      if (res.data.status === "success") {
        fetchAddresses();
      }
    } catch (error) {
      setAddresses(addresses.map(addr => ({ ...addr, is_utama: addr.id === id ? 1 : 0 })));
    }
  };

  const handleDeleteAddress = (id: number) => {
    Alert.alert("Hapus Alamat", "Apakah Anda yakin ingin menghapus alamat pengiriman ini?", [
      { text: "Batal", style: "cancel" },
      { text: "Hapus", style: "destructive", onPress: async () => {
          try {
            await api.delete(`/addresses/${id}`);
            fetchAddresses();
          } catch (error) {
            setAddresses(addresses.filter(addr => addr.id !== id));
          }
        } 
      }
    ]);
  };

  const renderAddressCard = ({ item }: { item: any }) => {
    const isUtama = item.is_utama === 1;

    return (
      <View style={[styles.card, isUtama && styles.cardUtama]}>
        {/* HEADER CARD */}
        <View style={styles.cardHeader}>
          <View style={styles.labelRow}>
            <View style={[styles.iconBox, isUtama ? styles.iconBoxUtama : {}]}>
              <FontAwesome5 name="map-marker-alt" size={12} color={isUtama ? "#2563eb" : "#64748b"} />
            </View>
            {/* FIX: Pemanggilan label_alamat */}
            <Text style={[styles.labelTitle, isUtama && { color: "#1e293b" }]}>
              {item.label_alamat || "Alamat"}
            </Text>
          </View>
          {isUtama && (
            <View style={styles.badgeUtama}>
              <Text style={styles.badgeUtamaText}>Utama</Text>
            </View>
          )}
        </View>

        {/* BODY CARD */}
        <View style={styles.cardBody}>
          <Text style={styles.penerimaText}>
            {item.nama_penerima} 
            {/* FIX: Pemanggilan telepon_penerima */}
            <Text style={styles.teleponText}>
               {' '} ({item.telepon_penerima || '-'})
            </Text>
          </Text>
          <Text style={styles.alamatText} numberOfLines={3}>{item.alamat_lengkap}</Text>
        </View>

        {/* FOOTER / ACTIONS */}
        <View style={styles.actionRow}>
          {!isUtama ? (
            <TouchableOpacity style={styles.btnSec} onPress={() => handleSetUtama(item.id)}>
              <Text style={styles.btnSecText}>Jadikan Utama</Text>
            </TouchableOpacity>
          ) : (
            <View /> 
          )}

          <View style={styles.rightActions}>
            <TouchableOpacity style={styles.actionIconBtn} onPress={() => Alert.alert("Info", "Fitur edit menyusul")}>
              <Ionicons name="create-outline" size={20} color="#2563eb" />
            </TouchableOpacity>
            
            {!isUtama && (
              <TouchableOpacity style={[styles.actionIconBtn, { backgroundColor: '#fef2f2' }]} onPress={() => handleDeleteAddress(item.id)}>
                <Ionicons name="trash-outline" size={20} color="#ef4444" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* HEADER SCREEN */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1e293b" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Daftar Alamat</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* DAFTAR ALAMAT */}
      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#2563eb" />
          <Text style={styles.loadingText}>Memuat alamat...</Text>
        </View>
      ) : (
        <FlatList
          data={addresses}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#2563eb" />}
          renderItem={renderAddressCard}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="map-outline" size={40} color="#94a3b8" />
              </View>
              <Text style={styles.emptyTitle}>Belum Ada Alamat</Text>
              <Text style={styles.emptyDesc}>Tambahkan alamat pengiriman agar kami bisa menghitung ongkos kirim material Anda.</Text>
            </View>
          }
        />
      )}

      {/* FLOATING BUTTON TAMBAH ALAMAT */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.btnPrimary} onPress={() => router.push("/address-settings")} activeOpacity={0.9}>
          <Ionicons name="add" size={22} color="#fff" style={{ marginRight: 6 }} />
          <Text style={styles.btnPrimaryText}>Tambah Alamat Baru</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f8fafc" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { marginTop: 12, color: "#64748b", fontWeight: "600", fontSize: 13 },
  
  header: { backgroundColor: "#ffffff", flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 15, height: 60, borderBottomWidth: 1, borderBottomColor: "#f1f5f9", elevation: 2, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 3, zIndex: 10 },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 16, fontWeight: "800", color: "#1e293b", letterSpacing: 0.5 },

  listContainer: { padding: 16, paddingBottom: 100 },
  
  // AESTHETIC CARD STYLING
  card: { backgroundColor: "#ffffff", borderRadius: 16, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: "#e2e8f0", elevation: 2, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 5, shadowOffset: { width: 0, height: 2 } },
  cardUtama: { borderColor: "#bfdbfe", backgroundColor: "#f0f9ff", shadowColor: "#2563eb", shadowOpacity: 0.08 },
  
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  labelRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  iconBox: { width: 26, height: 26, borderRadius: 8, backgroundColor: "#f1f5f9", justifyContent: "center", alignItems: "center" },
  iconBoxUtama: { backgroundColor: "#dbeafe" },
  labelTitle: { fontSize: 13, fontWeight: "800", color: "#475569", textTransform: "uppercase", letterSpacing: 0.5 },
  
  badgeUtama: { backgroundColor: "#2563eb", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, shadowColor: "#2563eb", shadowOpacity: 0.2, shadowRadius: 3, elevation: 2 },
  badgeUtamaText: { color: "#ffffff", fontSize: 10, fontWeight: "bold", letterSpacing: 0.5 },
  
  cardBody: { marginBottom: 16 },
  penerimaText: { fontSize: 15, fontWeight: "800", color: "#0f172a", marginBottom: 4 },
  teleponText: { fontWeight: "600", color: "#64748b", fontSize: 13 },
  alamatText: { fontSize: 13, color: "#475569", lineHeight: 22 },
  
  actionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: 14, borderTopWidth: 1, borderTopColor: "#f1f5f9" },
  btnSec: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8, backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#cbd5e1" },
  btnSecText: { fontSize: 12, color: "#334155", fontWeight: "700" },
  
  rightActions: { flexDirection: "row", gap: 10 },
  actionIconBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: "#eff6ff", justifyContent: "center", alignItems: "center" },

  // EMPTY STATE AESTHETIC
  emptyContainer: { alignItems: "center", justifyContent: "center", marginTop: 60, paddingHorizontal: 30 },
  emptyIconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: "#f1f5f9", justifyContent: "center", alignItems: "center", marginBottom: 20 },
  emptyTitle: { fontSize: 18, fontWeight: "800", color: "#1e293b", marginBottom: 8 },
  emptyDesc: { fontSize: 13, color: "#64748b", textAlign: "center", lineHeight: 22 },

  // FLOATING BOTTOM BAR
  bottomBar: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "#ffffff", paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: 1, borderTopColor: "#f1f5f9", elevation: 10, shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 5, shadowOffset: { width: 0, height: -3 } },
  btnPrimary: { backgroundColor: "#2563eb", flexDirection: "row", justifyContent: "center", alignItems: "center", paddingVertical: 14, borderRadius: 12, shadowColor: "#2563eb", shadowOpacity: 0.3, shadowRadius: 5, shadowOffset: { width: 0, height: 3 }, elevation: 4 },
  btnPrimaryText: { color: "#ffffff", fontSize: 15, fontWeight: "bold", letterSpacing: 0.5 }
});