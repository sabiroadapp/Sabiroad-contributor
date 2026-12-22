import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Button from '../components/Button';
import Chip from '../components/Chip';
import Screen from '../components/Screen';
import { colors, fonts } from '../theme';

type Props = {
  onBack: () => void;
  onDone: () => void;
};

const NETWORKS = ['MTN', 'Airtel', 'Glo', '9mobile'] as const;
type Network = (typeof NETWORKS)[number];

// TODO: real values come from the points maths and the reward settings in Supabase
const BALANCE = 860;
const PHONE = '+234 803 123 4567';
const AMOUNTS = [
  { naira: 200, pts: 200 },
  { naira: 500, pts: 500 },
  { naira: 800, pts: 800 },
];

export default function RedeemScreen({ onBack, onDone }: Props) {
  const [network, setNetwork] = useState<Network>('MTN');
  const [pts, setPts] = useState(500);
  const chosen = AMOUNTS.find((a) => a.pts === pts) ?? AMOUNTS[0];

  const confirm = () => {
    // TODO: send this redeem request to Supabase
    Alert.alert('Request sent', `We will send ₦${chosen.naira} ${network} airtime to ${PHONE}.`, [
      { text: 'OK', onPress: onDone },
    ]);
  };

  return (
    <Screen style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Button label="Back" variant="text" onPress={onBack} />
        <Text style={styles.sub}>You have {BALANCE} pts</Text>
        <Text style={styles.title}>Redeem points</Text>

        <Text style={styles.label}>Network</Text>
        <View style={styles.row}>
          {NETWORKS.map((n) => (
            <Chip key={n} label={n} selected={network === n} onPress={() => setNetwork(n)} />
          ))}
        </View>

        <Text style={styles.label}>Airtime amount</Text>
        {AMOUNTS.map((a) => {
          const on = a.pts === pts;
          const locked = a.pts > BALANCE;
          return (
            <Pressable
              key={a.pts}
              accessibilityRole="radio"
              accessibilityState={{ selected: on, disabled: locked }}
              disabled={locked}
              onPress={() => setPts(a.pts)}
              style={[styles.option, on && styles.optionOn, locked && styles.optionLocked]}
            >
              <Text style={styles.optionTitle}>₦{a.naira}</Text>
              <Text style={styles.optionSub}>{a.pts} pts</Text>
            </Pressable>
          );
        })}

        <View style={styles.info}>
          <Text style={styles.infoText}>Airtime goes to {PHONE}. We will confirm when it is sent.</Text>
        </View>
        <Text style={styles.hint}>Cash transfer is coming later. Point values here are examples.</Text>

        <View style={styles.spacer} />
        <Button label={`Redeem ${chosen.pts} pts`} onPress={confirm} />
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
  info: { backgroundColor: colors.infoBg, borderRadius: 14, padding: 14 },
  infoText: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.infoText },
  hint: { fontFamily: fonts.regular, fontSize: 14, color: '#6B6B6B' },
});