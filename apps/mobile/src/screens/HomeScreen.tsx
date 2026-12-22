import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Button from '../components/Button';
import { pendingCount } from '../db';
import { colors, fonts } from '../theme';

type Props = {
  name: string;
  onRecord: () => void;
  onManual: () => void;
  onTrips: () => void;
};

// TODO: replace this sample data with real data from Supabase
const DEMO = { points: 1240, level: 'Level 2 · Navigator', toNext: 260, progress: 0.68 };

const ROUTES = [
  { id: '1', title: 'Jabi to Wuse', sub: 'Keke', reward: 'New · 250 pts' },
  { id: '2', title: 'Lugbe to Area 1', sub: 'Bus', reward: '200 pts' },
  { id: '3', title: 'Kubwa to Utako', sub: 'Taxi', reward: '200 pts' },
];

const withCommas = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export default function HomeScreen({ name, onRecord, onManual, onTrips }: Props) {
  const [waiting, setWaiting] = useState(0);

  useEffect(() => {
    pendingCount()
      .then(setWaiting)
      .catch(() => setWaiting(0));
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={styles.header}>
        <Image
          source={require('../../assets/mark-orange.png')}
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="SabiRoad logo"
        />
        <Text style={styles.hi}>Hi, {name || 'there'}</Text>
      </View>

      {waiting > 0 && (
        <Pressable accessibilityRole="button" onPress={onTrips} style={styles.banner}>
          <Text style={styles.bannerText}>
            {waiting} {waiting === 1 ? 'item is' : 'items are'} saved on this phone, waiting to upload. Tap to see.
          </Text>
        </Pressable>
      )}

      <View style={styles.pointsCard}>
        <Text style={styles.pointsLabel}>Your points</Text>
        <Text style={styles.points}>{withCommas(DEMO.points)}</Text>
        <Text style={styles.level}>{DEMO.level}</Text>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${DEMO.progress * 100}%` }]} />
        </View>
        <Text style={styles.toNext}>{DEMO.toNext} points to Level 3</Text>
      </View>

      <Button label="+ Record a trip" onPress={onRecord} />
      <Button label="Add a route you know (no GPS)" variant="text" onPress={onManual} />

      <Text style={styles.section}>Routes needed</Text>
      {ROUTES.map((r) => (
        <View key={r.id} style={styles.route}>
          <View style={styles.flex}>
            <Text style={styles.routeTitle}>{r.title}</Text>
            <Text style={styles.routeSub}>{r.sub}</Text>
          </View>
          <View style={styles.chip}>
            <Text style={styles.chipText}>{r.reward}</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { padding: 24, gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  logo: { width: 36, height: 25 },
  hi: { fontFamily: fonts.bold, fontSize: 22, color: colors.black },
  banner: { backgroundColor: colors.infoBg, borderRadius: 14, padding: 14 },
  bannerText: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 21, color: colors.infoText },
  pointsCard: { backgroundColor: colors.black, borderRadius: 22, padding: 20 },
  pointsLabel: { fontFamily: fonts.regular, fontSize: 14, color: '#D4D4D4' },
  points: { fontFamily: fonts.black, fontSize: 40, letterSpacing: -1, color: colors.orange },
  level: { fontFamily: fonts.regular, fontSize: 14, color: colors.white, marginTop: 2 },
  track: { height: 8, borderRadius: 4, backgroundColor: '#404040', marginTop: 12 },
  fill: { height: 8, borderRadius: 4, backgroundColor: colors.orange },
  toNext: { fontFamily: fonts.regular, fontSize: 13, color: '#D4D4D4', marginTop: 8 },
  section: { fontFamily: fonts.bold, fontSize: 18, color: colors.black, marginTop: 4 },
  route: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 2,
    borderColor: '#E5E5E5',
    borderRadius: 18,
    padding: 16,
  },
  routeTitle: { fontFamily: fonts.bold, fontSize: 16, color: colors.black },
  routeSub: { fontFamily: fonts.regular, fontSize: 14, color: colors.textSoft, marginTop: 2 },
  chip: { backgroundColor: '#FFE9D6', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 },
  chipText: { fontFamily: fonts.bold, fontSize: 13, color: colors.black },
});