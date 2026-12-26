import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Button from '../components/Button';
import { getRoutesNeeded, getSummary, NeededRoute, Summary } from '../api';
import { LevelBadge } from '../badges';
import { pendingCount } from '../db';
import { colors, fonts } from '../theme';

type Props = {
  name: string;
  onRecord: () => void;
  onManual: () => void;
  onTrips: () => void;
  onBadges: () => void;
};

const withCommas = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export default function HomeScreen({ name, onRecord, onManual, onTrips, onBadges }: Props) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [routes, setRoutes] = useState<NeededRoute[] | null>(null);
  const [waiting, setWaiting] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    pendingCount()
      .then((n) => alive && setWaiting(n))
      .catch(() => undefined);
    Promise.all([getSummary(), getRoutesNeeded(8)]).then(([s, r]) => {
      if (!alive) return;
      setSummary(s);
      setRoutes(r);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const total = summary?.points_total ?? 0;
  const next = summary?.next_level_at ?? null;
  const from = summary?.level_from ?? 0;
  const progress = next === null ? 1 : Math.max(0, Math.min(1, (total - from) / Math.max(1, next - from)));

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

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Your points and badge. Tap to see all badges"
        onPress={onBadges}
        style={styles.pointsCard}
      >
        <View style={styles.pointsTop}>
          <View style={styles.flex}>
            <Text style={styles.pointsLabel}>Your points</Text>
            <Text style={styles.points}>{summary ? withCommas(summary.points_available) : loading ? '…' : '—'}</Text>
            {summary && (
              <Text style={styles.level}>
                Level {summary.level} · {summary.level_name}
              </Text>
            )}
          </View>
          {summary && <LevelBadge level={summary.level} size={64} />}
        </View>
        {summary ? (
          <>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${progress * 100}%` }]} />
            </View>
            <Text style={styles.toNext}>
              {next === null ? 'Top level reached' : `${withCommas(next - total)} points to the next badge`}
            </Text>
            {summary.reports_waiting > 0 && (
              <Text style={styles.toNext}>
                {summary.reports_waiting} {summary.reports_waiting === 1 ? 'report is' : 'reports are'} waiting to be verified
              </Text>
            )}
          </>
        ) : (
          !loading && <Text style={styles.toNext}>Connect to the internet to see your points.</Text>
        )}
      </Pressable>

      <Button label="+ Record a trip" onPress={onRecord} />
      <Button label="Add a route you know (no GPS)" variant="text" onPress={onManual} />

      <Text style={styles.section}>Routes needed</Text>
      {routes !== null && routes.length === 0 && (
        <Text style={styles.empty}>
          No routes are waiting for reports yet. Record a trip anywhere and help build the map.
        </Text>
      )}
      {routes?.map((r) => (
        <View key={r.connection_id} style={styles.route}>
          <View style={styles.flex}>
            <Text style={styles.routeTitle}>
              {r.from_name} to {r.to_name}
            </Text>
            <Text style={styles.routeSub}>{r.vehicle}</Text>
          </View>
          <View style={styles.chip}>
            <Text style={styles.chipText}>
              {r.is_new ? 'New · ' : ''}
              {r.reward} pts
            </Text>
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
  pointsTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pointsLabel: { fontFamily: fonts.regular, fontSize: 14, color: '#D4D4D4' },
  points: { fontFamily: fonts.black, fontSize: 40, letterSpacing: -1, color: colors.orange },
  level: { fontFamily: fonts.regular, fontSize: 14, color: colors.white, marginTop: 2 },
  track: { height: 8, borderRadius: 4, backgroundColor: '#404040', marginTop: 12 },
  fill: { height: 8, borderRadius: 4, backgroundColor: colors.orange },
  toNext: { fontFamily: fonts.regular, fontSize: 13, color: '#D4D4D4', marginTop: 8 },
  section: { fontFamily: fonts.bold, fontSize: 18, color: colors.black, marginTop: 4 },
  empty: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.textSoft },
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