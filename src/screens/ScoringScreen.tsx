import * as React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function ScoringScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Scoring</Text>
      <Text>Slider list lives here (0–100).</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 22, fontWeight: '600', marginBottom: 8 },
});
