import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AddressSettingsScreen() {
  const router = useRouter();
  const [address, setAddress] = useState({
    penerima: "",
    telepon: "",
    detail: "",
    kota: "",
    kodepos: ""
  });

  useEffect(() => {
    loadSavedAddress();
  }, []);

  const loadSavedAddress = async () => {
    const saved = await AsyncStorage.getItem("userAddress");
    if (saved) setAddress(JSON.parse(saved));
  };

  const handleSave = async () => {
    if (!address.penerima || !address.detail) {
      alert("Mohon isi nama dan alamat lengkap.");
      return;
    }
    await AsyncStorage.setItem("userAddress", JSON.stringify(address));
    alert("Alamat berhasil disimpan!");
    router.back();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Alamat Saya</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Nama Penerima</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: Zidan (Rumah)"
            value={address.penerima}
            onChangeText={(txt) => setAddress({ ...address, penerima: txt })}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Nomor Telepon</Text>
          <TextInput
            style={styles.input}
            placeholder="0812xxxx"
            keyboardType="phone-pad"
            value={address.telepon}
            onChangeText={(txt) => setAddress({ ...address, telepon: txt })}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Kota / Kabupaten</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: Subang"
            value={address.kota}
            onChangeText={(txt) => setAddress({ ...address, kota: txt })}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Alamat Lengkap</Text>
          <TextInput
            style={[styles.input, { height: 100, textAlignVertical: "top" }]}
            placeholder="Nama jalan, nomor rumah, RT/RW"
            multiline
            value={address.detail}
            onChangeText={(txt) => setAddress({ ...address, detail: txt })}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Kode Pos</Text>
          <TextInput
            style={styles.input}
            placeholder="412xx"
            keyboardType="number-pad"
            value={address.kodepos}
            onChangeText={(txt) => setAddress({ ...address, kodepos: txt })}
          />
        </View>

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>Simpan Alamat</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 15, height: 60, borderBottomWidth: 1, borderColor: "#e5e7eb" },
  headerTitle: { fontSize: 16, fontWeight: "bold", color: "#1f2937" },
  content: { padding: 20 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 13, fontWeight: "bold", color: "#4b5563", marginBottom: 8 },
  input: { borderWidth: 1, borderColor: "#d1d5db", borderRadius: 8, padding: 12, fontSize: 14, color: "#1f2937" },
  saveBtn: { backgroundColor: "#2563eb", padding: 15, borderRadius: 8, alignItems: "center", marginTop: 10 },
  saveBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16 }
});