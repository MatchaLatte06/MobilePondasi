import React from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

// Interface props wajib dideklarasikan agar tidak merah
interface StoreMapProps {
  mapRegion?: any;
  isGpsActive?: boolean;
  userLocation?: any;
  stores?: any[];
}

export default function StoreMap({ mapRegion, isGpsActive, userLocation, stores }: StoreMapProps) {
  
  // Koordinat default kalau data belum masuk
  const lat = mapRegion?.latitude || -6.5686;
  const lng = mapRegion?.longitude || 107.7634;

  const mapHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <style>
        body { padding: 0; margin: 0; background-color: #e5e7eb; }
        #map { height: 100vh; width: 100vw; } 
        .leaflet-control-zoom { margin-top: 20px !important; margin-left: 10px !important; }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script>
        var map = L.map('map', { zoomControl: false }).setView([${lat}, ${lng}], 17);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap'
        }).addTo(map);

        L.control.zoom({ position: 'bottomright' }).addTo(map);

        L.marker([${lat}, ${lng}]).addTo(map)
          .bindPopup('<b>Lokasi</b><br>Titik kordinat saat ini.').openPopup();
      </script>
    </body>
    </html>
  `;

  return (
    <View style={styles.mapContainer}>
      <WebView
        source={{ html: mapHtml }}
        style={styles.webview}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        scalesPageToFit={false}
        scrollEnabled={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  mapContainer: {
    height: 250, 
    width: '100%',
    borderRadius: 12, 
    overflow: 'hidden', 
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginTop: 10,
    elevation: 2, 
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  }
});