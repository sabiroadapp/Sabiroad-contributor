import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Chip from '../components/Chip';
import { getLeaderboard, getSummary, RankRow, Summary } from '../api';
import { colors, fonts } from '../theme';

const BADGES = [
  { id: 'first', title: 'First route', need: 1 },
  { id: 'ten', title: '10 routes', need: 10 },
  { id: 'fifty', title: '50 routes', need: 50 },
];

export default function RanksScreen() {
  const [range, setRange] = useState<'week' | 'all'>('week');
  const [rows, setRows] = useState<RankRow[] | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);

  useEffect(() => {
    getSummary().then(setSummary);
  }, []);

  useEffect(() => {
    setRows(null);
    getLeaderboard(range).then((r) => setRows(r ?? []));
  }, [range]);

  const verified = summary?.verified_count ?? 0;

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <Text style={styles.title}>Ranks</Text>

      <View style={styles.row}>
        <Chip label="This week" selected={range === 'week'} onPress={() => setRange('week')} />
        <Chip label="All time" selected={range === 'all'} onPress={() => setRange('all')} />
      </View>

      {rows === null && <Text style={styles.empty}>Loading…</Text>}
      {rows !== null && rows.length === 0 && (
        <Text style={styles.empty}>No verified routes yet. Be the first on the board.</Text>
      )}

      {rows?.map((p, i) => (
        <View key={`${p.nickname}-${i}`} style={[styles.card, p.is_me && styles.cardYou]}>
          <Text style={styles.rank}>{i + 1}</Text>
          <Text style={[styles.nick, styles.flex]}>
            {p.nickname}
            {p.is_me ? ' (you)' : ''}
          </Text>
          <Text style={styles.count}>{p.verified_routes} verified</Text>
        </View>
      ))}

      <Text style={styles.section}>Badges</Text>
      <View style={styles.row}>
        {BADGES.map((b) => {
          const on = verified >= b.need;
          return (
            <View key={b.id} style={[styles.badge, on ? styles.badgeOn : styles.badgeOff]}>
              <Text style={[styles.badgeText, !on && styles.badgeTextOff]}>{b.title}</Text>
              <Text style={[styles.badgeState, !on && styles.badgeTextOff]}>{on ? 'Earned' : 'Locked'}</Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { padding: 24, gap: 14 },
  title: { fontFamily: fonts.black, fontSize: 30, letterSpacing: -0.8, color: colors.black, marginTop: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  empty: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.textSoft },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 2,
    borderColor: '#E5E5E5',
    borderRadius: 18,
    padding: 16,
  },
  cardYou: { borderColor: colors.orange, backgroundColor: '#FFF3E8' },
  rank: { width: 28, fontFamily: fonts.black, fontSize: 18, color: colors.black },
  nick: { fontFamily: fonts.bold, fontSize: 16, color: colors.black },
  count: { fontFamily: fonts.semibold, fontSize: 14, color: colors.textSoft },
  section: { fontFamily: fonts.bold, fontSize: 18, color: colors.black, marginTop: 8 },
  badge: { borderRadius: 16, padding: 14, minWidth: 100, gap: 2 },
  badgeOn: { backgroundColor: '#DCFCE7' },
  badgeOff: { backgroundColor: '#F3F4F6' },
  badgeText: { fontFamily: fonts.bold, fontSize: 14, color: '#166534' },
  badgeState: { fontFamily: fonts.regular, fontSize: 12, color: '#166534' },
  badgeTextOff: { color: '#4B5563' },
});