import api from "@/src/services/api";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router"; // <-- TAMBAHAN DI SINI
import React, { useEffect, useState, useMemo } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function ProductsScreen() {
  const router = useRouter();
  
  // 1. TANGKAP DATA DARI HALAMAN HOME
  const params = useLocalSearchParams();
  const initialCategory = params.category_name ? String(params.category_name) : "Semua";

  // State Data Server
  const [products, setProducts] = useState<any[]>([]);
  const [categoriesData, setCategoriesData] = useState<any[]>([{ name: "Semua", sub: [] }]);
  const [loading, setLoading] = useState(true);
  
  // State Filter & Sortir
  const [activeSort, setActiveSort] = useState("Terkait");
  const [priceOrder, setPriceOrder] = useState<"asc" | "desc">("asc");
  
  // 2. SET KATEGORI AKTIF SESUAI LEMPARAN DARI HOME
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [activeSubCategory, setActiveSubCategory] = useState("Semua");

  const sortOptions = ["Terkait", "Terbaru", "Terlaris", "Harga"];

  // 3. JIKA PARAMETER BERUBAH (USER KLIK KATEGORI LAIN DARI HOME), UPDATE STATE
  useEffect(() => {
    if (params.category_name) {
      setActiveCategory(String(params.category_name));
      setActiveSubCategory("Semua"); // Reset sub kategori
    }
  }, [params.category_name]);

  const fetchProductsAndCategories = async () => {
    try {
      const res = await api.get("/products"); 
      
      if (res.data && res.data.status === "success") {
        const serverData = res.data.data;

        if (serverData.products) {
          setProducts(serverData.products);
        }

        if (serverData.categories) {
          const apiCategories = serverData.categories.map((c: any) => {
            const subs = c.subKategori || c.sub_kategori || [];
            return {
              name: c.nama_kategori,
              sub: subs.length > 0 ? ["Semua", ...subs.map((s: any) => s.nama_kategori)] : []
            };
          });
          
          setCategoriesData([{ name: "Semua", sub: [] }, ...apiCategories]);
        }
      } else if (res.data && res.data.status === "error") {
         console.log("CCTV BACKEND:", res.data.message);
      }
    } catch (error: any) {
      const pesanError = error.response?.data?.message || error.message;
      console.log("CCTV AXIOS:", pesanError);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductsAndCategories();
  }, []);

  const rawData = products.length > 0 ? products : [
    { id: 1, nama_barang: "Semen Tiga Roda 40kg", harga: 55000, gambar_utama: "https://picsum.photos/id/21/200/200", nama_toko: "TK Makmur Subang", kategori: "Bahan Bangunan", sub_kategori: "Semen", stok_terjual: 150 },
    { id: 2, nama_barang: "Baja Ringan C75", harga: 79000, gambar_utama: "https://picsum.photos/id/22/200/200", nama_toko: "QISAStoree666", kategori: "Bahan Bangunan", sub_kategori: "Besi Baja", stok_terjual: 320 },
    { id: 3, nama_barang: "Besi Beton Polos 8mm", harga: 45000, gambar_utama: "https://picsum.photos/id/23/200/200", nama_toko: "Toko Baja Jaya", kategori: "Bahan Bangunan", sub_kategori: "Besi Baja", stok_terjual: 85 },
  ];

  const filteredAndSortedProducts = useMemo(() => {
    let result = [...rawData];

    if (activeCategory !== "Semua") {
      result = result.filter(p => p.kategori === activeCategory);
    }

    if (activeCategory !== "Semua" && activeSubCategory !== "Semua") {
      result = result.filter(p => p.sub_kategori === activeSubCategory);
    }

    if (activeSort === "Terbaru") {
      result.sort((a, b) => b.id - a.id); 
    } else if (activeSort === "Terlaris") {
      result.sort((a, b) => (b.stok_terjual || 0) - (a.stok_terjual || 0));
    } else if (activeSort === "Harga") {
      if (priceOrder === "asc") {
        result.sort((a, b) => parseFloat(a.harga) - parseFloat(b.harga)); 
      } else {
        result.sort((a, b) => parseFloat(b.harga) - parseFloat(a.harga)); 
      }
    }

    return result;
  }, [rawData, activeCategory, activeSubCategory, activeSort, priceOrder]);

  const handleSortPress = (option: string) => {
    if (option === "Harga") {
      if (activeSort === "Harga") {
        setPriceOrder(priceOrder === "asc" ? "desc" : "asc"); 
      } else {
        setActiveSort("Harga");
        setPriceOrder("asc");
      }
    } else {
      setActiveSort(option);
    }
  };

  const handleCategoryPress = (catName: string) => {
    setActiveCategory(catName);
    setActiveSubCategory("Semua");
  };

  const activeSubCategoryList = categoriesData.find(c => c.name === activeCategory)?.sub || [];

  const renderProductCard = ({ item }: { item: any }) => {
    const imageUrl = item.gambar_utama && item.gambar_utama.startsWith("http") 
      ? item.gambar_utama 
      : "https://picsum.photos/200";

    return (
      <TouchableOpacity 
        style={styles.productCard}
        onPress={() => router.push(`/product-detail?id=${item.id}`)}
      >
        <Image 
          source={{ uri: imageUrl }} 
          style={styles.productImage} 
        />
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={2}>
            {item.nama_barang}
          </Text>
          <Text style={styles.productPrice}>
            Rp {parseFloat(item.harga).toLocaleString("id-ID")}
          </Text>
          <View style={styles.productFooter}>
            <View style={styles.storeTag}>
              <Ionicons name="location-outline" size={10} color="#666" />
              <Text style={styles.storeText} numberOfLines={1}>
                {item.nama_toko || "Mitra Toko"}
              </Text>
            </View>
            <Text style={styles.soldText}>{item.stok_terjual || 0} Terjual</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1e293b" />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.searchContainer}
          activeOpacity={0.9}
          onPress={() => router.push("/search")}
        >
          <Ionicons name="search" size={18} color="#94a3b8" style={styles.searchIcon} />
          <Text style={{ flex: 1, fontSize: 13, color: "#94a3b8" }}>
            Cari semen, baja, cat...
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.headerIcon} onPress={() => router.push("/cart")}>
          <Ionicons name="cart-outline" size={26} color="#1e293b" />
        </TouchableOpacity>
      </View>

      <View style={styles.filterSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
          {categoriesData.map((cat) => (
            <TouchableOpacity 
              key={cat.name} 
              style={[styles.pillBtn, activeCategory === cat.name && styles.pillBtnActive]}
              onPress={() => handleCategoryPress(cat.name)}
            >
              <Text style={[styles.pillText, activeCategory === cat.name && styles.pillTextActive]}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {activeCategory !== "Semua" && activeSubCategoryList.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.subCategoryScroll}>
            {activeSubCategoryList.map((sub: string) => (
              <TouchableOpacity 
                key={sub} 
                style={[styles.subPillBtn, activeSubCategory === sub && styles.subPillBtnActive]}
                onPress={() => setActiveSubCategory(sub)}
              >
                <Text style={[styles.subPillText, activeSubCategory === sub && styles.subPillTextActive]}>
                  {sub}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>

      <View style={styles.sortContainer}>
        {sortOptions.map((option) => (
          <TouchableOpacity
            key={option}
            style={[styles.sortTab, activeSort === option && styles.sortTabActive]}
            onPress={() => handleSortPress(option)}
          >
            <Text style={[styles.sortText, activeSort === option && styles.sortTextActive]}>
              {option}
            </Text>
            {option === "Harga" && (
              <Ionicons 
                name={activeSort === "Harga" && priceOrder === "desc" ? "caret-down" : "caret-up"} 
                size={12} 
                color={activeSort === option ? "#2563eb" : "#94a3b8"} 
                style={{ marginLeft: 4 }} 
              />
            )}
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#2563eb" />
        </View>
      ) : (
        <FlatList
          data={filteredAndSortedProducts}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2} 
          contentContainerStyle={styles.listContainer}
          columnWrapperStyle={styles.columnWrapper} 
          showsVerticalScrollIndicator={false}
          renderItem={renderProductCard}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', marginTop: 50 }}>
              <Ionicons name="cube-outline" size={60} color="#cbd5e1" />
              <Text style={{ color: '#64748b', marginTop: 10, fontWeight: '500' }}>Produk tidak ditemukan.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#ffffff" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  header: { backgroundColor: "#ffffff", flexDirection: "row", alignItems: "center", paddingHorizontal: 15, paddingVertical: 10 },
  backButton: { marginRight: 10 },
  searchContainer: { flex: 1, flexDirection: "row", backgroundColor: "#f1f5f9", borderRadius: 8, alignItems: "center", paddingHorizontal: 10, height: 40, marginRight: 12 },
  searchIcon: { marginRight: 8 },
  headerIcon: { position: "relative", marginRight: 5 },

  filterSection: { backgroundColor: "#ffffff", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#f1f5f9" },
  categoryScroll: { paddingHorizontal: 15, alignItems: "center" },
  subCategoryScroll: { paddingHorizontal: 15, paddingTop: 10, alignItems: "center" },
  
  pillBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: "#f1f5f9", marginRight: 8, borderWidth: 1, borderColor: "transparent" },
  pillBtnActive: { backgroundColor: "#eff6ff", borderColor: "#bfdbfe" },
  pillText: { fontSize: 12, color: "#475569", fontWeight: "600" },
  pillTextActive: { color: "#2563eb", fontWeight: "bold" },

  subPillBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 15, backgroundColor: "#ffffff", marginRight: 8, borderWidth: 1, borderColor: "#e2e8f0" },
  subPillBtnActive: { backgroundColor: "#1e293b", borderColor: "#1e293b" },
  subPillText: { fontSize: 11, color: "#64748b", fontWeight: "500" },
  subPillTextActive: { color: "#ffffff", fontWeight: "600" },

  sortContainer: { flexDirection: "row", backgroundColor: "#ffffff", borderBottomWidth: 1, borderBottomColor: "#e5e7eb", elevation: 2, shadowColor: "#000", shadowOpacity: 0.05, shadowOffset: { width: 0, height: 2 }, shadowRadius: 3, zIndex: 5 },
  sortTab: { flex: 1, flexDirection: "row", justifyContent: "center", alignItems: "center", paddingVertical: 14, borderBottomWidth: 2, borderBottomColor: "transparent" },
  sortTabActive: { borderBottomColor: "#2563eb" },
  sortText: { fontSize: 12, color: "#64748b", fontWeight: "600" },
  sortTextActive: { color: "#2563eb", fontWeight: "bold" },

  listContainer: { padding: 15, backgroundColor: "#f8fafc", paddingBottom: 30 },
  columnWrapper: { justifyContent: "space-between" },

  productCard: { width: (width - 45) / 2, backgroundColor: "#ffffff", borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: "#f1f5f9", overflow: "hidden", elevation: 1, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 3 },
  productImage: { width: "100%", aspectRatio: 1, backgroundColor: "#f8fafc" },
  productInfo: { padding: 10 },
  productName: { fontSize: 12, color: "#334155", lineHeight: 18, height: 36, fontWeight: "500" },
  productPrice: { fontSize: 15, fontWeight: "800", color: "#ea580c", marginTop: 6 },
  productFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 10, borderTopWidth: 1, borderTopColor: "#f8fafc", paddingTop: 8 },
  storeTag: { flexDirection: "row", alignItems: "center", flex: 1, marginRight: 5 },
  storeText: { fontSize: 10, color: "#94a3b8", marginLeft: 4, flexShrink: 1, fontWeight: "600" },
  soldText: { fontSize: 9, color: "#64748b", fontWeight: "600" },
});