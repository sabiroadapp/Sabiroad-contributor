import * as SQLite from 'expo-sqlite';
import { GeoPoint, ManualRoute, PaidWhen, TrackMode, TrackPoint, Trip, Vehicle } from './types';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync('sabiroad.db');
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS trips (
          submission_id TEXT PRIMARY KEY NOT NULL,
          payload TEXT NOT NULL,
          sync_status TEXT NOT NULL DEFAULT 'pending',
          created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS manual_routes (
          submission_id TEXT PRIMARY KEY NOT NULL,
          payload TEXT NOT NULL,
          sync_status TEXT NOT NULL DEFAULT 'pending',
          created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS track_points (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          trip_id TEXT NOT NULL,
          t INTEGER NOT NULL,
          lat REAL NOT NULL,
          lng REAL NOT NULL,
          acc REAL
        );
        CREATE INDEX IF NOT EXISTS track_points_trip ON track_points (trip_id);
        CREATE TABLE IF NOT EXISTS active_trip (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          payload TEXT NOT NULL
        );
      `);
      return db;
    })();
  }
  return dbPromise;
}

export async function saveTrip(trip: Trip): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO trips (submission_id, payload, sync_status, created_at) VALUES (?, ?, ?, ?)',
    trip.submissionId,
    JSON.stringify(trip),
    'pending',
    new Date().toISOString(),
  );
}

export async function saveManualRoute(route: ManualRoute): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'INSERT OR REPLACE INTO manual_routes (submission_id, payload, sync_status, created_at) VALUES (?, ?, ?, ?)',
    route.submissionId,
    JSON.stringify(route),
    'pending',
    new Date().toISOString(),
  );
}

export async function pendingCount(): Promise<number> {
  const db = await getDb();
  const a = await db.getFirstAsync<{ n: number }>(
    "SELECT COUNT(*) AS n FROM trips WHERE sync_status = 'pending'",
  );
  const b = await db.getFirstAsync<{ n: number }>(
    "SELECT COUNT(*) AS n FROM manual_routes WHERE sync_status = 'pending'",
  );
  return (a?.n ?? 0) + (b?.n ?? 0);
}

export type SubmissionRow = {
  id: string;
  kind: 'trip' | 'route';
  title: string;
  sub: string;
  status: string;
  createdAt: string;
};

type Raw = { submission_id: string; payload: string; sync_status: string; created_at: string };

export async function listSubmissions(): Promise<SubmissionRow[]> {
  const db = await getDb();
  const trips = await db.getAllAsync<Raw>(
    'SELECT submission_id, payload, sync_status, created_at FROM trips',
  );
  const routes = await db.getAllAsync<Raw>(
    'SELECT submission_id, payload, sync_status, created_at FROM manual_routes',
  );
  const out: SubmissionRow[] = [];
  for (const r of trips) {
    const t = JSON.parse(r.payload) as Trip;
    out.push({
      id: r.submission_id,
      kind: 'trip',
      title: `${t.startName} to ${t.endName || '...'}`,
      sub: `${t.vehicleTaken} · ₦${t.fareNgn}`,
      status: r.sync_status,
      createdAt: r.created_at,
    });
  }
  for (const r of routes) {
    const m = JSON.parse(r.payload) as ManualRoute;
    out.push({
      id: r.submission_id,
      kind: 'route',
      title: `${m.fromName} to ${m.toName}`,
      sub: `${m.vehicle} · ₦${m.fareNgn} · no GPS`,
      status: r.sync_status,
      createdAt: r.created_at,
    });
  }
  return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export type PendingItem = { table: 'trips' | 'manual_routes'; id: string; payload: string };

export async function listPending(): Promise<PendingItem[]> {
  const db = await getDb();
  const trips = await db.getAllAsync<Raw>(
    "SELECT submission_id, payload, sync_status, created_at FROM trips WHERE sync_status = 'pending'",
  );
  const routes = await db.getAllAsync<Raw>(
    "SELECT submission_id, payload, sync_status, created_at FROM manual_routes WHERE sync_status = 'pending'",
  );
  return [
    ...trips.map((r) => ({ table: 'trips' as const, id: r.submission_id, payload: r.payload })),
    ...routes.map((r) => ({ table: 'manual_routes' as const, id: r.submission_id, payload: r.payload })),
  ];
}

export async function markSynced(items: PendingItem[]): Promise<void> {
  const db = await getDb();
  for (const it of items) {
    const sql =
      it.table === 'trips'
        ? "UPDATE trips SET sync_status = 'synced' WHERE submission_id = ?"
        : "UPDATE manual_routes SET sync_status = 'synced' WHERE submission_id = ?";
    await db.runAsync(sql, it.id);
  }
}

// ---- A trip that is being recorded right now (survives the app being closed) ----

export type ActiveTrip = {
  tripId: string;
  startedAt: number;
  waitSeconds: number;
  trackMode: TrackMode;
  startFix: GeoPoint;
  form: {
    startName: string;
    startLandmark: string;
    available: Vehicle[];
    taken: Vehicle;
    fare: string;
    paidWhen: PaidWhen;
    people: number;
  };
};

export async function saveActiveTrip(a: ActiveTrip): Promise<void> {
  const db = await getDb();
  await db.runAsync('INSERT OR REPLACE INTO active_trip (id, payload) VALUES (1, ?)', JSON.stringify(a));
}

export async function getActiveTrip(): Promise<ActiveTrip | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ payload: string }>('SELECT payload FROM active_trip WHERE id = 1');
  return row ? (JSON.parse(row.payload) as ActiveTrip) : null;
}

export async function getActiveTripId(): Promise<string | null> {
  const a = await getActiveTrip();
  return a ? a.tripId : null;
}

export async function addTrackPoints(tripId: string, pts: TrackPoint[]): Promise<void> {
  const db = await getDb();
  for (const p of pts) {
    await db.runAsync(
      'INSERT INTO track_points (trip_id, t, lat, lng, acc) VALUES (?, ?, ?, ?, ?)',
      tripId,
      p.t,
      p.lat,
      p.lng,
      p.acc,
    );
  }
}

export async function getTrail(tripId: string): Promise<TrackPoint[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ t: number; lat: number; lng: number; acc: number | null }>(
    'SELECT t, lat, lng, acc FROM track_points WHERE trip_id = ? ORDER BY t',
    tripId,
  );
  return rows.map((r) => ({ t: r.t, lat: r.lat, lng: r.lng, acc: r.acc }));
}

export async function clearActiveTrip(tripId: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM active_trip WHERE id = 1');
  await db.runAsync('DELETE FROM track_points WHERE trip_id = ?', tripId);
}