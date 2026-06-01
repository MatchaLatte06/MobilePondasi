import api from "@/src/services/api";
import { FontAwesome5, Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter, useFocusEffect } from "expo-router"; 
import React, { useCallback, useState } from "react"; 
import {
  ActivityIndicator,
  Alert,
  Image,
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
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("userToken");
      
      if (!token) {
        router.replace("/(auth)/login");
        return;
      }

      const res = await api.get("/me");
      
      if (res.data && res.data.user) {
        setUser(res.data.user);
      }
    } catch (e: any) {
      if (e.response?.status === 401) {
         await AsyncStorage.removeItem("userToken");
         router.replace("/(auth)/login");
      }
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchUserData();
    }, [])
  );

  const handleLogout = async () => {
    const eksekusiLogout = async () => {
      try {
        await api.post("/logout"); // Hapus token di server Laravel
      } catch(e) {
         console.log("Sesi di server sudah habis/error", e);
      } finally {
        // PEMBERSIHAN MEMORI LOKAL TOTAL
        await AsyncStorage.removeItem("userToken");
        await AsyncStorage.removeItem("pota_cart"); 

        // MEMAKSA RELOAD APLIKASI (Bukan sekadar replace halaman)
        // Ini memastikan semua state/cache bawaan Expo terhapus total
        if (Platform.OS === 'web') {
           window.location.href = '/login'; // Reload hard untuk Web
        } else {
           router.replace("/(auth)/login"); // Navigasi bersih untuk Mobile
        }
      }
    };

    if (Platform.OS === "web") {
      const yakin = window.confirm("Apakah Anda yakin ingin keluar?");
      if (yakin) {
        eksekusiLogout();
      }
    } else {
      Alert.alert("Logout", "Apakah Anda yakin ingin keluar?", [
        { text: "Batal", style: "cancel" },
        { text: "Ya, Keluar", onPress: eksekusiLogout },
      ]);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.headerProfile}>
          
          {loading ? (
             <View style={styles.centerSkeleton}>
               <ActivityIndicator size="small" color="#fff" />
               <Text style={{color: '#fff', marginTop: 10}}>Memuat Data Profil...</Text>
             </View>
          ) : (
            <View style={styles.userInfoRow}>
              <Image
                source={{ uri: `https://ui-avatars.com/api/?name=${user?.name || user?.nama || user?.nama_lengkap || user?.username || "Tamu"}&background=ffffff&color=2563eb&bold=true&rounded=true` }}
                style={styles.avatar}
              />
              <View style={styles.userTextInfo}>
                <Text style={styles.userName}>
                  {user?.name || user?.nama || user?.nama_lengkap || user?.username || "Pengguna PondasiKita"}
                </Text>
                <Text style={{color: '#dbeafe', fontSize: 13, marginTop: 2}}>{user?.email || "..."}</Text>
                <View style={styles.tierBadge}>
                  <Text style={styles.tierText}>Member Terverifikasi</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.settingIcon}>
                <Ionicons name="settings-outline" size={24} color="#fff" />
              </TouchableOpacity>
            </View>
          )}

        </View>

        <View style={styles.orderSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Pesanan Saya</Text>
            <TouchableOpacity onPress={() => router.push("/orders")}>
              <Text style={styles.seeAllText}>Lihat Riwayat {">"}</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.orderNav}>
            <TouchableOpacity style={styles.orderNavItem} onPress={() => router.push("/orders")}>
              <Ionicons name="wallet-outline" size={26} color="#4b5563" />
              <Text style={styles.orderNavText}>Belum Bayar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.orderNavItem} onPress={() => router.push("/orders")}>
              <Ionicons name="cube-outline" size={26} color="#4b5563" />
              <Text style={styles.orderNavText}>Dikemas</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.orderNavItem} onPress={() => router.push("/orders")}>
              <Ionicons name="bicycle-outline" size={26} color="#4b5563" />
              <Text style={styles.orderNavText}>Dikirim</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.orderNavItem} onPress={() => router.push("/orders")}>
              <Ionicons name="star-outline" size={26} color="#4b5563" />
              <Text style={styles.orderNavText}>Beri Ulasan</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.menuContainer}>
          <Text style={styles.menuGroupTitle}>Pengaturan Akun</Text>
          
          <TouchableOpacity style={styles.menuItem} onPress={() => router.push("/address-settings")}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="location-outline" size={22} color="#2563eb" />
              <Text style={styles.menuItemText}>Alamat Saya</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#d1d5db" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="person-outline" size={22} color="#2563eb" />
              <Text style={styles.menuItemText}>Ubah Profil</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#d1d5db" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="lock-closed-outline" size={22} color="#2563eb" />
              <Text style={styles.menuItemText}>Ganti Password</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#d1d5db" />
          </TouchableOpacity>
        </View>

        <View style={[styles.menuContainer, { marginTop: 15, marginBottom: 30 }]}>
          <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="log-out-outline" size={22} color="#ef4444" />
              <Text style={[styles.menuItemText, { color: "#ef4444", fontWeight: 'bold' }]}>Keluar</Text>
            </View>
          </TouchableOpacity>
        </View>
        
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f4f4f5" },
  centerSkeleton: { alignItems: 'center', justifyContent: 'center', paddingVertical: 10 },
  headerProfile: { backgroundColor: "#2563eb", padding: 20, paddingBottom: 40, borderBottomLeftRadius: 15, borderBottomRightRadius: 15 },
  userInfoRow: { flexDirection: "row", alignItems: "center" },
  avatar: { width: 65, height: 65, borderRadius: 35, borderWidth: 3, borderColor: "rgba(255,255,255,0.4)" },
  userTextInfo: { marginLeft: 15, flex: 1 },
  userName: { fontSize: 20, fontWeight: "bold", color: "#fff" },
  tierBadge: { backgroundColor: "rgba(255,255,255,0.2)", alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, marginTop: 8 },
  tierText: { color: "#fff", fontSize: 11, fontWeight: "bold" },
  settingIcon: { padding: 5 },
  orderSection: { backgroundColor: "#fff", margin: 15, marginTop: -25, borderRadius: 12, padding: 15, elevation: 4, shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 5 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderBottomWidth: 1, borderColor: "#f1f5f9", paddingBottom: 12, marginBottom: 15 },
  sectionTitle: { fontSize: 15, fontWeight: "bold", color: "#1e293b" },
  seeAllText: { fontSize: 12, color: "#64748b", fontWeight: "600" },
  orderNav: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 10 },
  orderNavItem: { alignItems: "center", gap: 6 },
  orderNavText: { fontSize: 11, color: "#475569", fontWeight: "500" },
  menuContainer: { backgroundColor: "#fff", marginHorizontal: 15, borderRadius: 12, paddingVertical: 5, elevation: 2, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 3 },
  menuGroupTitle: { fontSize: 12, fontWeight: "bold", color: "#94a3b8", marginLeft: 15, marginTop: 15, marginBottom: 5, textTransform: "uppercase" },
  menuItem: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 16, paddingHorizontal: 15, borderBottomWidth: 1, borderColor: "#f8fafc" },
  menuItemLeft: { flexDirection: "row", alignItems: "center", gap: 15 },
  menuItemText: { fontSize: 15, color: "#334155", fontWeight: "500" },
});