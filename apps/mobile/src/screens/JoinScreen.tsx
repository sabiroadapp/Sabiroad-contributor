import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Button from '../components/Button';
import Screen from '../components/Screen';
import { colors, fonts } from '../theme';

type Props = {
  onBack: () => void;
  // returns an error message to show, or null when it worked
  onSubmit: (phone: string, code: string, referral: string) => Promise<string | null>;
};

const NG_PHONE = /^(\+?234|0)[789][01]\d{8}$/;

function toE164(raw: string): string {
  if (raw.startsWith('+')) return raw;
  if (raw.startsWith('234')) return `+${raw}`;
  return `+234${raw.slice(1)}`;
}

export default function JoinScreen({ onBack, onSubmit }: Props) {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [referral, setReferral] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const cleanPhone = phone.replace(/[\s-]/g, '');
  const referralOk = referral.length === 0 || referral.length === 6;
  const ready = NG_PHONE.test(cleanPhone) && /^\d{6}$/.test(code) && referralOk;

  const submit = async () => {
    setBusy(true);
    setError('');
    const message = await onSubmit(toE164(cleanPhone), code, referral);
    if (message) {
      setError(message);
      setBusy(false);
    }
  };

  return (
    <Screen style={styles.root}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Button label="Back" variant="text" onPress={onBack} />
          <Text style={styles.title}>Join with your invite</Text>
          <Text style={styles.sub}>Use the number you joined our WhatsApp community with.</Text>

          <Text style={styles.label}>Phone number</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="0803 123 4567"
            placeholderTextColor="#8A8A8A"
            keyboardType="phone-pad"
            autoComplete="tel"
            accessibilityLabel="Phone number"
            editable={!busy}
          />

          <Text style={styles.label}>Invite code</Text>
          <TextInput
            style={[styles.input, styles.codeInput]}
            value={code}
            onChangeText={(t) => setCode(t.replace(/\D/g, ''))}
            placeholder="6 digits"
            placeholderTextColor="#8A8A8A"
            keyboardType="number-pad"
            maxLength={6}
            accessibilityLabel="Invite code"
            editable={!busy}
          />

          <Text style={styles.label}>Referral code (optional)</Text>
          <TextInput
            style={[styles.input, styles.codeInput]}
            value={referral}
            onChangeText={(t) => setReferral(t.toUpperCase().replace(/[^A-Z2-9]/g, ''))}
            placeholder="From a friend"
            placeholderTextColor="#8A8A8A"
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={6}
            accessibilityLabel="Referral code, optional"
            editable={!busy}
          />
          {!referralOk && <Text style={styles.hint}>A referral code has 6 letters and numbers.</Text>}

          {error.length > 0 && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <View style={styles.info}>
            <Text style={styles.infoText}>
              The SabiRoad team sent your code on WhatsApp. Not in the community yet? Message us and we will add you.
            </Text>
          </View>

          <View style={styles.flex} />
          <Button label={busy ? 'Checking…' : 'Continue'} disabled={!ready || busy} onPress={submit} />
          <Text style={styles.note}>We use your number to verify you and send your rewards.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, padding: 24, gap: 12 },
  title: { fontFamily: fonts.black, fontSize: 30, letterSpacing: -0.8, color: colors.black },
  sub: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, color: colors.textSoft, marginBottom: 8 },
  label: { fontFamily: fonts.semibold, fontSize: 14, color: '#444444', marginTop: 4 },
  hint: { fontFamily: fonts.regular, fontSize: 13, color: colors.textSoft },
  input: {
    height: 56,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    fontFamily: fonts.medium,
    fontSize: 17,
    color: colors.black,
  },
  codeInput: { letterSpacing: 6, fontFamily: fonts.bold, fontSize: 22 },
  errorBox: { backgroundColor: '#FEE2E2', borderRadius: 14, padding: 14 },
  errorText: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 21, color: '#991B1B' },
  info: { backgroundColor: colors.infoBg, borderRadius: 14, padding: 14, marginTop: 8 },
  infoText: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.infoText },
  note: { fontFamily: fonts.regular, fontSize: 13, textAlign: 'center', color: colors.textSoft },
});