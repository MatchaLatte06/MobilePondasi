import React from 'react';
import { Text, TextProps } from 'react-native';

// Versi bersih tanpa Dark/Light Mode bawaan Expo
export function ThemedText(props: TextProps) {
  return <Text {...props} />;
}