import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Button from '../components/Button';
import Chip from '../components/Chip';
import Field from '../components/Field';
import Screen from '../components/Screen';
import { ActiveTrip, clearActiveTrip, getTrail, saveActiveTrip, saveTrip } from '../db';
import { getFix, startTracking, stopTracking } from '../location';
import { colors, fonts } from '../theme';
import { GeoPoint, PaidWhen, TrackMode, Trip, VEHICLES, Vehicle } from '../types';

type Props = {
  onClose: () => void;
  onFinish: (trip: Trip) => void;
  // set when finishing a trip that was still recording when the app closed
  resume?: ActiveTrip | null;
};

// TODO: swap for a proper UUID (expo-crypto) when we add uploads
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

function clock(total: number) {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

type Gps = 'checking' | 'ok' | 'weak' | 'off';

export default function RecordScreen({ onClose, onFinish, resume = null }: Props) {
  const f = resume?.form;
  const openedAt = useRef(Date.now());
  const startedAt = useRef(resume?.startedAt ?? 0);
  const waitSeconds = useRef(resume?.waitSeconds ?? 0);
  const tripId = useRef(resume?.tripId ?? newId());

  const [step, setStep] = useState<'form' | 'journey'>(resume ? 'journey' : 'form');

  const [gps, setGps] = useState<Gps>(resume ? 'ok' : 'checking');
  const [startFix, setStartFix] = useState<GeoPoint | null>(resume?.startFix ?? null);
  const [trackMode, setTrackMode] = useState<TrackMode>(resume?.trackMode ?? 'none');
  const [saving, setSaving] = useState(false);

  const [startName, setStartName] = useState(f?.startName ?? '');
  const [startLandmark, setStartLandmark] = useState(f?.startLandmark ?? '');
  const [available, setAvailable] = useState<Vehicle[]>(f?.available ?? []);
  const [taken, setTaken] = useState<Vehicle | null>(f?.taken ?? null);
  const [fare, setFare] = useState(f?.fare ?? '');
  const [paidWhen, setPaidWhen] = useState<PaidWhen>(f?.paidWhen ?? 'before');
  const [people, setPeople] = useState(f?.people ?? 1);

  const [elapsed, setElapsed] = useState(resume ? Math.floor((Date.now() - resume.startedAt) / 1000) : 0);
  const [endName, setEndName] = useState('');
  const [endLandmark, setEndLandmark] = useState('');
  const [endFare, setEndFare] = useState(f?.fare ?? '');

  const checkGps = async () => {
    setGps('checking');
    const fix = await getFix();
    setStartFix(fix);
    if (!fix) setGps('off');
    else setGps((fix.accuracyM ?? 999) <= 50 ? 'ok' : 'weak');
  };

  useEffect(() => {
    if (resume) {
      // pick the recording up again where it left off
      startTracking().then(setTrackMode);
    } else {
      checkGps();
    }
  }, []);

  useEffect(() => {
    if (step !== 'journey') return;
    const id = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt.current) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, [step]);

  const toggleAvailable = (v: Vehicle) => {
    if (available.includes(v)) {
      setAvailable(available.filter((x) => x !== v));
      if (taken === v) setTaken(null);
    } else {
      setAvailable([...available, v]);
    }
  };

  const missing: string[] = [];
  if (startFix === null) missing.push('a GPS signal');
  if (startName.trim().length === 0) missing.push('where you are');
  if (available.length === 0) missing.push('the vehicles here');
  else if (taken === null) missing.push('which vehicle you are taking');
  if (!(Number(fare) > 0)) missing.push('the fare');

  const startJourney = async () => {
    if (missing.length > 0 || taken === null || startFix === null) {
      Alert.alert('Almost there', `Please add: ${missing.join(', ')}.`);
      return;
    }
    const started = Date.now();
    const wait = Math.round((started - openedAt.current) / 1000);
    const draft: ActiveTrip = {
      tripId: tripId.current,
      startedAt: started,
      waitSeconds: wait,
      trackMode: 'none',
      startFix,
      form: {
        startName: startName.trim(),
        startLandmark: startLandmark.trim(),
        available,
        taken,
        fare,
        paidWhen,
        people,
      },
    };
    // save the trip first, so no GPS point can arrive before the phone knows which trip it belongs to
    await saveActiveTrip(draft);
    const mode = await startTracking();
    if (mode === 'none') {
      await clearActiveTrip(tripId.current);
      Alert.alert('Location needed', 'SabiRoad cannot record this trip without location. Please allow location and try again.');
      return;
    }
    await saveActiveTrip({ ...draft, trackMode: mode });
    startedAt.current = started;
    waitSeconds.current = wait;
    setTrackMode(mode);
    setElapsed(0);
    setEndFare(fare);
    setStep('journey');
  };

  const cancelTrip = () =>
    Alert.alert('Cancel this trip?', 'Nothing will be saved.', [
      { text: 'Keep going', style: 'cancel' },
      {
        text: 'Cancel trip',
        style: 'destructive',
        onPress: async () => {
          await stopTracking();
          await clearActiveTrip(tripId.current);
          onClose();
        },
      },
    ]);

  const arrive = async () => {
    if (taken === null || startFix === null || saving) return;
    if (endName.trim().length === 0) {
      Alert.alert('Almost there', 'Please add where you are getting off.');
      return;
    }
    setSaving(true);
    try {
      const endFix = await getFix();
      await stopTracking();
      const trail = await getTrail(tripId.current);
      const now = Date.now();
      const trip: Trip = {
        submissionId: tripId.current,
        startName: startName.trim(),
        startLandmark: startLandmark.trim(),
        vehiclesAvailable: available,
        vehicleTaken: taken,
        fareNgn: Number(paidWhen === 'after' ? endFare : fare),
        paidWhen,
        passengerCount: people,
        endName: endName.trim(),
        endLandmark: endLandmark.trim(),
        waitSeconds: waitSeconds.current,
        travelSeconds: Math.round((now - startedAt.current) / 1000),
        startedAtIso: new Date(startedAt.current).toISOString(),
        endedAtIso: new Date(now).toISOString(),
        start: startFix,
        end: endFix,
        trail,
        trackMode,
      };
      await saveTrip(trip);
      await clearActiveTrip(tripId.current);
      onFinish(trip);
    } catch {
      Alert.alert('Could not save', 'Something went wrong saving this trip. Please try again.');
      setSaving(false);
    }
  };

  if (step === 'journey') {
    return (
      <Screen style={styles.root}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.step}>Step 2 of 2</Text>
          <Text style={styles.title}>Journey in progress</Text>

          <View style={styles.timerCard}>
            <Text style={styles.timerLabel}>Travel time</Text>
            <Text style={styles.timer}>{clock(elapsed)}</Text>
            <Text style={styles.timerLabel}>From {startName.trim()}</Text>
          </View>

          <View style={styles.summary}>
            <Text style={styles.summaryTitle}>
              {taken} · ₦{fare}
            </Text>
            <Text style={styles.summarySub}>
              Paid {paidWhen} · {people} {people === 1 ? 'person' : 'people'} on board
            </Text>
          </View>

          {trackMode === 'background' && (
            <View style={styles.good}>
              <Text style={styles.goodText}>GPS recording · works offline</Text>
            </View>
          )}
          {trackMode === 'foreground' && (
            <View style={styles.warn}>
              <Text style={styles.warnText}>Keep the app open and the screen on while you travel.</Text>
            </View>
          )}
          {trackMode === 'none' && (
            <View style={styles.warn}>
              <Text style={styles.warnText}>Location is off, so the rest of this trip is not being recorded.</Text>
            </View>
          )}

          <Field label="Where are you getting off?" value={endName} onChangeText={setEndName} placeholder="e.g. Wuse Market, Zone 4" />
          <Field label="Landmark (optional)" value={endLandmark} onChangeText={setEndLandmark} placeholder="e.g. Near the footbridge" />
          {paidWhen === 'after' && (
            <Field
              label="Fare you paid (change it if different)"
              value={endFare}
              onChangeText={(t) => setEndFare(t.replace(/\D/g, ''))}
              keyboardType="number-pad"
              prefix="₦"
              maxLength={5}
            />
          )}

          <View style={styles.spacer} />
          <Button label={saving ? 'Saving…' : 'I have arrived'} disabled={saving} onPress={arrive} />
          <Button label="Cancel trip" variant="text" onPress={cancelTrip} />
        </ScrollView>
      </Screen>
    );
  }

  const availableList = VEHICLES.filter((v) => available.includes(v));

  return (
    <Screen style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Button label="Back" variant="text" onPress={onClose} />
        <Text style={styles.step}>Step 1 of 2</Text>
        <Text style={styles.title}>Record a trip</Text>

        {gps === 'checking' && (
          <View style={styles.note}>
            <Text style={styles.noteText}>Finding your location…</Text>
          </View>
        )}
        {gps === 'ok' && startFix && (
          <View style={styles.good}>
            <Text style={styles.goodText}>GPS locked · accurate to {Math.round(startFix.accuracyM ?? 0)} m</Text>
          </View>
        )}
        {(gps === 'weak' || gps === 'off') && (
          <View style={styles.warn}>
            <Text style={styles.warnText}>
              {gps === 'weak'
                ? `Weak GPS signal (${Math.round(startFix?.accuracyM ?? 0)} m). Move to an open spot and try again.`
                : 'Location is off or not allowed. Turn it on, then try again.'}
            </Text>
            <Button label="Try again" variant="text" onPress={checkGps} />
          </View>
        )}

        <Field label="Where are you?" value={startName} onChangeText={setStartName} placeholder="e.g. Jabi Motor Park" />
        <Field label="Landmark (optional)" value={startLandmark} onChangeText={setStartLandmark} placeholder="e.g. Opposite Jabi Lake Mall" />

        <Text style={styles.label}>Vehicles you can take from here</Text>
        <View style={styles.row}>
          {VEHICLES.map((v) => (
            <Chip key={v} label={v} selected={available.includes(v)} onPress={() => toggleAvailable(v)} />
          ))}
        </View>

        <Text style={styles.label}>Which one are you taking?</Text>
        {availableList.length === 0 ? (
          <Text style={styles.hint}>Pick the vehicles above first.</Text>
        ) : (
          <View style={styles.row}>
            {availableList.map((v) => (
              <Chip key={v} label={v} selected={taken === v} onPress={() => setTaken(v)} />
            ))}
          </View>
        )}

        <Field
          label="Fare"
          value={fare}
          onChangeText={(t) => setFare(t.replace(/\D/g, ''))}
          keyboardType="number-pad"
          prefix="₦"
          maxLength={5}
        />
        <View style={styles.row}>
          <Chip label="Paid before" selected={paidWhen === 'before'} onPress={() => setPaidWhen('before')} />
          <Chip label="Pay after" selected={paidWhen === 'after'} onPress={() => setPaidWhen('after')} />
        </View>

        <Text style={styles.label}>How many people are in it, not counting the driver?</Text>
        <View style={styles.stepper}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fewer people"
            onPress={() => setPeople(Math.max(1, people - 1))}
            style={styles.stepBtn}
          >
            <Text style={styles.stepBtnText}>−</Text>
          </Pressable>
          <Text style={styles.count} accessibilityLiveRegion="polite">
            {people}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="More people"
            onPress={() => setPeople(Math.min(30, people + 1))}
            style={styles.stepBtn}
          >
            <Text style={styles.stepBtnText}>+</Text>
          </Pressable>
        </View>
        <Text style={styles.hint}>Taxi example: 4 at the back and 2 in front is 6.</Text>

        <View style={styles.spacer} />
        {missing.length > 0 && <Text style={styles.hint}>Still needed: {missing.join(', ')}.</Text>}
        <Button label="Start journey" onPress={startJourney} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  scroll: { flexGrow: 1, padding: 24, gap: 14 },
  spacer: { flex: 1, minHeight: 8 },
  step: { fontFamily: fonts.semibold, fontSize: 14, color: colors.textSoft },
  title: { fontFamily: fonts.black, fontSize: 30, letterSpacing: -0.8, color: colors.black },
  label: { fontFamily: fonts.semibold, fontSize: 14, color: '#444444', marginTop: 4 },
  hint: { fontFamily: fonts.regular, fontSize: 14, color: colors.textSoft },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  note: { backgroundColor: colors.infoBg, borderRadius: 12, padding: 12 },
  noteText: { fontFamily: fonts.medium, fontSize: 14, color: colors.infoText },
  good: { backgroundColor: '#DCFCE7', borderRadius: 12, padding: 12 },
  goodText: { fontFamily: fonts.semibold, fontSize: 15, color: '#166534' },
  warn: { backgroundColor: '#FEF3C7', borderRadius: 12, padding: 12, gap: 4 },
  warnText: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20, color: '#92400E' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  stepBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: { fontFamily: fonts.bold, fontSize: 26, color: colors.black },
  count: { minWidth: 56, textAlign: 'center', fontFamily: fonts.black, fontSize: 36, color: colors.black },
  timerCard: { backgroundColor: colors.black, borderRadius: 22, padding: 20, alignItems: 'center' },
  timerLabel: { fontFamily: fonts.regular, fontSize: 14, color: '#D4D4D4' },
  timer: { fontFamily: fonts.black, fontSize: 56, letterSpacing: -1, color: colors.orange },
  summary: { borderWidth: 2, borderColor: '#E5E5E5', borderRadius: 18, padding: 16, gap: 4 },
  summaryTitle: { fontFamily: fonts.bold, fontSize: 16, color: colors.black },
  summarySub: { fontFamily: fonts.regular, fontSize: 14, color: colors.textSoft },
});