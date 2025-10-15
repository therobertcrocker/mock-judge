import * as React from 'react';
import {
  View, Text, TextInput, Button, FlatList, StyleSheet, TouchableOpacity,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/RootNavigator';
import { useStore } from '../state/store';
import type { Contest, ContestRound } from '../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  const contests = useStore((s) => s.contests);
  const createContest = useStore((s) => s.createContest);
  const selectContest = useStore((s) => s.selectContest);
  const deleteContest = useStore((s) => s.deleteContest);

  const [name, setName] = React.useState('');
  const [round, setRound] = React.useState<ContestRound>('prelim');

  function onCreate() {
    const id = createContest(name, round);
    setName('');
    selectContest(id);
    navigation.navigate('Contest');
  }

  function openContest(c: Contest) {
    selectContest(c.id);
    navigation.navigate('Contest');
  }

  const renderItem = ({ item }: { item: Contest }) => {
    const count = item.entrants.length;
    const scored = Object.values(item.scores).filter((v) => typeof v === 'number').length;
    return (
      <TouchableOpacity style={styles.row} onPress={() => openContest(item)}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{item.name}</Text>
          <Text style={styles.meta}>
            {item.dateISO} • {item.round === 'prelim' ? 'Prelim' : 'Final'} • {count} entrants • {scored} scored
          </Text>
        </View>
        <TouchableOpacity onPress={() => deleteContest(item.id)} style={styles.deleteBtn}>
          <Text style={styles.deleteTxt}>Delete</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>mock-judge</Text>

      <View style={styles.createRow}>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="New contest name"
          style={[styles.input, { flex: 1, marginRight: 8 }]}
          returnKeyType="done"
        />
        <Button title="Create" onPress={onCreate} />
      </View>

      {/* Round toggle: Prelim / Final */}
      <View style={styles.modeRow}>
        <TouchableOpacity
          style={[styles.modeBtn, round === 'prelim' && styles.modeBtnActive]}
          onPress={() => setRound('prelim')}
        >
          <Text style={round === 'prelim' ? styles.modeTxtActive : styles.modeTxt}>Prelim</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.modeBtn, round === 'final' && styles.modeBtnActive]}
          onPress={() => setRound('final')}
        >
          <Text style={round === 'final' ? styles.modeTxtActive : styles.modeTxt}>Final</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={contests}
        keyExtractor={(c) => c.id}
        renderItem={renderItem}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        ListEmptyComponent={<Text style={styles.empty}>No contests yet. Name it, pick Prelim/Final, Create.</Text>}
        contentContainerStyle={{ paddingTop: 12 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { fontSize: 24, fontWeight: '800', marginBottom: 12 },
  createRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  modeRow: { flexDirection: 'row', marginBottom: 8 },
  modeBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#bbb',
    borderRadius: 8,
    marginRight: 8,
    backgroundColor: '#f6f6f6',
  },
  modeBtnActive: { backgroundColor: '#dfefff', borderColor: '#89b4ff' },
  modeTxt: { color: '#333' },
  modeTxtActive: { color: '#0b62ff', fontWeight: '700' },
  input: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#bbb',
    borderRadius: 8,
    backgroundColor: 'white',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#ddd',
  },
  title: { fontSize: 16, fontWeight: '700' },
  meta: { fontSize: 12, opacity: 0.7, marginTop: 4 },
  deleteBtn: {
    marginLeft: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#d33',
  },
  deleteTxt: { color: '#d33', fontWeight: '600' },
  empty: { textAlign: 'center', opacity: 0.6, paddingVertical: 24 },
});
