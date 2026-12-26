import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Button from '../components/Button';
import Field from '../components/Field';
import Screen from '../components/Screen';
import { colors, fonts } from '../theme';

type Props = {
  // returns an error message to show, or null when it worked
  onSubmit: (nickname: string) => Promise<string | null>;
  // set when changing an existing nickname
  onBack?: () => void;
  initial?: string;
};

const VALID = /^[A-Za-z0-9_]{3,16}$/;

export default function NicknameScreen({ onSubmit, onBack, initial = '' }: Props) {
  const [nick, setNick] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');

  const clean = nick.trim();
  const phoneLike = /\d{7,}/.test(clean);
  const ok = VALID.test(clean) && !phoneLike;
  const changing = onBack !== undefined;

  let error = serverError;
  if (error === '' && clean.length > 0) {
    if (phoneLike) error = 'Please do not use a phone number.';
    else if (!VALID.test(clean)) error = 'Use 3 to 16 letters, numbers or underscores.';
  }

  const submit = async () => {
    setBusy(true);
    setServerError('');
    const message = await onSubmit(clean);
    if (message) {
      setServerError(message);
      setBusy(false);
    }
  };

  return (
    <Screen style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {changing && <Button label="Back" variant="text" onPress={onBack} />}
        <Text style={styles.title}>{changing ? 'Change your nickname' : 'Pick a nickname'}</Text>
        <Text style={styles.sub}>
          This is the only name other people see, on the leaderboard. Do not use your real name or phone number.
        </Text>

        <Field
          label="Nickname"
          value={nick}
          onChangeText={(t) => {
            setNick(t);
            setServerError('');
          }}
          placeholder="e.g. AbujaRider"
          maxLength={16}
        />
        {error.length > 0 && <Text style={styles.error}>{error}</Text>}

        {!changing && (
          <View style={styles.info}>
            <Text style={styles.infoText}>You can change it later in Profile.</Text>
          </View>
        )}

        <View style={styles.spacer} />
        <Button
          label={busy ? 'Saving…' : changing ? 'Save nickname' : 'Continue'}
          disabled={!ok || busy}
          onPress={submit}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  scroll: { flexGrow: 1, padding: 24, gap: 14 },
  spacer: { flex: 1, minHeight: 8 },
  title: { fontFamily: fonts.black, fontSize: 30, letterSpacing: -0.8, color: colors.black, marginTop: 8 },
  sub: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, color: colors.textSoft },
  error: { fontFamily: fonts.medium, fontSize: 14, color: '#B91C1C' },
  info: { backgroundColor: colors.infoBg, borderRadius: 14, padding: 14 },
  infoText: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.infoText },
});