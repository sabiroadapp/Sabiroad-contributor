import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import Button from '../components/Button';
import Screen from '../components/Screen';
import { colors, fonts } from '../theme';

type Props = {
  onBack: () => void;
};

const STEPS = [
  {
    title: 'Allow location all the time',
    body: 'Open SabiRoad settings, tap Location, and choose "Allow all the time". Without it, recording can stop when the screen turns off.',
  },
  {
    title: 'Turn off battery saving for SabiRoad',
    body: 'In your phone settings, find Battery (or App battery usage), pick SabiRoad, and choose "Unrestricted" or "No restrictions". The wording is a little different on each phone.',
  },
  {
    title: 'Lock SabiRoad in recent apps',
    body: 'On many phones you can open recent apps, tap the SabiRoad icon or its menu, and choose Lock. That stops the phone from closing it to save memory.',
  },
  {
    title: 'Do not swipe it away during a trip',
    body: 'Swiping the app away can stop the recording. Leave it running until you tap "I have arrived".',
  },
  {
    title: 'Look for the notification',
    body: 'While a trip is recording you should see a SabiRoad notification. If it disappears, open the app and check your trip.',
  },
];

export default function HelpScreen({ onBack }: Props) {
  return (
    <Screen style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Button label="Back" variant="text" onPress={onBack} />
        <Text style={styles.title}>Trips not recording?</Text>
        <Text style={styles.sub}>
          Some phones close apps in the background to save battery. These steps keep SabiRoad running on your journey.
        </Text>

        {STEPS.map((s, i) => (
          <View key={s.title} style={styles.card}>
            <View style={styles.num}>
              <Text style={styles.numText}>{i + 1}</Text>
            </View>
            <View style={styles.flex}>
              <Text style={styles.cardTitle}>{s.title}</Text>
              <Text style={styles.cardBody}>{s.body}</Text>
            </View>
          </View>
        ))}

        <View style={styles.spacer} />
        <Button label="Open SabiRoad settings" onPress={() => Linking.openSettings()} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, padding: 24, gap: 14 },
  spacer: { flex: 1, minHeight: 8 },
  title: { fontFamily: fonts.black, fontSize: 30, letterSpacing: -0.8, color: colors.black },
  sub: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, color: colors.textSoft },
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
});