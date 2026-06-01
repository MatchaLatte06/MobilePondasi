import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CartScreen() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [totalPrice, setTotalPrice] = useState(0);

  useEffect(() => {
    loadCart();
  }, []);

  useEffect(() => {
    calculateTotal(cartItems);
  }, [cartItems]);

  const loadCart = async () => {
    try {
      const cartData = await AsyncStorage.getItem("pota_cart");
      if (cartData) setCartItems(JSON.parse(cartData));
    } catch (error) {}
  };

  const saveCart = async (newCart: any[]) => {
    setCartItems(newCart);
    await AsyncStorage.setItem("pota_cart", JSON.stringify(newCart));
  };

  const calculateTotal = (items: any[]) => {
    let total = 0;
    items.forEach((item) => {
      total += parseFloat(item.harga) * item.qty;
    });
    setTotalPrice(total);
  };

  const increaseQty = (id: number) => {
    const newCart = cartItems.map((item) => {
      if (item.id === id) return { ...item, qty: item.qty + 1 };
      return item;
    });
    saveCart(newCart);
  };

  const decreaseQty = (id: number) => {
    const newCart = cartItems.map((item) => {
      if (item.id === id && item.qty > 1) return { ...item, qty: item.qty - 1 };
      return item;
    });
    saveCart(newCart);
  };

  // PERBAIKAN BUG 3: Tombol Hapus Satuan aman untuk Web dan HP
  const removeItem = (id: number) => {
    if (Platform.OS === 'web') {
      const isConfirm = window.confirm("Keluarkan barang ini dari keranjang?");
      if (isConfirm) {
        const newCart = cartItems.filter((item) => item.id !== id);
        saveCart(newCart);
      }
    } else {
      Alert.alert("Hapus Produk", "Keluarkan barang ini dari keranjang?", [
        { text: "Batal", style: "cancel" },
        { 
          text: "Hapus", 
          style: "destructive",
          onPress: () => {
            const newCart = cartItems.filter((item) => item.id !== id);
            saveCart(newCart);
          }
        }
      ]);
    }
  };

  const handleCheckout = async () => {
    // Asumsi 'cartItems' adalah state yang menyimpan data keranjangmu saat ini
    if (!cartItems || cartItems.length === 0) {
      alert("Pilih minimal 1 barang untuk di-checkout!");
      return;
    }

    try {
      // 1. Masukkan semua barang di keranjang ke dalam "Koper"
      await AsyncStorage.setItem("checkout_items", JSON.stringify(cartItems));
      
      // 2. Berangkat ke halaman Checkout!
      router.push("/checkout");
    } catch (error) {
      console.log("Gagal packing barang:", error);
    }
  };

  const renderCartItem = ({ item }: { item: any }) => (
    <View style={styles.cartCard}>
      <View style={styles.storeHeader}>
        <Ionicons name="storefront" size={14} color="#4b5563" />
        <Text style={styles.storeName}>{item.toko}</Text>
      </View>
      <View style={styles.itemContent}>
        <Image source={{ uri: item.gambar }} style={styles.itemImage} />
        <View style={styles.itemDetails}>
          <Text style={styles.itemName} numberOfLines={2}>{item.nama_barang}</Text>
          <Text style={styles.itemPrice}>Rp {parseFloat(item.harga).toLocaleString("id-ID")}</Text>
          
          <View style={styles.actionRow}>
            <TouchableOpacity onPress={() => removeItem(item.id)}>
              <Ionicons name="trash-outline" size={20} color="#ef4444" />
            </TouchableOpacity>
            
            <View style={styles.qtyBox}>
              <TouchableOpacity style={styles.qtyBtn} onPress={() => decreaseQty(item.id)}>
                <Ionicons name="remove" size={16} color="#374151" />
              </TouchableOpacity>
              <Text style={styles.qtyText}>{item.qty}</Text>
              <TouchableOpacity style={styles.qtyBtn} onPress={() => increaseQty(item.id)}>
                <Ionicons name="add" size={16} color="#374151" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Keranjang Belanja</Text>
        <TouchableOpacity onPress={() => saveCart([])}>
          <Text style={styles.clearText}>Bersihkan</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={cartItems}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderCartItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="cart-outline" size={80} color="#d1d5db" />
            <Text style={styles.emptyTitle}>Keranjang Masih Kosong</Text>
            <Text style={styles.emptyDesc}>Ayo cari material untuk proyekmu sekarang!</Text>
            
            {/* PERBAIKAN BUG 4: Arahkan kembali ke /tabs bukan root / */}
            <TouchableOpacity style={styles.btnShopNow} onPress={() => router.replace("/(tabs)")}>
              <Text style={styles.btnShopNowText}>Mulai Belanja</Text>
            </TouchableOpacity>
          </View>
        }
      />

      <View style={styles.bottomBar}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>Total Pembayaran</Text>
          <Text style={styles.totalPrice}>Rp {totalPrice.toLocaleString("id-ID")}</Text>
        </View>
        <TouchableOpacity 
          style={[styles.checkoutBtn, cartItems.length === 0 && styles.checkoutBtnDisabled]} 
          onPress={handleCheckout}
        >
          <Text style={styles.checkoutBtnText}>Checkout ({cartItems.length})</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f3f4f6" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#fff", paddingHorizontal: 15, height: 60, borderBottomWidth: 1, borderColor: "#e5e7eb" },
  backButton: { padding: 5 },
  headerTitle: { fontSize: 16, fontWeight: "bold", color: "#1f2937" },
  clearText: { fontSize: 12, color: "#ef4444", fontWeight: "bold" },
  listContent: { padding: 15, paddingBottom: 100 },
  cartCard: { backgroundColor: "#fff", borderRadius: 8, padding: 12, marginBottom: 15, elevation: 1 },
  storeHeader: { flexDirection: "row", alignItems: "center", borderBottomWidth: 1, borderColor: "#f3f4f6", paddingBottom: 8, marginBottom: 10, gap: 6 },
  storeName: { fontSize: 12, fontWeight: "bold", color: "#1f2937" },
  itemContent: { flexDirection: "row" },
  itemImage: { width: 70, height: 70, borderRadius: 6, backgroundColor: "#f3f4f6" },
  itemDetails: { flex: 1, marginLeft: 12, justifyContent: "space-between" },
  itemName: { fontSize: 13, color: "#374151", fontWeight: "500", lineHeight: 18 },
  itemPrice: { fontSize: 14, fontWeight: "900", color: "#ea580c", marginTop: 4 },
  actionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 10 },
  qtyBox: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: "#d1d5db", borderRadius: 6 },
  qtyBtn: { padding: 4, paddingHorizontal: 8 },
  qtyText: { fontSize: 13, fontWeight: "bold", paddingHorizontal: 12, color: "#1f2937" },
  emptyState: { alignItems: "center", marginTop: 80 },
  emptyTitle: { fontSize: 16, fontWeight: "bold", color: "#374151", marginTop: 15 },
  emptyDesc: { fontSize: 12, color: "#6b7280", marginTop: 5, marginBottom: 20 },
  btnShopNow: { backgroundColor: "#2563eb", paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  btnShopNowText: { color: "#fff", fontWeight: "bold" },
  bottomBar: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "#fff", flexDirection: "row", alignItems: "center", padding: 15, borderTopWidth: 1, borderColor: "#e5e7eb", elevation: 10 },
  totalContainer: { flex: 1 },
  totalLabel: { fontSize: 11, color: "#6b7280" },
  totalPrice: { fontSize: 18, fontWeight: "900", color: "#ea580c" },
  checkoutBtn: { backgroundColor: "#2563eb", paddingHorizontal: 25, paddingVertical: 12, borderRadius: 8, marginLeft: 15 },
  checkoutBtnDisabled: { backgroundColor: "#9ca3af" },
  checkoutBtnText: { color: "#fff", fontWeight: "bold", fontSize: 14 }
});