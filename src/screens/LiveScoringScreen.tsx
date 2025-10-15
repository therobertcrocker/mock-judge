import * as React from 'react';
import {
  View, Text, StyleSheet, TextInput, Button, FlatList,
  Keyboard, TouchableOpacity, Alert,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { useStore } from '../state/store';
import type { Entrant, Contest } from '../types/models';

export default function LiveScoringScreen() {
  // Quick-Add controls
  const [bib, setBib] = React.useState('');
  const [primaryName, setPrimaryName] = React.useState('');
  const [partnerName, setPartnerName] = React.useState('');

  // Global state
  const contests = useStore((s) => s.contests);
  const activeContestId = useStore((s) => s.activeContestId);
  const addEntrant = useStore((s) => s.addEntrant);
  const activeContest: Contest | undefined = contests.find((c) => c.id === activeContestId);

  function handleAdd() {
    if (!activeContest) return;
    const b = bib.trim();
    const p = primaryName.trim();
    const q = partnerName.trim();

    // ✅ allow submit if we have either bib or at least one name
    if (!b && !p && !q) {
      Alert.alert('Need a bib or a name', 'Enter a bib, a name, or both.');
      return;
    }

    addEntrant({
      bib: b || undefined,
      primaryName: p || undefined,
      partnerName: q || undefined,
    });

    setBib(''); setPrimaryName(''); setPartnerName('');
    Keyboard.dismiss();
  }

  if (!activeContest) {
    return (
      <View style={styles.center}>
        <Text style={styles.empty}>
          No active contest. Go back to Home and create or select one.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Quick-Add bar */}
      <View style={styles.qaContainer}>
        <View style={styles.qaRow}>
          <Text style={styles.roundBadge}>
            {activeContest.round === 'prelim' ? 'Prelim' : 'Final'}
          </Text>
        </View>

        <View style={styles.qaRow}>
          <TextInput
            value={bib}
            onChangeText={setBib}
            placeholder="Bib (optional)"
            keyboardType="number-pad"
            style={[styles.input, styles.inputSmall]}
          />
          <View style={{ width: 8 }} />
          <Button title="Add" onPress={handleAdd} />
        </View>

        <View style={styles.qaRow}>
          <TextInput
            value={primaryName}
            onChangeText={setPrimaryName}
            placeholder="Name (optional)"
            style={[styles.input, styles.inputFlex]}
            returnKeyType="done"
          />
        </View>

        <View style={styles.qaRow}>
          <TextInput
            value={partnerName}
            onChangeText={setPartnerName}
            placeholder="Partner (optional)"
            style={[styles.input, styles.inputFlex]}
            returnKeyType="done"
          />
        </View>
      </View>

      {/* Entrants list */}
      <FlatList
        data={activeContest.entrants}
        keyExtractor={(e) => e.id}
        renderItem={({ item }) => <EntrantRow entrant={item} contest={activeContest} />}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        onScrollBeginDrag={Keyboard.dismiss}
        ListEmptyComponent={<Text style={styles.empty}>No entrants yet. Add above.</Text>}
      />
    </View>
  );
}

function displayName(e: Entrant) {
  const names = [e.primaryName, e.partnerName].filter(Boolean).join(' & ');
  const base = names || '(unnamed)';
  return e.bib ? `#${e.bib} — ${base}` : base;
}

function clamp01(n: number) {
  if (Number.isNaN(n)) return 0;
  return Math.min(100, Math.max(0, Math.round(n)));
}

const EntrantRow = React.memo(function EntrantRow({ entrant, contest }: { entrant: Entrant; contest: Contest }) {
  const removeEntrant = useStore((s) => s.removeEntrant);
  const updateEntrant = useStore((s) => s.updateEntrant);
  const setScore = useStore((s) => s.setScore);
  const scoreVal = contest.scores[entrant.id] ?? null;

  // Local UI state for numeric input + notes editor
  const [scoreText, setScoreText] = React.useState(
    typeof scoreVal === 'number' ? String(scoreVal) : ''
  );
  const [editingNotes, setEditingNotes] = React.useState(false);
  const [notes, setNotes] = React.useState(entrant.notes || '');

  React.useEffect(() => {
    setScoreText(typeof scoreVal === 'number' ? String(scoreVal) : '');
  }, [scoreVal]);

  React.useEffect(() => {
    setNotes(entrant.notes || '');
  }, [entrant.notes]);

  function onChangeSlider(v: number) {
    const n = clamp01(v);
    setScore(entrant.id, n);
    setScoreText(String(n));
  }

  function onChangeScoreText(t: string) {
    setScoreText(t);
    if (t === '') {
      setScore(entrant.id, null);
      return;
    }
    const n = clamp01(parseInt(t, 10));
    if (!Number.isNaN(n)) setScore(entrant.id, n);
  }

  // Persist notes as you type
  function onChangeNotes(t: string) {
    setNotes(t);
    updateEntrant(entrant.id, { notes: t.trim() ? t : undefined });
  }

  return (
    <View style={styles.row}>
      <View style={{ flex: 1, marginRight: 12 }}>
        <Text style={styles.rowTitle}>{displayName(entrant)}</Text>

        <View style={styles.scoreRow}>
          <Slider
            style={{ flex: 1 }}
            minimumValue={0}
            maximumValue={100}
            step={1}
            value={typeof scoreVal === 'number' ? scoreVal : 0}
            onValueChange={onChangeSlider}
          />
          <TextInput
            value={scoreText}
            onChangeText={onChangeScoreText}
            placeholder="-"
            keyboardType="number-pad"
            style={styles.scoreInput}
            maxLength={3}
          />
        </View>

        {editingNotes ? (
          <TextInput
            value={notes}
            onChangeText={onChangeNotes}
            placeholder="Notes…"
            multiline
            style={styles.notes}
          />
        ) : null}

        {notes.trim().length > 0 ? (
          <Text style={styles.notesPreview} numberOfLines={2}>
            {notes}
          </Text>
        ) : null}
      </View>

      <View style={styles.actionsCol}>
        <TouchableOpacity onPress={() => setEditingNotes((s) => !s)} style={styles.rowAction}>
          <Text style={styles.rowActionText}>{editingNotes ? 'Done' : 'Edit Notes'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => removeEntrant(entrant.id)} style={styles.rowAction}>
          <Text style={[styles.rowActionText, { color: '#d33' }]}>Remove</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  qaContainer: {
    padding: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ccc',
    backgroundColor: '#fafafa',
  },
  qaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  roundBadge: {
    fontSize: 12,
    backgroundColor: '#eef5ff',
    borderColor: '#a9c7ff',
    borderWidth: StyleSheet.hairlineWidth,
    color: '#0b62ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  input: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#bbb',
    borderRadius: 8,
    backgroundColor: 'white',
  },
  inputSmall: { width: 120 },
  inputFlex: { flex: 1 },
  listContent: { padding: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#ddd',
  },
  rowTitle: { fontSize: 16, fontWeight: '600', marginBottom: 6 },
  scoreRow: { flexDirection: 'row', alignItems: 'center' },
  scoreInput: {
    width: 52,
    marginLeft: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#bbb',
    borderRadius: 8,
    backgroundColor: 'white',
    textAlign: 'center',
    fontWeight: '700',
  },
  actionsCol: { alignItems: 'flex-end' },
  rowAction: {
    marginLeft: 12,
    marginBottom: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#999',
  },
  rowActionText: { color: '#333', fontWeight: '600' },
  notes: {
    marginTop: 8,
    minHeight: 64,
    padding: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#bbb',
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  notesPreview: { marginTop: 6, fontSize: 12, opacity: 0.75 },
  empty: { textAlign: 'center', opacity: 0.6, paddingVertical: 24 },
});
