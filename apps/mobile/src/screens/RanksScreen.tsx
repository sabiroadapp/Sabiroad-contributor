import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Chip from '../components/Chip';
import { colors, fonts } from '../theme';

type Props = {
  nickname: string;
};

// TODO: replace this sample data with the real leaderboard from Supabase
const WEEK = [
  { nick: 'Chidi_K', n: 14 },
  { nick: 'AbujaRider', n: 11 },
  { nick: 'YOU', n: 9 },
  { nick: 'Zainab_T', n: 7 },
  { nick: 'KekeKing', n: 5 },
];
const ALL = [
  { nick: 'Chidi_K', n: 62 },
  { nick: 'AbujaRider', n: 48 },
  { nick: 'Zainab_T', n: 33 },
  { nick: 'YOU', n: 21 },
  { nick: 'KekeKing', n: 12 },
];

const BADGES = [
  { id: 'first', title: 'First route', on: true },
  { id: 'ten', title: '10 routes', on: false },
  { id: 'streak', title: '7-day streak', on: false },
];

export default function RanksScreen({ nickname }: Props) {
  const [range, setRange] = useState<'week' | 'all'>('week');
  const list = range === 'week' ? WEEK : ALL;

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <Text style={styles.title}>Ranks</Text>

      <View style={styles.row}>
        <Chip label="This week" selected={range === 'week'} onPress={() => setRange('week')} />
        <Chip label="All time" selected={range === 'all'} onPress={() => setRange('all')} />
      </View>

      {list.map((p, i) => {
        const you = p.nick === 'YOU';
        return (
          <View key={p.nick} style={[styles.card, you && styles.cardYou]}>
            <Text style={styles.rank}>{i + 1}</Text>
            <Text style={[styles.nick, styles.flex]}>
              {you ? nickname || 'You' : p.nick}
              {you ? ' (you)' : ''}
            </Text>
            <Text style={styles.count}>{p.n} verified</Text>
          </View>
        );
      })}

      <Text style={styles.section}>Badges</Text>
      <View style={styles.row}>
        {BADGES.map((b) => (
          <View key={b.id} style={[styles.badge, b.on ? styles.badgeOn : styles.badgeOff]}>
            <Text style={[styles.badgeText, !b.on && styles.badgeTextOff]}>{b.title}</Text>
            <Text style={[styles.badgeState, !b.on && styles.badgeTextOff]}>{b.on ? 'Earned' : 'Locked'}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { padding: 24, gap: 14 },
  title: { fontFamily: fonts.black, fontSize: 30, letterSpacing: -0.8, color: colors.black, marginTop: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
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