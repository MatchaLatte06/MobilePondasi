import { FontAwesome5 } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";

export default function StoreMap({ styles }: any) {
  return (
    <View style={[styles.map, { justifyContent: "center", alignItems: "center", backgroundColor: "#e5e7eb" }]}>
      <FontAwesome5 name="map-marked-alt" size={50} color="#9ca3af" />
      <Text style={{ marginTop: 15, color: "#6b7280", fontWeight: "bold", fontSize: 16 }}>Peta Interaktif</Text>
      <Text style={{ marginTop: 5, color: "#9ca3af", fontSize: 12 }}>Hanya dapat ditampilkan di HP (Android/iOS)</Text>
    </View>
  );
}