import { ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Location from 'expo-location';
import Button from '../components/Button';
import Screen from '../components/Screen';
import { colors, fonts } from '../theme';

type Props = {
  onDone: () => void;
  onCancel: () => void;
};

const POINTS = [
  { title: 'Only during a trip', body: 'SabiRoad records your location from "Start journey" to "I have arrived". Never otherwise.' },
  { title: 'Works with the screen off', body: 'Android may ask for "Allow all the time". Choose it so recording continues while your phone is locked.' },
  { title: 'A notification will show', body: 'While recording, you will see a SabiRoad notification. That tells you it is working.' },
];

export default function LocationExplainerScreen({ onDone, onCancel }: Props) {
  const allow = async () => {
    try {
      await Location.requestForegroundPermissionsAsync();
    } catch {
      // the Record screen will ask again if needed
    }
    onDone();
  };

  return (
    <Screen style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>SabiRoad needs your location</Text>
        <Text style={styles.sub}>It is how we know where the route goes.</Text>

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

        <View style={styles.spacer} />
        <Button label="Allow location" onPress={allow} />
        <Button label="Not now" variant="text" onPress={onCancel} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, padding: 24, gap: 14 },
  spacer: { flex: 1, minHeight: 8 },
  title: { fontFamily: fonts.black, fontSize: 30, letterSpacing: -0.8, color: colors.black, marginTop: 8 },
  sub: { fontFamily: fonts.regular, fontSize: 16, color: colors.textSoft },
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