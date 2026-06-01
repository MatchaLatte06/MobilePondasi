import React from 'react';
import { View, ViewProps } from 'react-native';

// Versi bersih tanpa Dark/Light Mode bawaan Expo
export function ThemedView(props: ViewProps) {
  return <View {...props} />;
}