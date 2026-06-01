import { FontAwesome5 } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Text, View } from "react-native";
import MapView, { Callout, Marker } from "react-native-maps";

export default function StoreMap({ styles, mapRegion, isGpsActive, userLocation, stores }: any) {
  const router = useRouter();

  return (
    <MapView style={styles.map} region={mapRegion} showsUserLocation={false}>
      {isGpsActive && userLocation && (
        <Marker coordinate={{ latitude: userLocation.lat, longitude: userLocation.lng }}>
          <View style={styles.userMarkerPulse}>
            <View style={styles.userMarkerCore} />
          </View>
        </Marker>
      )}

      {stores.map((s: any, i: number) => {
        if (s.latitude && s.longitude) {
          return (
            <Marker key={i} coordinate={{ latitude: parseFloat(s.latitude), longitude: parseFloat(s.longitude) }}>
              <View style={styles.storePin}>
                <FontAwesome5 name="store" size={12} color="#1f2937" />
              </View>
              <Callout tooltip onPress={() => router.push(`/store-detail?slug=${s.slug}`)}>
                <View style={styles.calloutBox}>
                  <Text style={styles.calloutTitle}>{s.nama_toko}</Text>
                  <Text style={styles.calloutSubtitle}>{s.kota || "Nasional"}</Text>
                </View>
              </Callout>
            </Marker>
          );
        }
        return null;
      })}
    </MapView>
  );
}