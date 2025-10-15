import * as React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function ExportScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Export</Text>
      <Text>CSV preview & share will go here.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 22, fontWeight: '600', marginBottom: 8 },
});
