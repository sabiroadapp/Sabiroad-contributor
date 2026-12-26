import { listPending, markSynced } from './db';
import { backendConfigured, SUPABASE_KEY, SUPABASE_URL, supabase } from './supabase';

// Update this when the Privacy Notice text changes
export const NOTICE_VERSION = '2026-12-draft-1';

export async function joinWithInvite(phone: string, code: string, referral = ''): Promise<string | null> {
  if (!backendConfigured) return 'The app is not connected to the server yet.';
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY },
      body: JSON.stringify({ phone, code, referral }),
    });
    const body = await res.json().catch(() => ({}));
    if (res.status === 401 || body.error === 'invalid_invite') {
      return 'That number and code do not match. Check the code on WhatsApp, or message us.';
    }
    if (body.error === 'invalid_referral') {
      return 'That referral code was not found. Check it, or leave it empty.';
    }
    if (!res.ok || !body.access_token) return 'Something went wrong. Please try again.';
    const { error } = await supabase.auth.setSession({
      access_token: body.access_token,
      refresh_token: body.refresh_token,
    });
    return error ? 'Something went wrong. Please try again.' : null;
  } catch {
    return 'No internet connection. Connect and try again.';
  }
}

export async function hasSession(): Promise<boolean> {
  const { data } = await supabase.auth.getSession();
  return data.session !== null;
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}

export async function saveConsent(): Promise<boolean> {
  const { error } = await supabase.from('consents').insert({ notice_version: NOTICE_VERSION });
  return !error;
}

export async function saveNickname(nick: string): Promise<string | null> {
  const { data } = await supabase.auth.getUser();
  const id = data.user?.id;
  if (!id) return 'Please sign in again.';
  const { error } = await supabase.from('profiles').update({ nickname: nick }).eq('id', id);
  if (!error) return null;
  if (error.code === '23505') return 'That nickname is taken. Try another.';
  return 'Could not save. Check your connection and try again.';
}

let uploading = false;

// Sends everything saved on the phone. Safe to call often: repeats are ignored by the server.
export async function uploadPending(): Promise<number> {
  if (uploading || !backendConfigured) return 0;
  uploading = true;
  try {
    if (!(await hasSession())) return 0;
    const pending = await listPending();
    if (pending.length === 0) return 0;
    const rows = pending.map((p) => ({
      submission_id: p.id,
      mode: p.table === 'trips' ? 'tracked' : 'manual',
      payload: JSON.parse(p.payload),
    }));
    const { error } = await supabase
      .from('trip_submissions')
      .upsert(rows, { onConflict: 'submission_id', ignoreDuplicates: true });
    if (error) return 0;
    await markSynced(pending);
    return pending.length;
  } catch {
    return 0;
  } finally {
    uploading = false;
  }
}

// ---- Real data for the screens ----

export type Summary = {
  nickname: string | null;
  phone: string;
  referral_code: string | null;
  points_available: number;
  points_total: number;
  reports_waiting: number;
  verified_count: number;
  level: number;
  level_name: string;
  level_from: number;
  next_level_at: number | null;
  points_per_naira: number;
  redeem_minimum: number;
};

export async function getSummary(): Promise<Summary | null> {
  const { data, error } = await supabase.rpc('my_summary');
  if (error || !data) return null;
  return data as Summary;
}

export type LedgerRow = { id: number; created_at: string; event: string; points: number; title: string };

export async function getLedger(limit = 30): Promise<LedgerRow[] | null> {
  const { data, error } = await supabase.rpc('my_ledger', { p_limit: limit });
  if (error) return null;
  return (data ?? []) as LedgerRow[];
}

export type NeededRoute = {
  connection_id: string;
  from_name: string;
  to_name: string;
  vehicle: string;
  reward: number;
  is_new: boolean;
};

export async function getRoutesNeeded(limit = 8): Promise<NeededRoute[] | null> {
  const { data, error } = await supabase.rpc('routes_needed', { p_limit: limit });
  if (error) return null;
  return (data ?? []) as NeededRoute[];
}

export type RankRow = { nickname: string; verified_routes: number; is_me: boolean };

export async function getLeaderboard(range: 'week' | 'all'): Promise<RankRow[] | null> {
  const { data, error } = await supabase.rpc('leaderboard_top', { p_range: range, p_limit: 20 });
  if (error) return null;
  return (data ?? []) as RankRow[];
}

export async function requestRedeem(
  network: string,
  points: number,
): Promise<{ ok: boolean; message?: string; naira?: number }> {
  const { data, error } = await supabase.rpc('request_redeem', { p_network: network, p_points: points });
  if (error || !data) return { ok: false, message: 'Could not send your request. Check your internet connection.' };
  return data as { ok: boolean; message?: string; naira?: number };
}

export type RedemptionRow = {
  id: string;
  created_at: string;
  network: string;
  naira: number;
  points: number;
  status: string;
};

export async function getRedemptions(): Promise<RedemptionRow[] | null> {
  const { data, error } = await supabase
    .from('redemptions')
    .select('id, created_at, network, naira, points, status')
    .order('created_at', { ascending: false })
    .limit(20);
  if (error) return null;
  return (data ?? []) as RedemptionRow[];
}