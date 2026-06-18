import api from "@/src/services/api";
import { FontAwesome5, Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function SearchScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  
  // State untuk menyimpan data dinamis
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [popularSearches, setPopularSearches] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadHistory();
    fetchDynamicData();
  }, []);

  const loadHistory = async () => {
    try {
      const savedHistory = await AsyncStorage.getItem("search_history");
      if (savedHistory) setHistory(JSON.parse(savedHistory));
    } catch (e) {
      console.log("Gagal load history", e);
    }
  };

  const saveHistory = async (keyword: string) => {
    if (!keyword.trim()) return;
    try {
      let newHistory = [keyword, ...history.filter(h => h !== keyword)];
      if (newHistory.length > 5) newHistory.pop(); 
      setHistory(newHistory);
      await AsyncStorage.setItem("search_history", JSON.stringify(newHistory));
    } catch (e) {
      console.log("Gagal save history", e);
    }
  };

  const clearHistory = async () => {
    setHistory([]);
    await AsyncStorage.removeItem("search_history");
  };

  // FUNGSI BARU: Mengambil Data Real dari API Landing
  const fetchDynamicData = async () => {
    setLoading(true);
    try {
      const res = await api.get("/landing-data"); 
      if (res.data && res.data.data) {
        const localProducts = res.data.data.products?.local || [];
        const nationalProducts = res.data.data.products?.national || [];

        // 1. Rekomendasi Area Anda (Ambil 6 produk lokal teratas)
        setRecommendations(localProducts.slice(0, 6)); 

        // 2. Pencarian Populer (Ambil 5 nama barang nasional terlaris)
        // Kita potong jadi maksimal 3 kata agar muat di dalam tombol bulatnya
        const popKeywords = nationalProducts.slice(0, 5).map((p: any) => {
           const words = p.nama_barang.split(" ");
           return words.slice(0, 3).join(" ");
        });
        
        // Pasang fallback kalau datanya kosong
        setPopularSearches(popKeywords.length > 0 ? popKeywords : ["Semen", "Besi Beton", "Cat Tembok", "Keramik", "Paku"]);
      }
    } catch (e) {
      console.log("Error fetch search dynamic data", e);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (keyword: string) => {
    if (!keyword.trim()) return;
    saveHistory(keyword);
    router.push(`/search-result?query=${encodeURIComponent(keyword)}`);
  };

  const renderRecommendationItem = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.recCard} 
      onPress={() => router.push(`/product-detail?id=${item.id}`)}
    >
      <View style={styles.recImgBox}>
        <Image source={{ uri: item.gambar_utama || "https://picsum.photos/200" }} style={styles.recImage} />
        <View style={styles.localBadgeIndicator}>
          <Text style={styles.localBadgeIndicatorText}>📍 Lokal</Text>
        </View>
      </View>
      <View style={styles.recBody}>
        <Text style={styles.recTitle} numberOfLines={2}>{item.nama_barang}</Text>
        <Text style={styles.recPrice}>Rp {parseFloat(item.harga).toLocaleString("id-ID")}</Text>
        <View style={styles.recFooter}>
          <Text style={styles.recSold}>Terjual {item.stok_terjual || 0}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* HEADER SEARCH BAR */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#ef4444" />
        </TouchableOpacity>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color="#9ca3af" style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { outlineStyle: 'none' } as any]}
            placeholder="Cari semen, besi, atau toko..."
            autoFocus={true} 
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={() => handleSearch(searchQuery)}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons name="close-circle" size={18} color="#d1d5db" />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity style={styles.searchBtnText} onPress={() => handleSearch(searchQuery)}>
          <Text style={styles.searchText}>Cari</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={[]} 
        keyExtractor={() => "dummy"}
        renderItem={null}
        ListHeaderComponent={
          <View style={styles.content}>
            
            {/* AUTO-SUGGEST SAAT NGETIK */}
            {searchQuery.length > 0 ? (
              <View style={styles.suggestionBox}>
                <TouchableOpacity style={styles.suggestionItem} onPress={() => handleSearch(searchQuery)}>
                  <Ionicons name="search" size={16} color="#6b7280" />
                  <Text style={styles.suggestionText}>
                    Cari <Text style={styles.highlightText}>"{searchQuery}"</Text> di Barang
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.suggestionItem} onPress={() => handleSearch(searchQuery)}>
                  <FontAwesome5 name="store" size={14} color="#6b7280" />
                  <Text style={styles.suggestionText}>
                    Cari <Text style={styles.highlightText}>"{searchQuery}"</Text> di Mitra Toko
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                {/* RIWAYAT PENCARIAN */}
                {history.length > 0 && (
                  <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                      <Text style={styles.sectionTitle}>Riwayat Pencarian</Text>
                      <TouchableOpacity onPress={clearHistory}>
                        <Text style={styles.deleteText}>Hapus</Text>
                      </TouchableOpacity>
                    </View>
                    <View style={styles.historyWrap}>
                      {history.map((item, index) => (
                        <TouchableOpacity key={index} style={styles.historyBadge} onPress={() => handleSearch(item)}>
                          <Text style={styles.historyBadgeText}>{item}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                )}

                {/* PENCARIAN POPULER DINAMIS (Dari Produk Nasional) */}
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Pencarian Populer</Text>
                  <View style={styles.historyWrap}>
                    {popularSearches.map((item, idx) => (
                      <TouchableOpacity key={idx} style={[styles.historyBadge, { backgroundColor: '#eff6ff', borderColor: '#bfdbfe' }]} onPress={() => handleSearch(item)}>
                        <Text style={[styles.historyBadgeText, { color: '#2563eb' }]}>{item}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* REKOMENDASI AREA ANDA (Dari Produk Lokal) */}
                <View style={[styles.section, { borderBottomWidth: 0 }]}>
                  <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionTitle, { color: '#ef4444' }]}>
                      <Ionicons name="location" size={16} color="#ef4444" /> Rekomendasi Area Anda
                    </Text>
                  </View>
                  
                  {loading ? (
                    <ActivityIndicator size="small" color="#ef4444" style={{ marginTop: 20 }} />
                  ) : recommendations.length > 0 ? (
                    <View style={styles.recGrid}>
                      {recommendations.map((item, index) => (
                        <View key={index} style={{ width: '48%', marginBottom: 15 }}>
                          {renderRecommendationItem({ item })}
                        </View>
                      ))}
                    </View>
                  ) : (
                    <Text style={{ color: '#9ca3af', fontSize: 12 }}>Tidak ada rekomendasi di area ini.</Text>
                  )}
                </View>
              </>
            )}
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 15, paddingVertical: 10, borderBottomWidth: 1, borderColor: "#f3f4f6" },
  backBtn: { marginRight: 10 },
  searchBox: { flex: 1, flexDirection: "row", alignItems: "center", backgroundColor: "#f3f4f6", borderRadius: 8, paddingHorizontal: 10, height: 40, borderWidth: 1, borderColor: "#e5e7eb" },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, color: "#1f2937" },
  searchBtnText: { marginLeft: 15 },
  searchText: { color: "#2563eb", fontWeight: "bold", fontSize: 14 },
  
  content: { padding: 15 },
  
  suggestionBox: { backgroundColor: "#fff" },
  suggestionItem: { flexDirection: "row", alignItems: "center", paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  suggestionText: { marginLeft: 12, fontSize: 14, color: "#4b5563" },
  highlightText: { color: "#2563eb", fontWeight: "bold" },

  section: { marginBottom: 25, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { fontSize: 15, fontWeight: "bold", color: "#1f2937" },
  deleteText: { fontSize: 12, color: "#9ca3af", fontWeight: "bold" },
  
  historyWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  historyBadge: { backgroundColor: "#f3f4f6", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, borderWidth: 1, borderColor: "#e5e7eb" },
  historyBadgeText: { fontSize: 12, color: "#4b5563" },

  recGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  recCard: { backgroundColor: "#fff", borderRadius: 8, overflow: "hidden", borderWidth: 1, borderColor: "#e5e7eb", elevation: 1 },
  recImgBox: { width: "100%", aspectRatio: 1, position: "relative" },
  recImage: { width: "100%", height: "100%", resizeMode: "cover" },
  localBadgeIndicator: { position: "absolute", bottom: 6, left: 6, backgroundColor: "rgba(37,99,235,0.9)", paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6 },
  localBadgeIndicatorText: { color: "#fff", fontSize: 7, fontWeight: "800" },
  recBody: { padding: 8 },
  recTitle: { fontSize: 12, color: "#1f2937", lineHeight: 16, minHeight: 32 },
  recPrice: { fontSize: 14, fontWeight: "800", color: "#ea580c", marginTop: 4 },
  recFooter: { flexDirection: "row", marginTop: 8 },
  recSold: { fontSize: 10, color: "#9ca3af", fontWeight: "500" }
});