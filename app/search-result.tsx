import api from "@/src/services/api";
import { Ionicons, FontAwesome5 } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  FlatList,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

export default function SearchResultScreen() {
  const router = useRouter();
  const { query } = useLocalSearchParams(); 
  
  const [allResults, setAllResults] = useState<any[]>([]); 
  const [results, setResults] = useState<any[]>([]);       
  const [categories, setCategories] = useState<any[]>([]); 
  
  const [loading, setLoading] = useState(true);
  const [showFilter, setShowFilter] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");

  // RAHASIA ANIMASI SLIDE KUSTOM
  const slideAnim = useRef(new Animated.Value(height)).current;

  const openFilterModal = () => {
    setShowFilter(true);
    Animated.spring(slideAnim, {
      toValue: 0,
      useNativeDriver: true,
      bounciness: 0, // Dibuat 0 agar tidak memantul seperti per
      speed: 14
    }).start();
  };

  const closeFilterModal = () => {
    Animated.timing(slideAnim, {
      toValue: height,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      setShowFilter(false); // Sembunyikan modal setelah animasi turun selesai
    });
  };

  useEffect(() => {
    if (query) {
      fetchSearchResults();
    }
  }, [query]);

  const fetchSearchResults = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/products?search=${query}`);
      
      if (res.data) {
        const productData = res.data.data?.products || res.data.data || [];
        const categoryData = res.data.data?.categories || [];
        
        const formattedProducts = Array.isArray(productData) ? productData : [];
        
        setAllResults(formattedProducts);
        setResults(formattedProducts); 
        setCategories(Array.isArray(categoryData) ? categoryData : []);
      }
    } catch (error) {
      console.log("Error fetching search results:", error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilter = (kategori: string) => {
    setSelectedCategory(kategori);
    closeFilterModal(); // Gunakan fungsi animasi tutup

    if (kategori === "Semua") {
      setResults(allResults); 
    } else {
      const filtered = allResults.filter((item) => item.kategori === kategori);
      setResults(filtered);
    }
  };

  const renderProductCard = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.cardContainer} 
      onPress={() => router.push(`/product-detail?id=${item.id}`)}
    >
      <View style={styles.imgBox}>
        <Image source={{ uri: item.gambar_utama || "https://picsum.photos/200" }} style={styles.productImg} />
      </View>
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={2}>{item.nama_barang}</Text>
        <Text style={styles.productPrice}>Rp {parseFloat(item.harga).toLocaleString("id-ID")}</Text>
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={12} color="#f59e0b" />
          <Text style={styles.soldText}> 4.9 | {item.terjual || Math.floor(Math.random() * 100)} Terjual</Text>
        </View>
        <View style={styles.storeTag}>
          <Ionicons name="business" size={11} color="#6b7280" />
          <Text style={styles.storeText} numberOfLines={1}>{item.nama_toko || "Toko Mitra"}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <View style={styles.headerTitleBox}>
          <Text style={styles.headerTitle}>Hasil Pencarian</Text>
          <Text style={styles.headerSubtitle}>Mencari: "{query}"</Text>
        </View>
        
        <TouchableOpacity 
          style={[styles.filterBtn, selectedCategory !== "Semua" && styles.filterBtnActive]} 
          onPress={openFilterModal} // Panggil fungsi animasi buka
        >
          <Ionicons name="options-outline" size={20} color={selectedCategory !== "Semua" ? "#fff" : "#2563eb"} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#2563eb" />
          <Text style={styles.loadingText}>Mencari di seluruh mitra...</Text>
        </View>
      ) : (
        <FlatList
          data={results}
          numColumns={2}
          keyExtractor={(item, index) => item.id ? item.id.toString() : index.toString()}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.rowWrapper}
          renderItem={renderProductCard}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconBox}>
                <FontAwesome5 name="box-open" size={40} color="#cbd5e1" />
              </View>
              <Text style={styles.emptyTitle}>Produk Tidak Ditemukan</Text>
              <Text style={styles.emptyDesc}>
                {selectedCategory !== "Semua" 
                  ? `Tidak ada produk dengan kategori "${selectedCategory}".` 
                  : `Maaf, tidak ada produk atau toko yang cocok dengan kata kunci "${query}".`}
              </Text>
              {selectedCategory !== "Semua" && (
                <TouchableOpacity style={styles.resetFilterBtn} onPress={() => applyFilter("Semua")}>
                  <Text style={styles.resetFilterText}>Hapus Filter</Text>
                </TouchableOpacity>
              )}
            </View>
          }
        />
      )}

      {/* MODAL BOTTOM SHEET (Tipe animasi diubah jadi "fade") */}
      <Modal
        visible={showFilter}
        animationType="fade" // Background hitam akan memudar masuk secara statis
        transparent={true}
        onRequestClose={closeFilterModal}
      >
        <View style={styles.modalOverlay}>
          {/* Area kosong yang bisa di-klik untuk menutup modal */}
          <TouchableOpacity 
            style={StyleSheet.absoluteFill} 
            onPress={closeFilterModal} 
            activeOpacity={1} 
          />

          {/* Kotak putih yang dianimasikan secara mandiri dari bawah */}
          <Animated.View style={[styles.modalContent, { transform: [{ translateY: slideAnim }] }]}>
            
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter Kategori</Text>
              <TouchableOpacity onPress={closeFilterModal} style={styles.closeBtn}>
                <Ionicons name="close" size={24} color="#1f2937" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              <TouchableOpacity 
                style={[styles.filterItem, selectedCategory === "Semua" && styles.filterItemActive]} 
                onPress={() => applyFilter("Semua")}
              >
                <Text style={[styles.filterText, selectedCategory === "Semua" && styles.filterTextActive]}>
                  Tampilkan Semua
                </Text>
                {selectedCategory === "Semua" && <Ionicons name="checkmark-circle" size={20} color="#2563eb" />}
              </TouchableOpacity>

              {categories.map((cat, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={[styles.filterItem, selectedCategory === cat.nama_kategori && styles.filterItemActive]} 
                  onPress={() => applyFilter(cat.nama_kategori)}
                >
                  <Text style={[styles.filterText, selectedCategory === cat.nama_kategori && styles.filterTextActive]}>
                    {cat.nama_kategori}
                  </Text>
                  {selectedCategory === cat.nama_kategori && <Ionicons name="checkmark-circle" size={20} color="#2563eb" />}
                </TouchableOpacity>
              ))}
            </ScrollView>
            
          </Animated.View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f8fafc" },
  header: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", paddingHorizontal: 15, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#e5e7eb", elevation: 2 },
  backBtn: { padding: 5, marginRight: 10 },
  headerTitleBox: { flex: 1 },
  headerTitle: { fontSize: 16, fontWeight: "bold", color: "#1f2937" },
  headerSubtitle: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  filterBtn: { padding: 8, backgroundColor: "#eff6ff", borderRadius: 8, borderWidth: 1, borderColor: "#bfdbfe" },
  filterBtnActive: { backgroundColor: "#2563eb", borderColor: "#2563eb" },
  
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { marginTop: 10, color: "#6b7280", fontWeight: "600" },
  
  listContent: { paddingVertical: 15 },
  rowWrapper: { paddingHorizontal: 15, justifyContent: "space-between" },
  
  cardContainer: { width: (width - 45) / 2, backgroundColor: "#fff", borderRadius: 12, marginBottom: 15, overflow: "hidden", borderWidth: 1, borderColor: "#e5e7eb", elevation: 1 },
  imgBox: { width: "100%", aspectRatio: 1, backgroundColor: "#f3f4f6" },
  productImg: { width: "100%", height: "100%", resizeMode: "cover" },
  productInfo: { padding: 10 },
  productName: { fontSize: 12, fontWeight: "600", color: "#374151", lineHeight: 16, minHeight: 32 },
  productPrice: { fontSize: 15, fontWeight: "800", color: "#ea580c", marginTop: 6 },
  ratingRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  soldText: { fontSize: 10, color: "#6b7280", fontWeight: "500" },
  storeTag: { flexDirection: "row", alignItems: "center", marginTop: 8, paddingTop: 6, borderTopWidth: 1, borderTopColor: "#f3f4f6" },
  storeText: { fontSize: 10, color: "#6b7280", fontWeight: "700", marginLeft: 4, flexShrink: 1 },

  emptyContainer: { alignItems: "center", justifyContent: "center", paddingVertical: 60, paddingHorizontal: 20 },
  emptyIconBox: { width: 80, height: 80, backgroundColor: "#f1f5f9", borderRadius: 40, justifyContent: "center", alignItems: "center", marginBottom: 15 },
  emptyTitle: { fontSize: 18, fontWeight: "bold", color: "#1e293b", marginBottom: 8 },
  emptyDesc: { fontSize: 13, color: "#64748b", textAlign: "center", lineHeight: 20 },
  resetFilterBtn: { marginTop: 15, paddingHorizontal: 20, paddingVertical: 10, backgroundColor: "#eff6ff", borderRadius: 8, borderWidth: 1, borderColor: "#bfdbfe" },
  resetFilterText: { color: "#2563eb", fontWeight: "bold" },

  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" },
  modalContent: { backgroundColor: "#fff", borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: height * 0.7, paddingBottom: 20, elevation: 10 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: "#f1f5f9" },
  modalTitle: { fontSize: 18, fontWeight: "900", color: "#1e293b" },
  closeBtn: { padding: 4 },
  modalBody: { paddingHorizontal: 20, paddingVertical: 10 },
  filterItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#f8fafc" },
  filterItemActive: { backgroundColor: "#eff6ff", borderRadius: 10, paddingHorizontal: 12, borderBottomWidth: 0, marginVertical: 4 },
  filterText: { fontSize: 15, color: "#475569", fontWeight: "500" },
  filterTextActive: { color: "#2563eb", fontWeight: "bold" },
});