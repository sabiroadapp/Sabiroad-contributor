import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Button from '../components/Button';
import Screen from '../components/Screen';
import { colors, fonts } from '../theme';

type Props = {
  onBack: () => void;
};

// TODO: replace with the final text once the lawyer has reviewed it
const SECTIONS = [
  {
    title: 'Who we are',
    body: 'SabiRoad is run by SABIROAD MOBILITY TECHNOLOGIES LIMITED in Nigeria. You can reach us at hello@sabiroad.app.',
  },
  {
    title: 'What we collect',
    body: 'Your phone number and nickname. The trips and routes you record: stop names, landmarks, vehicle, fare, number of people on board and travel time. Your location, only while a trip is recording. Your points and airtime requests.',
  },
  {
    title: 'Why we collect it',
    body: 'To build and check a map of public transport routes, fares and waiting times, to stop fake reports, and to send your rewards.',
  },
  {
    title: 'Who sees it',
    body: 'The SabiRoad team. Other people see routes, fares and times, never your name or phone number. The leaderboard shows only your nickname. Your number is also visible to other members of the SabiRoad WhatsApp community you joined. We do not sell your personal information.',
  },
  {
    title: 'Automatic checks',
    body: 'We compare reports automatically to decide whether a route is verified, and we may hold back points when a report fails the checks. You can ask for a person to review any decision about your rewards.',
  },
  {
    title: 'Your choices',
    body: 'You can ask for a copy of your information, ask us to correct or delete it, or withdraw your consent at any time. Email hello@sabiroad.app. You also have the right to complain to the Nigeria Data Protection Commission.',
  },
  {
    title: 'Pilot version',
    body: 'This is the notice for our pilot. If we change it in a way that matters, we will tell you in the app first.',
  },
];

export default function PrivacyScreen({ onBack }: Props) {
  return (
    <Screen style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Button label="Back" variant="text" onPress={onBack} />
        <Text style={styles.title}>Privacy Notice</Text>
        {SECTIONS.map((s) => (
          <View key={s.title} style={styles.block}>
            <Text style={styles.heading}>{s.title}</Text>
            <Text style={styles.body}>{s.body}</Text>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  scroll: { padding: 24, gap: 14 },
  title: { fontFamily: fonts.black, fontSize: 30, letterSpacing: -0.8, color: colors.black },
  block: { gap: 4 },
  heading: { fontFamily: fonts.bold, fontSize: 17, color: colors.black },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 23, color: colors.textSoft },
});