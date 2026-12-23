import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Button from '../components/Button';
import Chip from '../components/Chip';
import Screen from '../components/Screen';
import { getSummary, requestRedeem, Summary } from '../api';
import { colors, fonts } from '../theme';

type Props = {
  onBack: () => void;
  onDone: () => void;
};

const NETWORKS = ['MTN', 'Airtel', 'Glo', '9mobile'] as const;
type Network = (typeof NETWORKS)[number];

const NAIRA_OPTIONS = [200, 500, 1000];

const prettyPhone = (p: string) => p.replace(/^\+234(\d{3})(\d{3})(\d{4})$/, '+234 $1 $2 $3');

export default function RedeemScreen({ onBack, onDone }: Props) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [network, setNetwork] = useState<Network>('MTN');
  const [naira, setNaira] = useState(0);
  const [busy, setBusy] = useState(false);

  const rate = summary?.points_per_naira ?? 1;
  const balance = summary?.points_available ?? 0;
  const min = summary?.redeem_minimum ?? 0;
  const options = NAIRA_OPTIONS.map((n) => ({ naira: n, pts: Math.ceil(n * rate) }));
  const allowed = (o: { pts: number }) => o.pts <= balance && o.pts >= min;
  const chosen = options.find((o) => o.naira === naira && allowed(o));

  useEffect(() => {
    getSummary().then((s) => {
      setSummary(s);
      setLoading(false);
      if (s) {
        const first = NAIRA_OPTIONS.map((n) => ({ naira: n, pts: Math.ceil(n * s.points_per_naira) })).find(
          (o) => o.pts <= s.points_available && o.pts >= s.redeem_minimum,
        );
        setNaira(first?.naira ?? 0);
      }
    });
  }, []);

  const confirm = async () => {
    if (!chosen || busy) return;
    setBusy(true);
    const r = await requestRedeem(network, chosen.pts);
    setBusy(false);
    if (r.ok) {
      Alert.alert('Request sent', `We will send ₦${r.naira ?? chosen.naira} ${network} airtime to your number and confirm when it is sent.`, [
        { text: 'OK', onPress: onDone },
      ]);
    } else {
      Alert.alert('Could not redeem', r.message ?? 'Please try again.');
    }
  };

  return (
    <Screen style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Button label="Back" variant="text" onPress={onBack} />
        <Text style={styles.sub}>{summary ? `You have ${balance} pts` : loading ? 'Loading…' : 'No connection'}</Text>
        <Text style={styles.title}>Redeem points</Text>

        <Text style={styles.label}>Network</Text>
        <View style={styles.row}>
          {NETWORKS.map((n) => (
            <Chip key={n} label={n} selected={network === n} onPress={() => setNetwork(n)} />
          ))}
        </View>

        <Text style={styles.label}>Airtime amount</Text>
        {options.map((o) => {
          const on = o.naira === naira;
          const ok = allowed(o);
          return (
            <Pressable
              key={o.naira}
              accessibilityRole="radio"
              accessibilityState={{ selected: on, disabled: !ok }}
              disabled={!ok}
              onPress={() => setNaira(o.naira)}
              style={[styles.option, on && ok && styles.optionOn, !ok && styles.optionLocked]}
            >
              <Text style={styles.optionTitle}>₦{o.naira}</Text>
              <Text style={styles.optionSub}>{o.pts} pts</Text>
            </Pressable>
          );
        })}

        {summary && !options.some(allowed) && (
          <View style={styles.warn}>
            <Text style={styles.warnText}>
              {balance < min
                ? `You need at least ${min} points to redeem. Keep recording routes.`
                : 'You do not have enough points for these amounts yet.'}
            </Text>
          </View>
        )}

        {summary && (
          <View style={styles.info}>
            <Text style={styles.infoText}>
              Airtime goes to {prettyPhone(summary.phone)}. We will confirm when it is sent.
            </Text>
          </View>
        )}
        <Text style={styles.hint}>Cash transfer is coming later.</Text>

        <View style={styles.spacer} />
        <Button
          label={busy ? 'Sending…' : chosen ? `Redeem ${chosen.pts} pts` : 'Redeem'}
          disabled={!chosen || busy}
          onPress={confirm}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  scroll: { flexGrow: 1, padding: 24, gap: 14 },
  spacer: { flex: 1, minHeight: 8 },
  sub: { fontFamily: fonts.semibold, fontSize: 14, color: colors.textSoft },
  title: { fontFamily: fonts.black, fontSize: 30, letterSpacing: -0.8, color: colors.black },
  label: { fontFamily: fonts.semibold, fontSize: 14, color: '#444444', marginTop: 4 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E5E5E5',
    borderRadius: 18,
    padding: 16,
    minHeight: 56,
  },
  optionOn: { borderColor: colors.black },
  optionLocked: { opacity: 0.4 },
  optionTitle: { fontFamily: fonts.bold, fontSize: 18, color: colors.black },
  optionSub: { fontFamily: fonts.regular, fontSize: 14, color: colors.textSoft },
  warn: { backgroundColor: '#FEF3C7', borderRadius: 14, padding: 14 },
  warnText: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 21, color: '#92400E' },
  info: { backgroundColor: colors.infoBg, borderRadius: 14, padding: 14 },
  infoText: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.infoText },
  hint: { fontFamily: fonts.regular, fontSize: 14, color: '#6B6B6B' },
});