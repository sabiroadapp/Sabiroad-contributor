import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { addTrackPoints, getActiveTripId } from './db';
import { GeoPoint, TrackMode, TrackPoint } from './types';

const TASK = 'sabiroad-trip-track';

let sub: Location.LocationSubscription | null = null;
let usingTask = false;

const toPoint = (l: Location.LocationObject): TrackPoint => ({
  lat: l.coords.latitude,
  lng: l.coords.longitude,
  acc: l.coords.accuracy,
  t: l.timestamp,
});

// Every point goes straight into the phone's database, so nothing is lost if the app is closed.
async function record(locations: Location.LocationObject[]) {
  try {
    const id = await getActiveTripId();
    if (!id || locations.length === 0) return;
    await addTrackPoints(id, locations.map(toPoint));
  } catch {
    // ignore: the next point will try again
  }
}

// Must run when the app loads, so this file is imported by RecordScreen (which App imports).
TaskManager.defineTask(TASK, async ({ data, error }) => {
  if (error) return;
  const locations = (data as { locations?: Location.LocationObject[] } | undefined)?.locations ?? [];
  await record(locations);
});

const OPTIONS = {
  accuracy: Location.Accuracy.High,
  timeInterval: 15000,
  distanceInterval: 10,
};

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const id = setTimeout(() => reject(new Error('timeout')), ms);
    p.then(
      (v) => {
        clearTimeout(id);
        resolve(v);
      },
      (e) => {
        clearTimeout(id);
        reject(e);
      },
    );
  });
}

export async function getFix(): Promise<GeoPoint | null> {
  try {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (!perm.granted) return null;
    const l = await withTimeout(
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }),
      20000,
    );
    return { lat: l.coords.latitude, lng: l.coords.longitude, accuracyM: l.coords.accuracy };
  } catch {
    return null;
  }
}

export async function startTracking(): Promise<TrackMode> {
  const fg = await Location.requestForegroundPermissionsAsync();
  if (!fg.granted) return 'none';

  try {
    if (await Location.hasStartedLocationUpdatesAsync(TASK)) {
      usingTask = true;
      return 'background';
    }
  } catch {
    // carry on and try to start it
  }

  const begin = async () => {
    await Location.startLocationUpdatesAsync(TASK, {
      ...OPTIONS,
      foregroundService: {
        notificationTitle: 'SabiRoad is recording your trip',
        notificationBody: 'Open the app and tap "I have arrived" when you get off.',
        notificationColor: '#FF6B00',
      },
    });
    usingTask = true;
  };

  try {
    await begin();
    return 'background';
  } catch {
    // fall through and ask for background permission
  }

  try {
    const bg = await Location.requestBackgroundPermissionsAsync();
    if (bg.granted) {
      await begin();
      return 'background';
    }
  } catch {
    // fall through to foreground-only
  }

  try {
    sub = await Location.watchPositionAsync(OPTIONS, (l) => {
      record([l]);
    });
    return 'foreground';
  } catch {
    return 'none';
  }
}

export async function stopTracking(): Promise<void> {
  try {
    if (usingTask || (await Location.hasStartedLocationUpdatesAsync(TASK))) {
      await Location.stopLocationUpdatesAsync(TASK);
    }
  } catch {
    // ignore
  }
  usingTask = false;
  sub?.remove();
  sub = null;
}