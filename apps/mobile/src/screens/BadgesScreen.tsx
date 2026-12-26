import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Button from '../components/Button';
import Screen from '../components/Screen';
import { getSummary, Summary } from '../api';
import { badgeFor, LevelBadge } from '../badges';
import { getLevels, LevelRow, STARTER_LEVELS } from '../levels';
import { colors, fonts } from '../theme';

type Props = {
  onBack: () => void;
};

export default function BadgesScreen({ onBack }: Props) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [levels, setLevels] = useState<LevelRow[]>(STARTER_LEVELS);

  useEffect(() => {
    getSummary().then(setSummary);
    getLevels().then(setLevels);
  }, []);

  const current = summary?.level ?? 1;
  const total = summary?.points_total ?? 0;
  const next = summary?.next_level_at ?? null;
  const from = summary?.level_from ?? 0;
  const progress = next === null ? 1 : Math.max(0, Math.min(1, (total - from) / Math.max(1, next - from)));
  const look = badgeFor(current);

  return (
    <Screen style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Button label="Back" variant="text" onPress={onBack} />
        <Text style={styles.title}>My badges</Text>

        <View style={styles.hero}>
          <LevelBadge level={current} size={120} />
          <Text style={styles.heroName}>{summary?.level_name ?? levels[0]?.name}</Text>
          <Text style={styles.heroSub}>
            Level {current} · {look.vehicle}
          </Text>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${progress * 100}%` }]} />
          </View>
          <Text style={styles.heroSub}>
            {next === null ? 'You reached the top level' : `${next - total} points to the next badge`}
          </Text>
        </View>

        <Text style={styles.section}>All levels</Text>
        {levels.map((l) => {
          const state = l.level < current ? 'Earned' : l.level === current ? 'Current' : 'Locked';
          const locked = l.level > current;
          return (
            <View key={l.level} style={[styles.row, l.level === current && styles.rowNow]}>
              <LevelBadge level={l.level} size={56} locked={locked} />
              <View style={styles.flex}>
                <Text style={styles.rowTitle}>{l.name}</Text>
                <Text style={styles.rowSub}>
                  {badgeFor(l.level).vehicle} · from {l.from_points} points
                </Text>
              </View>
              <View style={[styles.chip, locked ? styles.chipOff : styles.chipOn]}>
                <Text style={[styles.chipText, locked ? styles.chipTextOff : styles.chipTextOn]}>{state}</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  flex: { flex: 1 },
  scroll: { padding: 24, gap: 14 },
  title: { fontFamily: fonts.black, fontSize: 30, letterSpacing: -0.8, color: colors.black },
  hero: { alignItems: 'center', gap: 8, backgroundColor: '#FAFAFA', borderRadius: 22, padding: 24 },
  heroName: { fontFamily: fonts.black, fontSize: 26, color: colors.black, marginTop: 8 },
  heroSub: { fontFamily: fonts.regular, fontSize: 14, color: colors.textSoft },
  track: { height: 8, borderRadius: 4, backgroundColor: '#E5E5E5', alignSelf: 'stretch', marginTop: 4 },
  fill: { height: 8, borderRadius: 4, backgroundColor: colors.orange },
  section: { fontFamily: fonts.bold, fontSize: 18, color: colors.black, marginTop: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 2,
    borderColor: '#E5E5E5',
    borderRadius: 18,
    padding: 14,
  },
  rowNow: { borderColor: colors.orange, backgroundColor: '#FFF3E8' },
  rowTitle: { fontFamily: fonts.bold, fontSize: 16, color: colors.black },
  rowSub: { fontFamily: fonts.regular, fontSize: 13, color: colors.textSoft, marginTop: 2 },
  chip: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  chipOn: { backgroundColor: '#DCFCE7' },
  chipOff: { backgroundColor: '#F3F4F6' },
  chipText: { fontFamily: fonts.bold, fontSize: 12 },
  chipTextOn: { color: '#166534' },
  chipTextOff: { color: '#4B5563' },
});