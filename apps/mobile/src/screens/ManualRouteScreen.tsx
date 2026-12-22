import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import Button from '../components/Button';
import Chip from '../components/Chip';
import Field from '../components/Field';
import Screen from '../components/Screen';
import { saveManualRoute } from '../db';
import { colors, fonts } from '../theme';
import { VEHICLES, Vehicle } from '../types';

type Props = {
  onBack: () => void;
  onSaved: () => void;
};

// TODO: swap for a proper UUID (expo-crypto) when we add uploads
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export default function ManualRouteScreen({ onBack, onSaved }: Props) {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [fare, setFare] = useState('');
  const [landmark, setLandmark] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    const missing: string[] = [];
    if (from.trim().length === 0) missing.push('where it starts');
    if (to.trim().length === 0) missing.push('where it ends');
    if (vehicle === null) missing.push('the vehicle');
    if (!(Number(fare) > 0)) missing.push('the usual fare');
    if (missing.length > 0 || vehicle === null) {
      Alert.alert('Almost there', `Please add: ${missing.join(', ')}.`);
      return;
    }
    setSaving(true);
    try {
      await saveManualRoute({
        submissionId: newId(),
        fromName: from.trim(),
        toName: to.trim(),
        vehicle,
        fareNgn: Number(fare),
        landmark: landmark.trim(),
        createdAtIso: new Date().toISOString(),
      });
      Alert.alert('Route saved', 'It is saved on your phone. Uploading comes next.', [
        { text: 'OK', onPress: onSaved },
      ]);
    } catch {
      Alert.alert('Could not save', 'Something went wrong. Please try again.');
      setSaving(false);
    }
  };

  return (
    <Screen style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Button label="Back" variant="text" onPress={onBack} />
        <Text style={styles.sub}>No GPS needed</Text>
        <Text style={styles.title}>Add a route you know</Text>

        <View style={styles.info}>
          <Text style={styles.infoText}>
            Routes added this way earn the fewest points, and count only when other reports agree.
          </Text>
        </View>

        <Field label="From" value={from} onChangeText={setFrom} placeholder="e.g. Gwarinpa 1st Avenue" />
        <Field label="To" value={to} onChangeText={setTo} placeholder="e.g. Jabi Motor Park" />

        <Text style={styles.label}>Vehicle</Text>
        <View style={styles.row}>
          {VEHICLES.map((v) => (
            <Chip key={v} label={v} selected={vehicle === v} onPress={() => setVehicle(v)} />
          ))}
        </View>

        <Field
          label="Usual fare"
          value={fare}
          onChangeText={(t) => setFare(t.replace(/\D/g, ''))}
          keyboardType="number-pad"
          prefix="₦"
          maxLength={5}
        />
        <Field label="Landmark (optional)" value={landmark} onChangeText={setLandmark} placeholder="e.g. Near the mosque" />

        <View style={styles.spacer} />
        <Button label={saving ? 'Saving…' : 'Submit route'} disabled={saving} onPress={submit} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  scroll: { flexGrow: 1, padding: 24, gap: 14 },
  spacer: { flex: 1, minHeight: 8 },
  sub: { fontFamily: fonts.semibold, fontSize: 14, color: colors.textSoft },
  title: { fontFamily: fonts.black, fontSize: 30, letterSpacing: -0.8, color: colors.black },
  label: { fontFamily: fonts.semibold, fontSize: 14, color: '#444444', marginTop: 4 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  info: { backgroundColor: colors.infoBg, borderRadius: 14, padding: 14 },
  infoText: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.infoText },
});