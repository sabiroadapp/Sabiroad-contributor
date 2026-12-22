import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Button from '../components/Button';
import Screen from '../components/Screen';
import { colors, fonts } from '../theme';

type Props = {
  onAgree: () => void;
  onDecline: () => void;
};

const POINTS = [
  {
    title: 'What we collect',
    body: 'Your phone number, your trip details (stops, fare, vehicle, people on board) and your location while a trip is recording.',
  },
  {
    title: 'Why we collect it',
    body: 'To map routes, check them against other reports and send your rewards.',
  },
  {
    title: 'Who sees it',
    body: 'Only the SabiRoad team. Other people see routes, never your name or number. The leaderboard shows only your nickname.',
  },
  {
    title: 'Your choices',
    body: 'Location is recorded only while a trip is running. You can stop any time and ask us to delete your data.',
  },
];

export default function ConsentScreen({ onAgree, onDecline }: Props) {
  const [agreed, setAgreed] = useState(false);

  // TODO: open the hosted Privacy Notice once it is live on the website
  const openPrivacy = () =>
    Alert.alert('Privacy Notice', 'The full notice will be available here before launch.');

  return (
    <Screen style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.eyebrow}>Before you start</Text>
        <Text style={styles.title}>Your privacy, in plain words</Text>

        {POINTS.map((p, i) => (
          <View key={p.title} style={styles.card}>
            <View style={styles.num}>
              <Text style={styles.numText}>{i + 1}</Text>
            </View>
            <View style={styles.flex}>
              <Text style={styles.cardTitle}>{p.title}</Text>
              <Text style={styles.cardBody}>{p.body}</Text>
            </View>
          </View>
        ))}

        <View style={styles.info}>
          <Text style={styles.infoText}>
            Your number is also visible to members of the SabiRoad WhatsApp community you joined.
          </Text>
        </View>

        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: agreed }}
          onPress={() => setAgreed(!agreed)}
          style={styles.checkRow}
        >
          <View style={[styles.box, agreed && styles.boxOn]}>
            {agreed && <Text style={styles.tick}>✓</Text>}
          </View>
          <Text style={styles.checkText}>
            I understand and agree to the{' '}
            <Text style={styles.link} onPress={openPrivacy}>
              Privacy Notice
            </Text>
            .
          </Text>
        </Pressable>

        <Button label="Agree and continue" disabled={!agreed} onPress={onAgree} />
        <Button label="Not now" variant="text" onPress={onDecline} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  flex: { flex: 1 },
  scroll: { padding: 24, gap: 14 },
  eyebrow: { fontFamily: fonts.semibold, fontSize: 14, color: colors.textSoft },
  title: { fontFamily: fonts.black, fontSize: 30, letterSpacing: -0.8, color: colors.black },
  card: {
    flexDirection: 'row',
    gap: 14,
    borderWidth: 2,
    borderColor: '#E5E5E5',
    borderRadius: 18,
    padding: 16,
  },
  num: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numText: { fontFamily: fonts.black, fontSize: 18, color: colors.black },
  cardTitle: { fontFamily: fonts.bold, fontSize: 17, color: colors.black },
  cardBody: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.textSoft, marginTop: 2 },
  info: { backgroundColor: colors.infoBg, borderRadius: 14, padding: 14 },
  infoText: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.infoText },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  box: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.black },
  tick: { color: colors.white, fontSize: 18, fontFamily: fonts.bold },
  checkText: { flex: 1, fontFamily: fonts.regular, fontSize: 15, lineHeight: 21, color: colors.black },
  link: { fontFamily: fonts.semibold, color: '#2563EB', textDecorationLine: 'underline' },
});
