import { Stack } from "expo-router";
import React from "react";

export default function RootLayout() {
  return (
    // headerShown: false berfungsi mematikan header bawaan HP 
    // karena kita sudah bikin custom header sendiri di semua halaman
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}