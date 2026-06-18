import StoreMap from "@/components/StoreMap"; 
import api from "@/src/services/api";
import { FontAwesome5, Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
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
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function StoresScreen() {
  const router = useRouter();

  const [stores, setStores] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState("");

  const [mapRegion, setMapRegion] = useState({
    latitude: -6.5593,
    longitude: 107.7656,
    latitudeDelta: 0.5,
    longitudeDelta: 0.5,
  });
  
  const [isGpsActive, setIsGpsActive] = useState(false);
  const [userLocation, setUserLocation] = useState<any>(null);
  const [selectedCity, setSelectedCity] = useState("semua");
  const [errorSearch, setErrorSearch] = useState(false);

  const fetchStoresData = async (lat?: number, lng?: number, cityId?: string) => {
    try {
      const url = lat && lng 
        ? `/stores?lat=${lat}&lng=${lng}` 
        : cityId && cityId !== "semua" 
        ? `/stores?lokasi=${cityId}` 
        : `/stores`;
      
      const res = await api.get(url);
      
      if (res.data) {
        setStores(res.data.stores || res.data.data || []);
        if (res.data.locations) setLocations(res.data.locations);
      }
    } catch (e: any) {
      console.log("Error Fetch Stores:", e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStoresData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchStoresData(isGpsActive ? userLocation?.lat : undefined, isGpsActive ? userLocation?.lng : undefined, selectedCity);
  };

  const handleGPS = async () => {
    if (isGpsActive) {
      setIsGpsActive(false);
      setUserLocation(null);
      fetchStoresData(undefined, undefined, selectedCity);
      return;
    }

    setLoading(true);
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      setLoading(false);
      Alert.alert("Izin Ditolak", "Izinkan akses lokasi untuk mencari toko terdekat.");
      return;
    }

    try {
      let location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });
      const lat = location.coords.latitude;
      const lng = location.coords.longitude;
      
      setUserLocation({ lat, lng });
      setIsGpsActive(true);
      setMapRegion({ latitude: lat, longitude: lng, latitudeDelta: 0.1, longitudeDelta: 0.1 });
      
      await fetchStoresData(lat, lng);
    } catch (error) {
      setLoading(false);
      Alert.alert("Error", "Gagal mendapatkan lokasi. Pastikan GPS HP Anda menyala.");
    }
  };

  const handleSearchLocation = async () => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    setErrorSearch(false);
    
    try {
      // KUNCI PERBAIKAN: Menambahkan Header User-Agent agar tidak diblokir oleh sistem OpenStreetMap di Mobile
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery.trim())}&countrycodes=id`,
        {
          headers: {
            "User-Agent": "PondasiKitaMobile/1.0",
          },
        }
      );
      const data = await res.json();

      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);

        setMapRegion({ latitude: lat, longitude: lng, latitudeDelta: 0.1, longitudeDelta: 0.1 });
        setIsGpsActive(false); 
        setUserLocation({ lat, lng });

        await fetchStoresData(lat, lng);
      } else {
        setErrorSearch(true);
      }
    } catch (error) {
      console.log("Nominatim Error:", error);
      setErrorSearch(true);
    } finally {
      setLoading(false);
    }
  };

  const renderStoreCard = ({ item }: { item: any }) => {
    const isOfficial = item.tier_toko === 'official_store';
    const isPro = item.tier_toko === 'power_merchant' || item.tier_toko === 'pro_merchant';
    
    const badgeColor = isOfficial ? "#7e22ce" : (isPro ? "#059669" : "#27272a");
    const badgeText = isOfficial ? "OFFICIAL" : (isPro ? "PRO MERCHANT" : "VERIFIED");
    const bannerUrl = item.banner_toko ? item.banner_toko : "https://picsum.photos/400/200";
    const logoUrl = item.logo_toko ? item.logo_toko : null;
    const initials = item.nama_toko ? item.nama_toko.substring(0, 2).toUpperCase() : "TK";

    return (
      <TouchableOpacity 
        style={styles.cardContainer} 
        onPress={() => router.push(`/store-detail?slug=${item.slug}`)}
        activeOpacity={0.9}
      >
        <View style={styles.cardBanner}>
          <Image source={{ uri: bannerUrl }} style={styles.bannerImage} />
          <View style={styles.bannerOverlay} />
          
          <View style={[styles.badgeStore, { backgroundColor: badgeColor }]}>
            <Text style={styles.badgeStoreText}>{badgeText}</Text>
          </View>

          {item.jarak_km && (
            <View style={styles.badgeDistance}>
              <Ionicons name="location-outline" size={8} color="#bfdbfe" />
              <Text style={styles.badgeDistanceText}>{parseFloat(item.jarak_km).toFixed(1)} KM</Text>
            </View>
          )}
        </View>

        <View style={styles.cardBody}>
          <View style={styles.avatarContainer}>
            {logoUrl ? (
              <Image source={{ uri: logoUrl }} style={styles.avatarImage} />
            ) : (
              <View style={[styles.avatarFallback, { backgroundColor: badgeColor }]}>
                <Text style={styles.avatarFallbackText}>{initials}</Text>
              </View>
            )}
            <View style={[styles.miniIconBox, { backgroundColor: badgeColor }]}>
              <FontAwesome5 name="store" size={8} color="#fff" />
            </View>
          </View>

          <View style={styles.textContainer}>
            <Text style={styles.storeName} numberOfLines={1}>{item.nama_toko}</Text>
            <View style={styles.locationRow}>
              <Ionicons name="location-sharp" size={10} color={isOfficial ? "#a855f7" : "#3b82f6"} />
              <Text style={styles.storeLocation} numberOfLines={1}>{item.kota || "Nasional"}</Text>
            </View>
          </View>

          <View style={styles.cardFooter}>
            <View>
              <Text style={styles.footerLabel}>Koleksi</Text>
              <Text style={styles.footerValue}>{item.jumlah_produk || 0} Item</Text>
            </View>
            <View style={[styles.arrowBox, { backgroundColor: isOfficial ? '#f3e8ff' : '#eff6ff' }]}>
              <Ionicons name="arrow-forward" size={12} color={badgeColor} />
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Direktori Mitra</Text>
        <View style={{ width: 24 }} /> 
      </View>

      <FlatList
        data={stores}
        numColumns={2}
        keyExtractor={(item, index) => (item.id ? item.id.toString() : index.toString())}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
        columnWrapperStyle={styles.rowWrapper}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#2563eb" />}
        ListHeaderComponent={
          <View style={styles.listHeaderWrapper}>
            <View style={styles.mapContainer}>
              
              <View style={styles.floatingWidget}>
                <View style={styles.widgetCard}>
                  
                  <View style={styles.searchRow}>
                    <View style={styles.searchInputBox}>
                      <Ionicons name="search" size={16} color="#9ca3af" />
                      <TextInput 
                        style={[styles.searchInput, { outlineStyle: 'none' } as any]}
                        placeholder="Cari daerah atau kota..."
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        onSubmitEditing={handleSearchLocation}
                        returnKeyType="search"
                      />
                    </View>
                    <TouchableOpacity style={styles.searchBtn} onPress={handleSearchLocation}>
                      <Text style={styles.searchBtnText}>Cari</Text>
                    </TouchableOpacity>
                  </View>

                  {/* UI PENGGANTI ALERT: Tampil tipis di bawah search bar jika gagal mencari */}
                  {errorSearch && (
                    <Text style={{ color: '#ef4444', fontSize: 11, fontWeight: 'bold', marginBottom: 8, marginLeft: 4 }}>
                      ⚠️ Daerah tidak ditemukan. Coba ketik nama kota yang lebih spesifik.
                    </Text>
                  )}

                  <View style={styles.actionRow}>
                    <TouchableOpacity 
                      style={[styles.gpsCompactBtn, isGpsActive && styles.gpsCompactBtnActive]} 
                      onPress={handleGPS}
                    >
                      <Ionicons name="navigate-circle" size={16} color={isGpsActive ? "#fff" : "#2563eb"} />
                      <Text style={[styles.gpsCompactText, isGpsActive && { color: "#fff" }]}>
                        {isGpsActive ? "GPS Menyala" : "Lokasi Saya"}
                      </Text>
                    </TouchableOpacity>
                    
                    <View style={styles.statusBox}>
                      <View style={[styles.statusDot, isGpsActive ? { backgroundColor: '#10b981' } : {}]} />
                      <Text style={styles.statusTextMini}>
                        {isGpsActive ? "Akurat (Satelit)" : "Radar Geospasial"}
                      </Text>
                    </View>
                  </View>

                </View>
              </View>

              <StoreMap 
                mapRegion={mapRegion} 
                isGpsActive={isGpsActive} 
                userLocation={userLocation} 
                stores={stores} 
              />
            </View>

            <View style={styles.listHeaderTitleBox}>
              <View>
                <Text style={styles.listSubtitle}>EKSPLORASI KATALOG</Text>
                <Text style={styles.listTitle}>Daftar Toko</Text>
              </View>
              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>{stores.length} Mitra</Text>
              </View>
            </View>
          </View>
        }
        renderItem={renderStoreCard}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconBox}>
                <FontAwesome5 name="store-slash" size={30} color="#d1d5db" />
              </View>
              <Text style={styles.emptyTitle}>Tidak Ada Mitra Ditemukan</Text>
              <Text style={styles.emptyDesc}>Belum ada toko yang terdaftar di area ini atau sistem tidak menemukan data.</Text>
            </View>
          ) : (
            <ActivityIndicator size="large" color="#2563eb" style={{ marginTop: 40 }} />
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f4f4f5" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#fff", paddingHorizontal: 15, height: 60, elevation: 2, zIndex: 10 },
  backBtn: { padding: 5 },
  headerTitle: { fontSize: 18, fontWeight: "bold", color: "#1f2937" },

  listHeaderWrapper: { marginBottom: 15 },
  
  mapContainer: { 
    position: "relative", 
    paddingHorizontal: 15, 
    paddingTop: 15, 
  },
  
  floatingWidget: { 
    zIndex: 10, 
    marginBottom: -25, 
  },
  widgetCard: { 
    backgroundColor: "rgba(255, 255, 255, 0.95)", 
    borderRadius: 14, 
    padding: 12, 
    elevation: 4, 
    shadowColor: "#000", 
    shadowOpacity: 0.1, 
    shadowRadius: 5,
    borderWidth: 1,
    borderColor: '#e5e7eb'
  },
  searchRow: { flexDirection: "row", marginBottom: 10 },
  searchInputBox: { flex: 1, flexDirection: "row", alignItems: "center", backgroundColor: "#f3f4f6", borderRadius: 8, paddingHorizontal: 10, height: 40, borderWidth: 1, borderColor: "#e5e7eb" },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 13, color: "#1f2937" },
  searchBtn: { backgroundColor: "#1f2937", justifyContent: "center", alignItems: "center", paddingHorizontal: 15, borderRadius: 8, marginLeft: 8 },
  searchBtnText: { color: "#fff", fontSize: 12, fontWeight: "bold" },
  
  actionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  gpsCompactBtn: { flexDirection: "row", alignItems: "center", backgroundColor: "#eff6ff", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: "#bfdbfe" },
  gpsCompactBtnActive: { backgroundColor: "#ef4444", borderColor: "#ef4444" },
  gpsCompactText: { marginLeft: 6, fontSize: 12, fontWeight: "bold", color: "#2563eb" },
  statusBox: { flexDirection: "row", alignItems: "center" },
  statusDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#60a5fa", marginRight: 6 },
  statusTextMini: { fontSize: 10, fontWeight: "bold", color: "#6b7280", textTransform: "uppercase" },

  listHeaderTitleBox: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", paddingHorizontal: 15, marginTop: 35 },
  listSubtitle: { fontSize: 10, fontWeight: "900", color: "#2563eb", letterSpacing: 1.5, marginBottom: 2 },
  listTitle: { fontSize: 24, fontWeight: "900", color: "#1f2937" },
  countBadge: { backgroundColor: "#fff", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: "#e5e7eb" },
  countBadgeText: { fontSize: 12, fontWeight: "bold", color: "#4b5563" },

  rowWrapper: { paddingHorizontal: 15, justifyContent: "space-between" },
  cardContainer: { width: (width - 45) / 2, backgroundColor: "#fff", marginBottom: 15, borderRadius: 16, overflow: "hidden", borderWidth: 1, borderColor: "#e5e7eb", elevation: 2 },
  cardBanner: { height: 80, position: "relative" },
  bannerImage: { width: "100%", height: "100%", resizeMode: "cover" },
  bannerOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.2)" },
  badgeStore: { position: "absolute", top: 8, right: 8, paddingHorizontal: 6, paddingVertical: 3, borderRadius: 12, shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 3, elevation: 3 },
  badgeStoreText: { color: "#fff", fontSize: 7, fontWeight: "900" },
  badgeDistance: { position: "absolute", top: 8, left: 8, backgroundColor: "rgba(37,99,235,0.9)", flexDirection: "row", alignItems: "center", paddingHorizontal: 6, paddingVertical: 3, borderRadius: 12 },
  badgeDistanceText: { color: "#fff", fontSize: 8, fontWeight: "bold", marginLeft: 4 },

  cardBody: { paddingHorizontal: 10, paddingBottom: 12, backgroundColor: "#fff" },
  avatarContainer: { position: "absolute", top: -25, left: 10 },
  avatarImage: { width: 50, height: 50, borderRadius: 12, borderWidth: 3, borderColor: "#fff", backgroundColor: "#fff" },
  avatarFallback: { width: 50, height: 50, borderRadius: 12, borderWidth: 3, borderColor: "#fff", justifyContent: "center", alignItems: "center" },
  avatarFallbackText: { color: "#fff", fontSize: 16, fontWeight: "900" },
  miniIconBox: { position: "absolute", bottom: -2, right: -2, width: 18, height: 18, borderRadius: 6, borderWidth: 2, borderColor: "#fff", justifyContent: "center", alignItems: "center" },

  textContainer: { marginTop: 30 },
  storeName: { fontSize: 13, fontWeight: "900", color: "#111827" },
  locationRow: { flexDirection: "row", alignItems: "center", marginTop: 2 },
  storeLocation: { fontSize: 9, fontWeight: "bold", color: "#6b7280", marginLeft: 4, textTransform: "uppercase", flexShrink: 1 },

  cardFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: "#f3f4f6" },
  footerLabel: { fontSize: 8, fontWeight: "bold", color: "#9ca3af", textTransform: "uppercase", letterSpacing: 0.5 },
  footerValue: { fontSize: 11, fontWeight: "900", color: "#1f2937", marginTop: 1 },
  arrowBox: { width: 26, height: 26, borderRadius: 8, justifyContent: "center", alignItems: "center" },

  emptyContainer: { alignItems: "center", justifyContent: "center", paddingVertical: 50, paddingHorizontal: 20 },
  emptyIconBox: { width: 80, height: 80, backgroundColor: "#f3f4f6", borderRadius: 20, justifyContent: "center", alignItems: "center", marginBottom: 15 },
  emptyTitle: { fontSize: 18, fontWeight: "900", color: "#1f2937", marginBottom: 8 },
  emptyDesc: { fontSize: 13, color: "#6b7280", textAlign: "center", lineHeight: 20 },
});