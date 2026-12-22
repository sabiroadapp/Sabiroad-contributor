export const VEHICLES = ['Keke', 'Bus', 'Okada', 'Taxi'] as const;
export type Vehicle = (typeof VEHICLES)[number];
export type PaidWhen = 'before' | 'after';

export type GeoPoint = { lat: number; lng: number; accuracyM: number | null };
export type TrackPoint = { lat: number; lng: number; acc: number | null; t: number };
export type TrackMode = 'background' | 'foreground' | 'none';

export type Trip = {
  submissionId: string;
  startName: string;
  startLandmark: string;
  vehiclesAvailable: Vehicle[];
  vehicleTaken: Vehicle;
  fareNgn: number;
  paidWhen: PaidWhen;
  passengerCount: number;
  endName: string;
  endLandmark: string;
  waitSeconds: number;
  travelSeconds: number;
  startedAtIso: string;
  endedAtIso: string;
  start: GeoPoint;
  end: GeoPoint | null;
  trail: TrackPoint[];
  trackMode: TrackMode;
};

export type ManualRoute = {
  submissionId: string;
  fromName: string;
  toName: string;
  vehicle: Vehicle;
  fareNgn: number;
  landmark: string;
  createdAtIso: string;
};