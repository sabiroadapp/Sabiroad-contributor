import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Button from '../components/Button';
import { getLedger, getSummary, LedgerRow, Summary } from '../api';
import { colors, fonts } from '../theme';

type Props = {
  onRedeem: () => void;
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const shortDate = (iso: string) => {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
};

export default function RewardsScreen({ onRedeem }: Props) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [ledger, setLedger] = useState<LedgerRow[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    Promise.all([getSummary(), getLedger(30)]).then(([s, l]) => {
      if (!alive) return;
      setSummary(s);
      setLedger(l);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <Text style={styles.title}>Rewards</Text>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Ready to redeem</Text>
        <Text style={styles.points}>{summary ? `${summary.points_available} pts` : loading ? '…' : '—'}</Text>
        {summary && summary.reports_waiting > 0 ? (
          <Text style={styles.cardLabel}>
            {summary.reports_waiting} {summary.reports_waiting === 1 ? 'report' : 'reports'} waiting to be verified
          </Text>
        ) : !summary && !loading ? (
          <Text style={styles.cardLabel}>Connect to the internet to see your points.</Text>
        ) : null}
      </View>

      <Button label="Redeem points" onPress={onRedeem} />

      <Text style={styles.section}>Activity</Text>
      {ledger !== null && ledger.length === 0 && (
        <Text style={styles.empty}>
          Nothing yet. When other people confirm your routes, your points show up here.
        </Text>
      )}
      {ledger?.map((a) => (
        <View key={a.id} style={styles.row}>
          <View style={styles.flex}>
            <Text style={styles.rowTitle}>{a.title}</Text>
            <Text style={styles.rowSub}>{shortDate(a.created_at)}</Text>
          </View>
          <View style={styles.right}>
            <Text style={styles.rowPts}>
              {a.points > 0 ? '+' : ''}
              {a.points}
            </Text>
            <View style={[styles.chip, a.points > 0 ? styles.chipGood : styles.chipOther]}>
              <Text style={[styles.chipText, a.points > 0 ? styles.chipTextGood : styles.chipTextOther]}>
                {a.points > 0 ? 'Verified' : 'Redeemed'}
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
  empty: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.textSoft },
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
  chipOther: { backgroundColor: '#F3F4F6' },
  chipText: { fontFamily: fonts.bold, fontSize: 12 },
  chipTextGood: { color: '#166534' },
  chipTextOther: { color: '#4B5563' },
});