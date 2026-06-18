import api from "@/src/services/api";
import { FontAwesome5, Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter, useFocusEffect } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  const router = useRouter();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [cartCount, setCartCount] = useState(0); 
  
  const [timeLeft, setTimeLeft] = useState({ hours: "00", minutes: "00", seconds: "00" });
  const [activeBanner, setActiveBanner] = useState(0);
  const bannerRef = useRef<FlatList>(null);
  
  // Kunci lebar slider gambar di kanan
  const SLIDER_WIDTH = 130;

  const checkAuthStatus = async () => {
    const token = await AsyncStorage.getItem("userToken");
    setIsLoggedIn(!!token);
  };

  const loadCartCount = async () => {
    try {
      const cartData = await AsyncStorage.getItem("pota_cart");
      if (cartData) {
        const cart = JSON.parse(cartData);
        const total = cart.reduce((sum: number, item: any) => sum + item.qty, 0);
        setCartCount(total);
      } else {
        setCartCount(0);
      }
    } catch (error) {
      setCartCount(0);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      checkAuthStatus();
      loadCartCount();
    }, [])
  );

  const fetchLandingData = async () => {
    try {
      const res = await api.get("/landing-data");
      if (res.data && res.data.status === "success") {
        setData(res.data.data);
      } else {
        setData(res.data);
      }
    } catch (e: any) {
      console.error("API Error Detail:", e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const targetDate = new Date();
    targetDate.setHours(23, 59, 59, 999);
    const targetTime = targetDate.getTime();

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetTime - now;

      if (distance < 0) {
        clearInterval(interval);
        return;
      }

      setTimeLeft({
        hours: String(Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))).padStart(2, "0"),
        minutes: String(Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, "0"),
        seconds: String(Math.floor((distance % (1000 * 60)) / 1000)).padStart(2, "0"),
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetchLandingData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    checkAuthStatus();
    loadCartCount();
    fetchLandingData();
  };

  const handleProtectedNavigation = (route: string) => {
    if (!isLoggedIn) {
      Alert.alert("Akses Ditolak", "Silakan login terlebih dahulu.", [
        { text: "Batal", style: "cancel" },
        { text: "Login", onPress: () => router.push("/(auth)/login") }
      ]);
    } else {
      router.push(route as any);
    }
  };

  const handleScroll = (event: any) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const currentIndex = Math.round(scrollPosition / SLIDER_WIDTH);
    if (currentIndex !== activeBanner) {
      setActiveBanner(currentIndex);
    }
  };

  if (loading)
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={{ marginTop: 10, color: "#2563eb", fontWeight: "bold" }}>Membangun Pondasi...</Text>
      </View>
    );

  // =========================================================
  // LOGIKA PEMBASMI SLIDE LAMA & PENYIAPAN MULTI-SLIDER ADMIN
  // =========================================================
  const rawBanners = data?.banners ? (Array.isArray(data.banners) ? data.banners : Object.values(data.banners)) : [];
  
  // Filter HANYA ambil data yang punya URL gambar beneran, abaikan format text banner lama
  const seenUrls = new Set();
  const cleanBanners = rawBanners.filter((item: any) => {
    const url = item?.img || item?.image || item?.gambar || item?.url || "";
    const isValid = typeof url === "string" && url.length > 10 && (url.includes("http") || url.startsWith("/"));
    
    if (isValid && !seenUrls.has(url)) {
      seenUrls.add(url);
      return true;
    }
    return false;
  });

  // Jika admin belum upload foto atau data API kosong, pakai foto default Unsplash
  const defaultBanners = [{ img: "https://images.unsplash.com/photo-1541888087425-ce81dfc46f6f?q=80&w=1000" }];
  const bannerData = cleanBanners.length > 0 ? cleanBanners : defaultBanners;

  const categories = data?.categories || [];
  const flashSaleProducts = data?.flashSaleProducts || data?.flash_sales || [];
  const globalStores = data?.stores?.global_list || [];
  const nearbyStores = data?.stores?.nearby_list || [];
  const nationalProducts = data?.products?.national || [];
  const localProducts = data?.products?.local || [];

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      
      {/* HEADER MARKETPLACE */}
      <View style={styles.headerMarketplace}>
        <TouchableOpacity style={styles.searchContainer} activeOpacity={0.9} onPress={() => router.push("/search")}>
          <Ionicons name="search" size={18} color="#94a3b8" style={styles.searchIcon} />
          <Text style={{ flex: 1, fontSize: 13, color: "#94a3b8" }}>Cari semen, baja ringan, vendor...</Text>
        </TouchableOpacity>
        
        {isLoggedIn ? (
          <View style={styles.headerActionRow}>
            <TouchableOpacity style={styles.headerIcon} onPress={() => handleProtectedNavigation("/cart")}>
              <Ionicons name="cart-outline" size={26} color="#1e293b" />
              {cartCount > 0 ? (
                <View style={styles.badge}><Text style={styles.badgeText}>{cartCount}</Text></View>
              ) : null}
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerIcon} onPress={() => handleProtectedNavigation("/chat")}>
              <Ionicons name="chatbubbles-outline" size={24} color="#1e293b" />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={styles.loginHeaderBtn} onPress={() => router.push("/(auth)/login")}>
            <Text style={styles.loginHeaderBtnText}>Masuk</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        style={styles.mainScroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#2563eb" />}
      >
        
        {/* ============================================================ */}
        {/* HERO BANNER KIRI KANAN (PERMANEN TEXT KIRI, SLIDER ADMIN KANAN) */}
        {/* ============================================================ */}
        <View style={styles.heroFrame}>
          
          {/* KOLOM KIRI: Teks Permanen */}
          <View style={styles.heroTextSection}>
            <View style={styles.webBadge}>
              <View style={styles.webBadgeDot} />
              <Text style={styles.webBadgeText}>SISTEM AKTIF</Text>
            </View>
            <Text style={styles.heroTitleText}>Pusat Belanja Material Seluruh Indonesia</Text>
            <Text style={styles.heroDescText}>Temukan ribuan supplier material terpercaya.</Text>
            
            {/* Tombol Eksplorasi (Sesuai Desain Lama Kamu) */}
            <TouchableOpacity style={styles.exploreBtn} onPress={() => router.push("/(tabs)/products")}>
              <Ionicons name="layers" size={12} color="#fff" />
              <Text style={styles.exploreBtnText}>Eksplorasi Katalog</Text>
            </TouchableOpacity>
          </View>

          {/* KOLOM KANAN: Slider Gambar Dinamis Admin */}
          <View style={styles.heroSliderSection}>
            <FlatList
              ref={bannerRef}
              data={bannerData}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              keyExtractor={(_, index) => index.toString()}
              onScroll={handleScroll}
              scrollEventThrottle={16}
              snapToInterval={SLIDER_WIDTH}
              decelerationRate="fast"
              renderItem={({ item }) => {
                let imageUrl = item.img || item.image || item.gambar || item.url;
                if (imageUrl.startsWith("/")) imageUrl = `https://pondasikita.com${imageUrl}`;
                
                return (
                  <View style={{ width: SLIDER_WIDTH, height: 125 }}>
                    <Image source={{ uri: imageUrl }} style={styles.heroSlideImg} />
                  </View>
                );
              }}
            />
            
            {/* Titik Pagination (Hanya muncul jika admin upload lebih dari 1 foto) */}
            {bannerData.length > 1 && (
              <View style={styles.paginationContainerOuter}>
                {bannerData.map((_: any, index: number) => (
                  <View key={index} style={[styles.dot, activeBanner === index ? styles.activeDot : styles.inactiveDot]} />
                ))}
              </View>
            )}
          </View>
          
        </View>

        {/* ========================================== */}
        {/* KATEGORI UTAMA */}
        {/* ========================================== */}
        {categories.length > 0 ? (
          <View style={styles.categorySection}>
            <View style={styles.sectionHeaderCenter}>
              <Text style={styles.sectionSubtitleCenter}>DIREKTORI MATERIAL</Text>
              <Text style={styles.sectionTitleCenter}>Kategori Utama</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 10, paddingBottom: 10 }}>
              <View style={styles.categoryGrid}>
                {categories.map((cat: any) => (
                  <TouchableOpacity 
                    key={cat.id} 
                    style={styles.categoryItem} 
                    onPress={() => router.push({
                      pathname: "/products",
                      params: { category_id: cat.id, category_name: cat.nama_kategori }
                    })}
                  >
                    <View style={styles.categoryIconCircle}>
                      <FontAwesome5 name={cat.icon_class ? cat.icon_class.replace("fas fa-", "") : "tools"} size={22} color="#2563eb" />
                    </View>
                    <Text style={styles.categoryName} numberOfLines={2}>{cat.nama_kategori}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        ) : null}

        {/* AI BANNER */}
        <TouchableOpacity style={styles.aiBannerContainer} onPress={() => handleProtectedNavigation("/chat")}>
          <View style={styles.aiBannerContent}>
            <View style={styles.aiBadge}><Text style={styles.aiBadgeText}>⚡ MANDOR POTA AI</Text></View>
            <Text style={styles.aiTitle}>Asisten Proyek Cerdas 24 Jam</Text>
            <Text style={styles.aiDesc}>Hitung rincian estimasi RAB proyek konstruksi & temukan harga supplier tangan pertama terarah.</Text>
          </View>
          <View style={styles.aiIconBox}>
            <FontAwesome5 name="robot" size={28} color="#fff" />
          </View>
        </TouchableOpacity>

        {/* FLASH SALE */}
        {flashSaleProducts.length > 0 ? (
          <View style={styles.flashSaleContainer}>
            <View style={styles.flashSaleHeader}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View style={styles.fsIndicatorFlash}>
                  <Ionicons name="flash" size={16} color="#ea580c" />
                </View>
                <View style={{ marginLeft: 8 }}>
                  <Text style={styles.flashSaleTitle}>KAGET DISKON LOKAL</Text>
                  <Text style={styles.flashSaleSubtitle}>Spesial material area konstruksi sekitar</Text>
                </View>
              </View>
              <View style={styles.timerContainer}>
                <View style={styles.timerBox}><Text style={styles.timerText}>{timeLeft.hours}</Text></View>
                <Text style={styles.timerColon}>:</Text>
                <View style={styles.timerBox}><Text style={styles.timerText}>{timeLeft.minutes}</Text></View>
                <Text style={styles.timerColon}>:</Text>
                <View style={styles.timerBox}><Text style={styles.timerText}>{timeLeft.seconds}</Text></View>
              </View>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.flashSaleScrollContent}>
              {flashSaleProducts.map((product: any) => {
                const basePrice = parseFloat(product.harga || 0);
                const discPrice = parseFloat(product.harga_flash_sale || basePrice * 0.8);
                const discountPercentage = basePrice > 0 ? Math.round(((basePrice - discPrice) / basePrice) * 100) : 20;
                const soldQty = product.stok_terjual || 12;
                const totalFsStok = product.stok_flash_sale || 100;
                const progressFill = Math.min((soldQty / totalFsStok) * 100, 100);

                return (
                  <TouchableOpacity key={product.id} style={styles.flashSaleCard} onPress={() => router.push(`/product-detail?id=${product.id}`)}>
                    <View style={styles.fsImgBox}>
                      <Image source={{ uri: product.gambar_utama || "https://picsum.photos/200/200" }} style={styles.flashSaleImage} />
                      <View style={styles.discountBadge}>
                        <Text style={styles.discountBadgeText}>-{discountPercentage}%</Text>
                      </View>
                    </View>
                    <Text style={styles.fsItemName} numberOfLines={1}>{product.nama_barang}</Text>
                    <Text style={styles.flashSalePrice}>Rp {discPrice.toLocaleString("id-ID")}</Text>
                    <Text style={styles.fsCorePrice}>Rp {basePrice.toLocaleString("id-ID")}</Text>
                    <View style={styles.progressBarContainer}>
                      <View style={[styles.progressBarFill, { width: `${progressFill}%` }]} />
                      <Text style={styles.progressText}>TERJUAL {soldQty}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        ) : null}

        {/* GLOBAL STORES */}
        {globalStores.length > 0 ? (
          <View style={styles.storeSection}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <View style={styles.accentLineBlue} />
                <View>
                  <Text style={styles.sectionSubtitle}>PARTNER RESMI NASIONAL</Text>
                  <Text style={styles.sectionTitle}>Mitra Toko Terpopuler</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => router.push("/stores")} style={styles.seeAllAction}>
                <Text style={styles.seeAllText}>Semua Mitra</Text>
                <Ionicons name="chevron-forward" size={14} color="#2563eb" />
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 15, paddingBottom: 5 }}>
              {globalStores.map((store: any) => {
                const isOfficial = store.tier_toko === 'official_store';
                const isPro = store.tier_toko === 'power_merchant' || store.tier_toko === 'pro_merchant';
                const tierColor = isOfficial ? '#a855f7' : isPro ? '#10b981' : '#2563eb';
                const tierLabel = isOfficial ? 'OFFICIAL' : isPro ? 'PRO' : 'VERIFIED';

                return (
                  <TouchableOpacity key={store.id} style={styles.storeCard} onPress={() => router.push(`/store-detail?slug=${store.slug}`)}>
                    <View style={[styles.storeCardTop, { backgroundColor: tierColor }]} />
                    <View style={styles.storeBadgeRow}>
                      <View style={[styles.storeFloatingTierBadge, { backgroundColor: tierColor }]}>
                        <Text style={styles.storeFloatingTierText}>{tierLabel}</Text>
                      </View>
                    </View>
                    <View style={styles.storeAvatarContainer}>
                      {store.logo_toko ? (
                        <Image source={{ uri: store.logo_toko }} style={styles.storeAvatarImageReal} />
                      ) : (
                        <View style={[styles.storeAvatar, { backgroundColor: store.color || "#1f2937" }]}>
                          <Text style={styles.storeAvatarText}>{store.initials || "TK"}</Text>
                        </View>
                      )}
                    </View>
                    <View style={styles.storeInfoContainer}>
                      <Text style={styles.storeNameText} numberOfLines={1}>{store.nama_toko}</Text>
                      <View style={styles.storeLocationBox}>
                        <Ionicons name="location-sharp" size={11} color={tierColor} />
                        <Text style={styles.storeLocationText}>{store.kota || "Nasional"}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        ) : null}

        {/* NEARBY STORES */}
        {nearbyStores.length > 0 ? (
          <View style={styles.storeSectionLocal}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <View style={styles.accentLineRed} />
                <View>
                  <Text style={styles.sectionSubtitleRed}>🔥 GEOSPASIAL HYPER LOCAL</Text>
                  <Text style={styles.sectionTitle}>Toko Terdekat di Lokasi Anda</Text>
                </View>
              </View>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 15, paddingBottom: 5 }}>
              {nearbyStores.map((store: any) => {
                const distance = store.jarak_km ? parseFloat(store.jarak_km).toFixed(1) : null;
                return (
                  <TouchableOpacity key={store.id} style={styles.storeCardLocal} onPress={() => router.push(`/store-detail?slug=${store.slug}`)}>
                    <Image source={{ uri: store.banner_toko || "https://picsum.photos/400/200" }} style={styles.storeLocalBannerImg} />
                    <View style={styles.storeLocalBannerOverlay} />
                    {distance && (
                      <View style={styles.localDistanceBadge}>
                        <Ionicons name="navigate" size={10} color="#fff" />
                        <Text style={styles.localDistanceText}>{distance} KM</Text>
                      </View>
                    )}
                    <View style={styles.storeLocalProfileRow}>
                      {store.logo_toko ? (
                        <Image source={{ uri: store.logo_toko }} style={styles.storeLocalAvatarReal} />
                      ) : (
                        <View style={[styles.storeLocalAvatarFallback, { backgroundColor: store.color || "#2563eb" }]}>
                          <Text style={styles.storeLocalAvatarFallbackText}>{store.initials || "TK"}</Text>
                        </View>
                      )}
                      <View style={styles.storeLocalTextBox}>
                        <Text style={styles.storeLocalName} numberOfLines={1}>{store.nama_toko}</Text>
                        <Text style={styles.storeLocalCity} numberOfLines={1}>📍 {store.kota || "Area Terdekat"}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        ) : null}

        {/* LOCAL PRODUCTS */}
        {localProducts.length > 0 ? (
          <View style={styles.productSection}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <View style={styles.accentLineBlue} />
                <View>
                  <Text style={styles.sectionSubtitle}>DISTRIBUSI STRATEGIS</Text>
                  <Text style={styles.sectionTitle}>Rekomendasi Area Anda</Text>
                </View>
              </View>
            </View>
            <View style={styles.productGrid}>
              {localProducts.map((p: any) => (
                <TouchableOpacity key={p.id} style={styles.productCard} onPress={() => router.push(`/product-detail?id=${p.id}`)}>
                  <View style={styles.productImgBox}>
                    <Image source={{ uri: p.gambar_utama }} style={styles.productImage} />
                    <View style={styles.localBadgeIndicator}>
                      <Text style={styles.localBadgeIndicatorText}>📍 Area Lokal</Text>
                    </View>
                  </View>
                  <View style={styles.productInfo}>
                    <Text style={styles.productName} numberOfLines={2}>{p.nama_barang}</Text>
                    <Text style={styles.productPrice}>Rp {parseFloat(p.harga).toLocaleString("id-ID")}</Text>
                    <View style={styles.ratingRow}>
                      <Ionicons name="star" size={11} color="#f59e0b" />
                      <Text style={styles.ratingText}>4.9</Text>
                      <Text style={styles.soldText}> | {p.stok_terjual || 0} Terjual</Text>
                    </View>
                    <View style={styles.storeTag}>
                      <Ionicons name="business" size={11} color="#6b7280" />
                      <Text style={styles.storeText} numberOfLines={1}>{p.nama_toko}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : null}

        {/* NATIONAL PRODUCTS */}
        {nationalProducts.length > 0 ? (
          <View style={styles.productSection}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <View style={styles.accentLineBlue} />
                <View>
                  <Text style={styles.sectionSubtitle}>VOLUMETRIK TERLARIS</Text>
                  <Text style={styles.sectionTitle}>Tren Nasional</Text>
                </View>
              </View>
            </View>
            <View style={styles.productGrid}>
              {nationalProducts.map((p: any) => (
                <TouchableOpacity key={p.id} style={styles.productCard} onPress={() => router.push(`/product-detail?id=${p.id}`)}>
                  <View style={styles.productImgBox}>
                    <Image source={{ uri: p.gambar_utama }} style={styles.productImage} />
                  </View>
                  <View style={styles.productInfo}>
                    <Text style={styles.productName} numberOfLines={2}>{p.nama_barang}</Text>
                    <Text style={styles.productPrice}>Rp {parseFloat(p.harga).toLocaleString("id-ID")}</Text>
                    <View style={styles.ratingRow}>
                      <Ionicons name="star" size={11} color="#f59e0b" />
                      <Text style={styles.ratingText}>4.8</Text>
                      <Text style={styles.soldText}> | {p.stok_terjual || 0} Terjual</Text>
                    </View>
                    <View style={styles.storeTag}>
                      <Ionicons name="business" size={11} color="#6b7280" />
                      <Text style={styles.storeText} numberOfLines={1}>{p.nama_toko}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#ffffff" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" },
  mainScroll: { flex: 1, backgroundColor: "#f8fafc" },
  
  headerMarketplace: { backgroundColor: "#ffffff", flexDirection: "row", alignItems: "center", paddingHorizontal: 15, paddingVertical: 10, height: 65, zIndex: 10, borderBottomWidth: 1, borderBottomColor: "#f1f5f9" },
  searchContainer: { flex: 1, flexDirection: "row", backgroundColor: "#f1f5f9", borderRadius: 10, alignItems: "center", paddingHorizontal: 14, height: 42, marginRight: 15 },
  searchIcon: { marginRight: 8 },
  headerActionRow: { flexDirection: "row", alignItems: "center" },
  headerIcon: { marginLeft: 15, position: "relative" },
  badge: { position: "absolute", top: -6, right: -6, backgroundColor: "#ef4444", borderRadius: 10, minWidth: 20, height: 20, justifyContent: "center", alignItems: "center", borderWidth: 2, borderColor: "#ffffff" },
  badgeText: { color: "#fff", fontSize: 9, fontWeight: "bold" },
  loginHeaderBtn: { backgroundColor: "#2563eb", paddingHorizontal: 18, paddingVertical: 8, borderRadius: 8 },
  loginHeaderBtnText: { color: "#ffffff", fontSize: 13, fontWeight: "700" },
  
  /* ======================================================== */
  /* LAYOUT GABUNGAN: TEKS KIRI PERMANEN, SLIDER KANAN ADMIN  */
  /* ======================================================== */
  heroFrame: { 
    backgroundColor: "#0f172a", 
    marginHorizontal: 15, 
    marginTop: 15, 
    marginBottom: 20, 
    borderRadius: 16, 
    flexDirection: "row", 
    alignItems: "center", 
    justifyContent: "space-between",
    paddingVertical: 20,
    paddingHorizontal: 15,
    minHeight: 160,
  },
  heroTextSection: { 
    flex: 1, 
    paddingRight: 10 
  },
  webBadge: { 
    flexDirection: "row", 
    alignItems: "center", 
    backgroundColor: "rgba(59, 130, 246, 0.15)", 
    alignSelf: "flex-start", 
    paddingHorizontal: 8, 
    paddingVertical: 4, 
    borderRadius: 12, 
    borderWidth: 1, 
    borderColor: "rgba(59, 130, 246, 0.3)", 
    marginBottom: 10 
  },
  webBadgeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#3b82f6", marginRight: 6 },
  webBadgeText: { color: "#60a5fa", fontSize: 8, fontWeight: "900", letterSpacing: 0.5 },
  heroTitleText: { 
    color: "#ffffff", 
    fontSize: 18, 
    fontWeight: "900", 
    letterSpacing: -0.5, 
    marginBottom: 6,
    lineHeight: 22
  },
  heroDescText: { 
    color: "#94a3b8", 
    fontSize: 11, 
    lineHeight: 16,
    marginBottom: 15
  },
  exploreBtn: {
    backgroundColor: "#2563eb",
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8
  },
  exploreBtnText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
    marginLeft: 6
  },
  heroSliderSection: {
    width: 130, // Kunci lebar slider box-nya
    height: 125,
    position: "relative",
    flexShrink: 0, // <<--- INI KUNCI AGAR TIDAK TERGENCET LAGI
  },
  heroSlideImg: {
    width: 130,
    height: 125,
    borderRadius: 12,
    resizeMode: "cover", // Cover agar penuh dan rapi
    backgroundColor: "#1e293b",
  },
  paginationContainerOuter: { 
    flexDirection: "row", 
    justifyContent: "center", 
    position: "absolute", 
    bottom: -15, // Pindahkan titiknya ke bawah gambar
    width: "100%" 
  },
  dot: { height: 4, borderRadius: 2, marginHorizontal: 2 },
  activeDot: { width: 12, backgroundColor: "#3b82f6" },
  inactiveDot: { width: 4, backgroundColor: "rgba(255,255,255,0.3)" },

  categorySection: { backgroundColor: "#ffffff", paddingVertical: 25, marginBottom: 15, borderBottomWidth: 1, borderTopWidth: 1, borderColor: "#f1f5f9" },
  sectionHeaderCenter: { alignItems: "center", marginBottom: 20 },
  sectionSubtitleCenter: { fontSize: 10, fontWeight: "800", color: "#3b82f6", letterSpacing: 1.5, marginBottom: 4 },
  sectionTitleCenter: { fontSize: 18, fontWeight: "900", color: "#0f172a" },
  
  categoryGrid: { flexDirection: "row", paddingVertical: 5 },
  categoryItem: { width: 90, alignItems: "center", marginHorizontal: 6 },
  categoryIconCircle: { width: 60, height: 60, borderRadius: 30, backgroundColor: "#ffffff", justifyContent: "center", alignItems: "center", marginBottom: 10, elevation: 4, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 },
  categoryName: { fontSize: 11, fontWeight: "700", color: "#334155", textAlign: "center", lineHeight: 14 },
  
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 15, marginBottom: 12 },
  sectionTitleRow: { flexDirection: "row", alignItems: "center" },
  accentLineBlue: { width: 4, height: 28, backgroundColor: "#2563eb", borderRadius: 2 },
  accentLineRed: { width: 4, height: 28, backgroundColor: "#ef4444", borderRadius: 2 },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: "#1f2937", marginLeft: 8 },
  sectionSubtitle: { fontSize: 9, fontWeight: "900", color: "#2563eb", letterSpacing: 1, marginLeft: 8 },
  sectionSubtitleRed: { fontSize: 9, fontWeight: "900", color: "#ef4444", letterSpacing: 1, marginLeft: 8 },
  seeAllAction: { flexDirection: "row", alignItems: "center" },
  seeAllText: { fontSize: 12, color: "#2563eb", fontWeight: "700", marginRight: 2 },
  
  aiBannerContainer: { marginHorizontal: 15, marginBottom: 15, backgroundColor: "#0f172a", borderRadius: 14, padding: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between", elevation: 3, shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 5 },
  aiBannerContent: { flex: 1, marginRight: 12 },
  aiBadge: { backgroundColor: "#2563eb", alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginBottom: 6 },
  aiBadgeText: { color: "#fff", fontSize: 9, fontWeight: "800" },
  aiTitle: { color: "#fff", fontSize: 15, fontWeight: "800", marginBottom: 4 },
  aiDesc: { color: "#9ca3af", fontSize: 11, lineHeight: 16, fontWeight: "500" },
  aiIconBox: { width: 54, height: 54, borderRadius: 27, backgroundColor: "rgba(255,255,255,0.08)", justifyContent: "center", alignItems: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.2)" },
  
  flashSaleContainer: { backgroundColor: "#ea580c", marginBottom: 15, paddingVertical: 15, borderTopWidth: 1, borderBottomWidth: 1, borderColor: "#c2410c" },
  flashSaleHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 15, marginBottom: 12 },
  fsIndicatorFlash: { width: 26, height: 26, borderRadius: 13, backgroundColor: "#fff", justifyContent: "center", alignItems: "center" },
  flashSaleTitle: { color: "#fff", fontSize: 16, fontWeight: "900", fontStyle: "italic", letterSpacing: 0.5 },
  flashSaleSubtitle: { color: "#ffedd5", fontSize: 10, fontWeight: "600", marginTop: 1 },
  timerContainer: { flexDirection: "row", alignItems: "center" },
  timerBox: { backgroundColor: "#1e293b", borderRadius: 6, paddingHorizontal: 6, paddingVertical: 4, minWidth: 24, alignItems: "center" },
  timerText: { color: "#fff", fontSize: 11, fontWeight: "800", fontFamily: "monospace" },
  timerColon: { color: "#fff", fontSize: 12, fontWeight: "bold", marginHorizontal: 3 },
  flashSaleScrollContent: { paddingHorizontal: 15 },
  flashSaleCard: { width: 130, backgroundColor: "#fff", borderRadius: 12, marginRight: 10, padding: 8, borderWidth: 1, borderColor: "#ea580c" },
  fsImgBox: { width: "100%", height: 110, borderRadius: 8, backgroundColor: "#f9fafb", overflow: "hidden", position: "relative" },
  flashSaleImage: { width: "100%", height: "100%", resizeMode: "cover" },
  discountBadge: { position: "absolute", top: 6, right: 6, backgroundColor: "#ef4444", paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6 },
  discountBadgeText: { color: "#fff", fontSize: 9, fontWeight: "900" },
  fsItemName: { fontSize: 11, color: "#374151", fontWeight: "600", marginTop: 6, paddingHorizontal: 2 },
  flashSalePrice: { fontSize: 14, fontWeight: "900", color: "#ea580c", marginTop: 2, paddingHorizontal: 2 },
  fsCorePrice: { fontSize: 10, color: "#9ca3af", textDecorationLine: "line-through", marginTop: 1, paddingHorizontal: 2 },
  progressBarContainer: { height: 14, backgroundColor: "#ffedd5", borderRadius: 7, position: "relative", justifyContent: "center", alignItems: "center", overflow: "hidden", marginTop: 8 },
  progressBarFill: { position: "absolute", left: 0, top: 0, bottom: 0, backgroundColor: "#f97316", borderRadius: 7 },
  progressText: { color: "#fff", fontSize: 8, fontWeight: "900", zIndex: 1, textShadowColor: "rgba(0,0,0,0.2)", textShadowRadius: 1 },
  
  storeSection: { backgroundColor: "#fff", paddingVertical: 15, marginBottom: 15, borderBottomWidth: 1, borderColor: "#e5e7eb" },
  storeCard: { width: 130, backgroundColor: "#fff", borderRadius: 14, marginRight: 12, borderWidth: 1, borderColor: "#e5e7eb", overflow: "hidden", position: "relative" },
  storeCardTop: { height: 40, width: "100%" },
  storeBadgeRow: { position: "absolute", top: 6, left: 6, right: 6, flexDirection: "row", justifyContent: "flex-end" },
  storeFloatingTierBadge: { paddingHorizontal: 5, paddingVertical: 2, borderRadius: 4 },
  storeFloatingTierText: { color: "#fff", fontSize: 7, fontWeight: "900", letterSpacing: 0.5 },
  storeAvatarContainer: { alignItems: "center", marginTop: -24, zIndex: 5 },
  storeAvatar: { width: 44, height: 44, borderRadius: 22, justifyContent: "center", alignItems: "center", borderWidth: 2, borderColor: "#fff" },
  storeAvatarImageReal: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: "#fff", resizeMode: "cover", backgroundColor: "#fff" },
  storeAvatarText: { color: "#fff", fontSize: 13, fontWeight: "900" },
  storeInfoContainer: { alignItems: "center", paddingHorizontal: 8, paddingBottom: 12, paddingTop: 4 },
  storeNameText: { fontSize: 12, fontWeight: "800", color: "#1f2937", textAlign: "center", marginBottom: 3 },
  storeLocationBox: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  storeLocationText: { fontSize: 10, color: "#6b7280", marginLeft: 2, fontWeight: "600" },
  
  storeSectionLocal: { backgroundColor: "#eff6ff", paddingVertical: 15, marginBottom: 15, borderTopWidth: 1, borderBottomWidth: 1, borderColor: "#dbeafe" },
  storeCardLocal: { width: 190, height: 110, marginRight: 12, borderRadius: 14, overflow: "hidden", position: "relative", borderWidth: 1, borderColor: "#bfdbfe" },
  storeLocalBannerImg: { width: "100%", height: "100%", resizeMode: "cover" },
  storeLocalBannerOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.45)" },
  localDistanceBadge: { position: "absolute", top: 8, left: 8, backgroundColor: "#2563eb", flexDirection: "row", alignItems: "center", paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6 },
  localDistanceText: { color: "#fff", fontSize: 8, fontWeight: "900", marginLeft: 3 },
  storeLocalProfileRow: { position: "absolute", bottom: 10, left: 10, right: 10, flexDirection: "row", alignItems: "center" },
  storeLocalAvatarReal: { width: 34, height: 34, borderRadius: 8, borderWidth: 1.5, borderColor: "#fff", backgroundColor: "#fff" },
  storeLocalAvatarFallback: { width: 34, height: 34, borderRadius: 8, borderWidth: 1.5, borderColor: "#fff", justifyContent: "center", alignItems: "center" },
  storeLocalAvatarFallbackText: { color: "#fff", fontSize: 11, fontWeight: "900" },
  storeLocalTextBox: { marginLeft: 8, flex: 1 },
  storeLocalName: { color: "#fff", fontSize: 12, fontWeight: "800" },
  storeLocalCity: { color: "#bfdbfe", fontSize: 9, fontWeight: "700", marginTop: 1 },
  
  productSection: { paddingVertical: 5, marginBottom: 10 },
  productGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", paddingHorizontal: 15 },
  productCard: { width: "48.5%", backgroundColor: "#fff", borderRadius: 12, marginBottom: 12, overflow: "hidden", borderWidth: 1, borderColor: "#e5e7eb", elevation: 1 },
  productImgBox: { width: "100%", aspectRatio: 1, backgroundColor: "#f9fafb", position: "relative" },
  productImage: { width: "100%", height: "100%", resizeMode: "cover" },
  localBadgeIndicator: { position: "absolute", bottom: 8, left: 8, backgroundColor: "rgba(37,99,235,0.9)", paddingHorizontal: 6, paddingVertical: 3, borderRadius: 6 },
  localBadgeIndicatorText: { color: "#fff", fontSize: 8, fontWeight: "800" },
  productInfo: { padding: 10 },
  productName: { fontSize: 12, fontWeight: "600", color: "#374151", lineHeight: 16, minHeight: 32 },
  productPrice: { fontSize: 15, fontWeight: "800", color: "#ea580c", marginTop: 6 },
  ratingRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  ratingText: { fontSize: 10, fontWeight: "700", color: "#1f2937", marginLeft: 2 },
  soldText: { fontSize: 10, color: "#6b7280", fontWeight: "500" },
  storeTag: { flexDirection: "row", alignItems: "center", marginTop: 8, paddingTop: 6, borderTopWidth: 1, borderTopColor: "#f3f4f6" },
  storeText: { fontSize: 10, color: "#6b7280", fontWeight: "700", marginLeft: 4, flexShrink: 1 },
});