import { useEffect, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import Constants from 'expo-constants';
import Button from '../components/Button';
import Chip from '../components/Chip';
import { getSummary, Summary } from '../api';
import { badgeFor, LevelBadge } from '../badges';
import { colors, fonts } from '../theme';

type Props = {
  nickname: string;
  onMyTrips: () => void;
  onLogout: () => void;
  onEditNickname: () => void;
  onHelp: () => void;
  onPrivacy: () => void;
  onBadges: () => void;
};

const EMAIL = 'hello@sabiroad.app';

export default function ProfileScreen({
  nickname,
  onMyTrips,
  onLogout,
  onEditNickname,
  onHelp,
  onPrivacy,
  onBadges,
}: Props) {
  const [summary, setSummary] = useState<Summary | null>(null);

  useEffect(() => {
    getSummary().then(setSummary);
  }, []);

  const code = summary?.referral_code ?? '';
  const level = summary?.level ?? 1;

  const shareCode = () =>
    Share.share({
      message: `I am mapping Abuja's roads with SabiRoad and earning airtime. Ask to join the community and mention my referral code ${code}.`,
    });

  const mail = (subject: string, body: string) =>
    Linking.openURL(`mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`).catch(() =>
      Alert.alert('No email app', `Please email us at ${EMAIL}.`),
    );

  const confirmLogout = () =>
    Alert.alert('Log out?', 'Trips saved on this phone that have not uploaded yet will stay here. To log back in you need your invite code.', [
      { text: 'Stay', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: onLogout },
    ]);

  const Row = ({ label, onPress }: { label: string; onPress: () => void }) => (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.listRow}>
      <Text style={styles.listText}>{label}</Text>
      <Text style={styles.chev}>›</Text>
    </Pressable>
  );

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <Pressable accessibilityRole="button" accessibilityLabel="Open my badges" onPress={onBadges} style={styles.header}>
        <LevelBadge level={level} size={72} />
        <View style={styles.flex}>
          <Text style={styles.nick}>{nickname || 'You'}</Text>
          <Text style={styles.level}>
            {summary ? `Level ${summary.level} · ${summary.level_name} · ${badgeFor(level).vehicle}` : '…'}
          </Text>
        </View>
      </Pressable>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Your referral code</Text>
        <Text style={styles.code}>{code || '······'}</Text>
        <Text style={styles.cardNote}>Share it with friends you invite. Referral rewards start soon.</Text>
        <Button label="Share my code" disabled={!code} onPress={shareCode} />
      </View>

      <Text style={styles.section}>Language</Text>
      <View style={styles.rowWrap}>
        <Chip label="English" selected onPress={() => undefined} />
        <Chip label="Pidgin (soon)" selected={false} disabled onPress={() => undefined} />
      </View>

      <Text style={styles.section}>More</Text>
      <Row label="My badges" onPress={onBadges} />
      <Row label="My trips" onPress={onMyTrips} />
      <Row label="Change nickname" onPress={onEditNickname} />
      <Row label="Trips not recording? Help" onPress={onHelp} />
      <Row label="Privacy Notice" onPress={onPrivacy} />
      <Row
        label="Ask us to delete my data"
        onPress={() =>
          mail('Delete my SabiRoad data', `Please delete my SabiRoad data.\nNickname: ${nickname}\n(Send this from an email you can be reached on.)`)
        }
      />
      <Row label="Contact us" onPress={() => mail('SabiRoad question', '')} />
      <Row label="Log out" onPress={confirmLogout} />

      <Text style={styles.version}>SabiRoad {Constants.expoConfig?.version ?? ''}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { padding: 24, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 8 },
  nick: { fontFamily: fonts.black, fontSize: 24, color: colors.black },
  level: { fontFamily: fonts.regular, fontSize: 14, color: colors.textSoft },
  card: { backgroundColor: colors.black, borderRadius: 22, padding: 20, gap: 8 },
  cardLabel: { fontFamily: fonts.regular, fontSize: 14, color: '#D4D4D4' },
  code: { fontFamily: fonts.black, fontSize: 34, letterSpacing: 6, color: colors.orange },
  cardNote: { fontFamily: fonts.regular, fontSize: 13, color: '#D4D4D4', marginBottom: 6 },
  section: { fontFamily: fonts.bold, fontSize: 18, color: colors.black, marginTop: 8 },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 56,
    borderWidth: 2,
    borderColor: '#E5E5E5',
    borderRadius: 16,
    paddingHorizontal: 16,
  },
  listText: { fontFamily: fonts.semibold, fontSize: 16, color: colors.black },
  chev: { fontFamily: fonts.bold, fontSize: 22, color: '#6B6B6B' },
  version: { fontFamily: fonts.regular, fontSize: 13, color: '#6B6B6B', textAlign: 'center', marginTop: 8 },
});