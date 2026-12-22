import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Button from '../components/Button';
import { colors, fonts } from '../theme';

type Props = {
  onRedeem: () => void;
};

// TODO: replace this sample data with real points from Supabase
const READY = 860;
const PENDING = 380;

type Item = { id: string; title: string; sub: string; status: 'verified' | 'pending'; pts: number };

const ACTIVITY: Item[] = [
  { id: '1', title: 'Jabi to Wuse', sub: 'Keke · today', status: 'verified', pts: 250 },
  { id: '2', title: 'Lugbe to Area 1', sub: 'Bus · yesterday', status: 'pending', pts: 200 },
  { id: '3', title: 'Referral: Chidi', sub: 'Unlocks after 2 verified routes', status: 'pending', pts: 100 },
];

export default function RewardsScreen({ onRedeem }: Props) {
  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <Text style={styles.title}>Rewards</Text>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Ready to redeem</Text>
        <Text style={styles.points}>{READY} pts</Text>
        <Text style={styles.cardLabel}>{PENDING} pts pending verification</Text>
      </View>

      <Button label="Redeem points" onPress={onRedeem} />

      <Text style={styles.section}>Activity</Text>
      {ACTIVITY.map((a) => (
        <View key={a.id} style={styles.row}>
          <View style={styles.flex}>
            <Text style={styles.rowTitle}>{a.title}</Text>
            <Text style={styles.rowSub}>{a.sub}</Text>
          </View>
          <View style={styles.right}>
            <Text style={styles.rowPts}>+{a.pts}</Text>
            <View style={[styles.chip, a.status === 'verified' ? styles.chipGood : styles.chipPending]}>
              <Text style={[styles.chipText, a.status === 'verified' ? styles.chipTextGood : styles.chipTextPending]}>
                {a.status === 'verified' ? 'Verified' : 'Pending'}
              </Text>
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { padding: 24, gap: 16 },
  title: { fontFamily: fonts.black, fontSize: 30, letterSpacing: -0.8, color: colors.black, marginTop: 8 },
  card: { backgroundColor: colors.black, borderRadius: 22, padding: 20 },
  cardLabel: { fontFamily: fonts.regular, fontSize: 14, color: '#D4D4D4' },
  points: { fontFamily: fonts.black, fontSize: 40, letterSpacing: -1, color: colors.orange },
  section: { fontFamily: fonts.bold, fontSize: 18, color: colors.black, marginTop: 4 },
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
  right: { alignItems: 'flex-end', gap: 4 },
  rowPts: { fontFamily: fonts.black, fontSize: 16, color: colors.black },
  chip: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  chipGood: { backgroundColor: '#DCFCE7' },
  chipPending: { backgroundColor: '#F3F4F6' },
  chipText: { fontFamily: fonts.bold, fontSize: 12 },
  chipTextGood: { color: '#166534' },
  chipTextPending: { color: '#4B5563' },
});