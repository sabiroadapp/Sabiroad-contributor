import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Button from '../components/Button';
import Screen from '../components/Screen';
import { listSubmissions, SubmissionRow } from '../db';
import { colors, fonts } from '../theme';

type Props = {
  onBack: () => void;
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function shortDate(iso: string) {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

function statusLabel(s: string) {
  if (s === 'pending') return 'Saved on phone';
  if (s === 'synced') return 'Uploaded';
  return s;
}

export default function MyTripsScreen({ onBack }: Props) {
  const [rows, setRows] = useState<SubmissionRow[] | null>(null);

  useEffect(() => {
    listSubmissions()
      .then(setRows)
      .catch(() => setRows([]));
  }, []);

  return (
    <Screen style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Button label="Back" variant="text" onPress={onBack} />
        <Text style={styles.title}>My trips</Text>

        {rows === null && <Text style={styles.hint}>Loading…</Text>}
        {rows !== null && rows.length === 0 && (
          <Text style={styles.hint}>Nothing yet. Record a trip or add a route you know and it will show up here.</Text>
        )}

        {rows?.map((r) => (
          <View key={r.id} style={styles.row}>
            <View style={styles.flex}>
              <Text style={styles.rowTitle}>{r.title}</Text>
              <Text style={styles.rowSub}>
                {r.sub} · {shortDate(r.createdAt)}
              </Text>
            </View>
            <View style={[styles.chip, r.status === 'synced' ? styles.chipGood : styles.chipPending]}>
              <Text style={[styles.chipText, r.status === 'synced' ? styles.chipTextGood : styles.chipTextPending]}>
                {statusLabel(r.status)}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  flex: { flex: 1 },
  scroll: { padding: 24, gap: 14 },
  title: { fontFamily: fonts.black, fontSize: 30, letterSpacing: -0.8, color: colors.black },
  hint: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.textSoft },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 2,
    borderColor: '#E5E5E5',
    borderRadius: 18,
    padding: 16,
  },
  rowTitle: { fontFamily: fonts.bold, fontSize: 16, color: colors.black },
  rowSub: { fontFamily: fonts.regular, fontSize: 14, color: colors.textSoft, marginTop: 2 },
  chip: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  chipGood: { backgroundColor: '#DCFCE7' },
  chipPending: { backgroundColor: '#F3F4F6' },
  chipText: { fontFamily: fonts.bold, fontSize: 12 },
  chipTextGood: { color: '#166534' },
  chipTextPending: { color: '#4B5563' },
});