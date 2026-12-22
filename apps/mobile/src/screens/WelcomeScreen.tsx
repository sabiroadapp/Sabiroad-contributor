import { Image, StyleSheet, Text, View } from 'react-native';
import Screen from '../components/Screen';
import Button from '../components/Button';
import { colors, fonts } from '../theme';

type Props = {
  onStart: () => void;
  onHaveCode: () => void;
};

export default function WelcomeScreen({ onStart, onHaveCode }: Props) {
  return (
    <Screen style={styles.root}>
      <View style={styles.center}>
        <View style={styles.logoCard}>
          <Image
            source={require('../../assets/mark-orange.png')}
            style={styles.logo}
            resizeMode="contain"
            accessibilityLabel="SabiRoad tricycle logo"
          />
        </View>
        <Text style={styles.title}>SabiRoad</Text>
        <Text style={styles.tagline}>Move like a local.</Text>
        <Text style={styles.body}>
          Know the route, the fare and the wait. Help map the road and get rewarded.
        </Text>
      </View>
      <Button label="Get started" variant="dark" onPress={onStart} />
      <Button label="I have an invite code" variant="text" onPress={onHaveCode} />
      <Text style={styles.note}>Invite only for now</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.orange, paddingHorizontal: 32, paddingBottom: 16 },
  center: { flex: 1, justifyContent: 'center', gap: 16 },
  logoCard: {
    width: 120,
    height: 120,
    borderRadius: 30,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: { width: 88, height: 62 },
  title: { fontFamily: fonts.black, fontSize: 48, letterSpacing: -1.5, color: colors.black, marginTop: 8 },
  tagline: { fontFamily: fonts.bold, fontSize: 24, color: colors.black },
  body: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 26, color: colors.black, maxWidth: 300 },
  note: { fontFamily: fonts.regular, fontSize: 13, textAlign: 'center', color: colors.black, marginTop: 8 },
});
