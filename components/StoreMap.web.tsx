import React from 'react';
import { StyleSheet, View } from 'react-native';

// Interface props wajib sama persis dengan versi mobile
interface StoreMapProps {
  mapRegion?: any;
  isGpsActive?: boolean;
  userLocation?: any;
  stores?: any[];
}

export default function StoreMap({ mapRegion, isGpsActive, userLocation, stores }: StoreMapProps) {
  
  // Koordinat default (Sama dengan versi mobile)
  const lat = mapRegion?.latitude || -6.5686;
  const lng = mapRegion?.longitude || 107.7634;

  // Kode HTML Leaflet persis seperti yang di mobile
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
    <View style={styles.webMapContainer}>
      {/* RAHASIA WEB: Kita gunakan tag iframe bawaan HTML! */}
      <iframe 
        srcDoc={mapHtml} 
        style={{ width: '100%', height: '100%', border: 'none' }} 
        title="Peta Jaringan Web"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  webMapContainer: {
    height: 250, // Samakan tingginya dengan versi mobile
    width: '100%',
    backgroundColor: "#e5e7eb",
    borderRadius: 12,
    marginTop: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  }
});