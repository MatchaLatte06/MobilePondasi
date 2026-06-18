import api from "@/src/services/api";
import { FontAwesome5, Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter, useFocusEffect } from "expo-router"; 
import React, { useCallback, useState } from "react"; 
import {
  ActivityIndicator,
  Alert,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform, 
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProfileScreen() {
  const router = useRouter();
  
  // State Data Real-time dari API
  const [user, setUser] = useState<any>(null);
  const [alamatUtama, setAlamatUtama] = useState<any>(null);
  
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchUserData = async () => {
    try {
      const token = await AsyncStorage.getItem("userToken");
      if (!token) {
        router.replace("/(auth)/login");
        return;
      }
      
      // 1. Ambil data User dari Laravel
      const res = await api.get("/me");
      if (res.data && res.data.user) {
        setUser(res.data.user);
      }

      // 2. Ambil data Alamat untuk dicek apakah ada alamat utama
      try {
        const resAddr = await api.get("/addresses");
        if (resAddr.data && resAddr.data.status === "success") {
          const addresses = resAddr.data.data || [];
          const utama = addresses.find((a: any) => a.is_utama === 1) || (addresses.length > 0 ? addresses[0] : null);
          setAlamatUtama(utama);
        }
      } catch (err) {
        console.log("Belum ada alamat atau gagal ambil alamat");
        setAlamatUtama(null);
      }

    } catch (e: any) {
      if (e.response?.status === 401) {
         await AsyncStorage.removeItem("userToken");
         router.replace("/(auth)/login");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchUserData();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchUserData();
  };

  const handleLogout = async () => {
    const eksekusiLogout = async () => {
      try {
        await api.post("/logout"); 
      } catch(e) {
         console.log("Sesi di server sudah habis/error", e);
      } finally {
        await AsyncStorage.removeItem("userToken");
        await AsyncStorage.removeItem("pota_cart"); 

        if (Platform.OS === 'web') {
           window.location.href = '/login'; 
        } else {
           router.replace("/(auth)/login"); 
        }
      }
    };

    if (Platform.OS === "web") {
      const yakin = window.confirm("Apakah Anda yakin ingin keluar?");
      if (yakin) eksekusiLogout();
    } else {
      Alert.alert("Keluar dari PondasiKita", "Apakah Anda yakin ingin mengakhiri sesi ini?", [
        { text: "Batal", style: "cancel" },
        { text: "Keluar", style: "destructive", onPress: eksekusiLogout },
      ]);
    }
  };

  const MenuItem = ({ icon, title, subtitle, color = "#2563eb", onPress }: any) => (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <View style={styles.menuItemLeft}>
        <View style={[styles.menuIconBox, { backgroundColor: `${color}15` }]}>
          <Ionicons name={icon} size={20} color={color} />
        </View>
        <View>
          <Text style={styles.menuItemText}>{title}</Text>
          {subtitle && <Text style={styles.menuItemSub}>{subtitle}</Text>}
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color="#cbd5e1" />
    </TouchableOpacity>
  );

  // Penentuan Avatar
  const userNameDisplay = user?.nama || user?.username || "Pengguna";
  const userAvatarUrl = user?.profile_picture_url 
    ? user.profile_picture_url // Jika API sudah mengirim full URL gambar
    : `https://ui-avatars.com/api/?name=${userNameDisplay}&background=ffffff&color=2563eb&bold=true&rounded=true`;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#2563eb" />}
      >
        {/* HEADER BACKGROUND BIRU */}
        <View style={styles.headerProfile}>
          <View style={styles.headerTopRow}>
            <Text style={styles.headerBrand}>Profil Saya</Text>
            <TouchableOpacity onPress={() => router.push("/edit-profile")}>
              <Ionicons name="settings-outline" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          {loading && !refreshing ? (
             <View style={styles.centerSkeleton}>
               <ActivityIndicator size="small" color="#fff" />
               <Text style={{color: '#bfdbfe', marginTop: 10, fontSize: 12}}>Menyinkronkan data...</Text>
             </View>
          ) : (
            <TouchableOpacity style={styles.userInfoRow} onPress={() => router.push("/edit-profile")} activeOpacity={0.8}>
              <Image source={{ uri: userAvatarUrl }} style={styles.avatar} />
              
              <View style={styles.userTextInfo}>
                <Text style={styles.userName} numberOfLines={1}>
                  {userNameDisplay}
                </Text>
                
                {/* Mengambil no_telepon sesuai struktur database web */}
                <Text style={styles.userEmail} numberOfLines={1}>
                  {user?.no_telepon || user?.email || "Lengkapi profil Anda"}
                </Text>
                
                {/* Mengambil level dinamis dari database (Customer/Seller/Admin) */}
                <View style={styles.tierBadge}>
                  <FontAwesome5 name={user?.level === 'seller' ? 'store' : 'medal'} size={10} color="#f59e0b" style={{marginRight: 4}} />
                  <Text style={styles.tierText}>
                    {user?.level ? user.level.toUpperCase() : "CUSTOMER"}
                  </Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#93c5fd" />
            </TouchableOpacity>
          )}
        </View>

        {/* FLOATING WALLET CARD REAL-TIME */}
        <View style={styles.walletCard}>
          {/* DIUBAH: Saldo Pota diganti menjadi Toko Diikuti */}
          <TouchableOpacity 
            style={styles.walletItem} 
            onPress={() => router.push("/following-stores")} // Sesuaikan dengan rute halaman following Anda
          >
            <Ionicons name="storefront-outline" size={24} color="#2563eb" />
            <View style={styles.walletTextWrap}>
              <Text style={styles.walletLabel}>Toko Diikuti</Text>
              {/* Backend harus mengirim parameter jumlah_following */}
              <Text style={styles.walletValue}>
                {user?.jumlah_following || 0} Toko
              </Text>
            </View>
          </TouchableOpacity>
          
          <View style={styles.walletDivider} />
          
          <TouchableOpacity style={styles.walletItem}>
            <Ionicons name="ticket-outline" size={24} color="#ea580c" />
            <View style={styles.walletTextWrap}>
              <Text style={styles.walletLabel}>Kupon Saya</Text>
              <Text style={styles.walletValue}>{user?.jumlah_kupon || 0} Tersedia</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* SECTION PESANAN */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Pesanan Saya</Text>
            <TouchableOpacity onPress={() => router.push("/orders")} style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.seeAllText}>Riwayat Transaksi</Text>
              <Ionicons name="chevron-forward" size={14} color="#64748b" />
            </TouchableOpacity>
          </View>
          <View style={styles.orderNav}>
            <TouchableOpacity style={styles.orderNavItem} onPress={() => router.push("/orders?tab=belum_bayar")}>
              <Ionicons name="wallet-outline" size={26} color="#475569" />
              <Text style={styles.orderNavText}>Belum Bayar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.orderNavItem} onPress={() => router.push("/orders?tab=dikemas")}>
              <Ionicons name="cube-outline" size={26} color="#475569" />
              <Text style={styles.orderNavText}>Dikemas</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.orderNavItem} onPress={() => router.push("/orders?tab=dikirim")}>
              <Ionicons name="bicycle-outline" size={26} color="#475569" />
              <Text style={styles.orderNavText}>Dikirim</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.orderNavItem} onPress={() => router.push("/orders?tab=selesai")}>
              <Ionicons name="star-outline" size={26} color="#475569" />
              <Text style={styles.orderNavText}>Beri Ulasan</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* SECTION ALAMAT PENGIRIMAN */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { fontSize: 14 }]}>Alamat Pengiriman</Text>
            {alamatUtama && (
              <TouchableOpacity onPress={() => router.push("/addresses")} style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={[styles.seeAllText, { color: '#2563eb' }]}>Daftar Alamat</Text>
                <Ionicons name="chevron-forward" size={14} color="#2563eb" />
              </TouchableOpacity>
            )}
          </View>
          
          <View style={{ paddingHorizontal: 20, paddingVertical: 15 }}>
            {loading && !refreshing ? (
              <ActivityIndicator size="small" color="#cbd5e1" />
            ) : alamatUtama ? (
              <View style={styles.addressBox}>
                <View style={styles.addressIconBox}>
                  <FontAwesome5 name="building" size={16} color="#2563eb" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.addressLabelName}>{alamatUtama.label || 'Alamat Utama'}</Text>
                  <Text style={styles.addressDetailText} numberOfLines={2}>
                    {alamatUtama.alamat_lengkap || alamatUtama.detail}, {alamatUtama.desa || ''}, {alamatUtama.kota || ''}
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.emptyAddressBox}>
                <Ionicons name="location-outline" size={32} color="#cbd5e1" style={{ marginBottom: 10 }} />
                <Text style={styles.emptyAddressText}>Anda belum mengatur alamat pengiriman.</Text>
                <TouchableOpacity style={styles.addAddressBtn} onPress={() => router.push("/address-settings")}>
                  <Text style={styles.addAddressBtnText}>Tambah Alamat Sekarang</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {/* SECTION PENGATURAN AKUN */}
        <View style={styles.sectionContainer}>
          <Text style={styles.menuGroupTitle}>PENGATURAN AKUN</Text>
          <MenuItem 
            icon="person-outline" color="#2563eb" title="Ubah Profil" subtitle="Nama, No. HP, Email"
            onPress={() => router.push("/edit-profile")} 
          />
          <MenuItem 
            icon="lock-closed-outline" color="#f59e0b" title="Keamanan Akun" subtitle="Ganti password & PIN"
            onPress={() => router.push("/edit-profile")} 
          />
        </View>

        {/* SECTION BANTUAN & LAINNYA */}
        <View style={styles.sectionContainer}>
          <Text style={styles.menuGroupTitle}>BANTUAN & INFO</Text>
          <MenuItem icon="help-buoy-outline" color="#8b5cf6" title="Pusat Bantuan" onPress={() => {router.push("/help-center")}} />
          <MenuItem icon="document-text-outline" color="#64748b" title="Syarat & Ketentuan" onPress={() => {router.push("/terms-condition")}} />
        </View>

        {/* TOMBOL KELUAR */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#ef4444" style={{ marginRight: 8 }} />
          <Text style={styles.logoutText}>Keluar dari Akun</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>Versi Aplikasi 2.0.1</Text>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f8fafc" },
  centerSkeleton: { alignItems: 'center', justifyContent: 'center', paddingVertical: 20 },
  
  headerProfile: { backgroundColor: "#2563eb", paddingHorizontal: 20, paddingTop: 15, paddingBottom: 60 },
  headerTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  headerBrand: { color: "#fff", fontSize: 18, fontWeight: "900" },
  
  userInfoRow: { flexDirection: "row", alignItems: "center" },
  avatar: { width: 60, height: 60, borderRadius: 30, borderWidth: 2, borderColor: "#fff", backgroundColor: "#fff", overflow: "hidden" },
  userTextInfo: { marginLeft: 15, flex: 1 },
  userName: { fontSize: 18, fontWeight: "bold", color: "#fff" },
  userEmail: { color: "#bfdbfe", fontSize: 12, marginTop: 2 },
  tierBadge: { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(0,0,0,0.15)", alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, marginTop: 8 },
  tierText: { color: "#fff", fontSize: 10, fontWeight: "bold", letterSpacing: 0.5 },
  
  walletCard: { flexDirection: "row", backgroundColor: "#fff", marginHorizontal: 20, marginTop: -35, borderRadius: 12, padding: 15, elevation: 4, shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 5, shadowOffset: { width: 0, height: 2 } },
  walletItem: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center" },
  walletDivider: { width: 1, backgroundColor: "#e2e8f0", marginHorizontal: 10 },
  walletTextWrap: { marginLeft: 10 },
  walletLabel: { fontSize: 11, color: "#64748b", fontWeight: "600" },
  walletValue: { fontSize: 13, fontWeight: "bold", color: "#1e293b", marginTop: 2 },

  sectionContainer: { backgroundColor: "#fff", marginTop: 15, paddingVertical: 5, borderTopWidth: 1, borderBottomWidth: 1, borderColor: "#f1f5f9" },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 10, paddingBottom: 15, borderBottomWidth: 1, borderColor: "#f8fafc" },
  sectionTitle: { fontSize: 15, fontWeight: "800", color: "#1e293b" },
  seeAllText: { fontSize: 12, color: "#64748b", fontWeight: "600", marginRight: 2 },
  
  orderNav: { flexDirection: "row", justifyContent: "space-around", paddingVertical: 20 },
  orderNavItem: { alignItems: "center", gap: 8 },
  orderNavText: { fontSize: 11, color: "#475569", fontWeight: "600" },
  
  addressBox: { flexDirection: "row", backgroundColor: "#f8fafc", borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 12, padding: 15, gap: 12, alignItems: "center" },
  addressIconBox: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#fff", borderWidth: 1, borderColor: "#e2e8f0", justifyContent: "center", alignItems: "center" },
  addressLabelName: { fontSize: 13, fontWeight: "bold", color: "#1e293b", marginBottom: 2 },
  addressDetailText: { fontSize: 12, color: "#64748b", lineHeight: 18 },
  
  emptyAddressBox: { alignItems: "center", backgroundColor: "#f8fafc", borderWidth: 1, borderColor: "#e2e8f0", borderStyle: "dashed", borderRadius: 12, padding: 25 },
  emptyAddressText: { fontSize: 13, fontWeight: "600", color: "#64748b", marginBottom: 15 },
  addAddressBtn: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#e2e8f0", paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, elevation: 1 },
  addAddressBtnText: { fontSize: 12, fontWeight: "bold", color: "#1e293b" },
  
  menuGroupTitle: { fontSize: 11, fontWeight: "900", color: "#94a3b8", marginLeft: 20, marginTop: 15, marginBottom: 5, letterSpacing: 1 },
  menuItem: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 14, paddingHorizontal: 20, borderBottomWidth: 1, borderColor: "#f8fafc" },
  menuItemLeft: { flexDirection: "row", alignItems: "center", gap: 15 },
  menuIconBox: { width: 36, height: 36, borderRadius: 10, justifyContent: "center", alignItems: "center" },
  menuItemText: { fontSize: 14, color: "#334155", fontWeight: "600" },
  menuItemSub: { fontSize: 11, color: "#94a3b8", marginTop: 2 },
  
  logoutBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: "#fff", marginHorizontal: 20, marginTop: 25, paddingVertical: 14, borderRadius: 12, borderWidth: 1, borderColor: "#fee2e2" },
  logoutText: { color: "#ef4444", fontWeight: "bold", fontSize: 14 },
  versionText: { textAlign: "center", color: "#94a3b8", fontSize: 11, marginTop: 20, marginBottom: 30 },
});