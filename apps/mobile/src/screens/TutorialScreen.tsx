import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Button from '../components/Button';
import Screen from '../components/Screen';
import { colors, fonts } from '../theme';

type Props = {
  onDone: () => void;
};

const STEPS = [
  {
    title: 'Record a trip',
    body: 'Pick where you are, choose the vehicle, enter the fare and tap Start journey. It works offline.',
  },
  {
    title: 'We check it',
    body: 'Reports from different people are compared automatically. Matching routes become verified.',
    badge: 'Verified',
  },
  {
    title: 'Earn points',
    body: 'Points turn into airtime. New routes earn the most.',
  },
];

export default function TutorialScreen({ onDone }: Props) {
  return (
    <Screen style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>How SabiRoad works</Text>

        {STEPS.map((s, i) => (
          <View key={s.title} style={styles.card}>
            <View style={styles.num}>
              <Text style={styles.numText}>{i + 1}</Text>
            </View>
            <View style={styles.flex}>
              <Text style={styles.cardTitle}>{s.title}</Text>
              <Text style={styles.cardBody}>{s.body}</Text>
              {s.badge && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{s.badge}</Text>
                </View>
              )}
            </View>
          </View>
        ))}

        <View style={styles.spacer} />
        <Button label="Got it, let's go" onPress={onDone} />
        <Button label="Skip" variant="text" onPress={onDone} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, padding: 24, gap: 16 },
  title: { fontFamily: fonts.black, fontSize: 30, letterSpacing: -0.8, color: colors.black, marginTop: 8 },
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
  cardTitle: { fontFamily: fonts.bold, fontSize: 18, color: colors.black },
  cardBody: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.textSoft, marginTop: 4 },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#DCFCE7',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginTop: 8,
  },
  badgeText: { fontFamily: fonts.bold, fontSize: 13, color: '#166534' },
  spacer: { flex: 1 },
});