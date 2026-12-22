import { listPending, markSynced } from './db';
import { backendConfigured, SUPABASE_KEY, SUPABASE_URL, supabase } from './supabase';

// Update this when the Privacy Notice text changes
export const NOTICE_VERSION = '2026-12-draft-1';

export async function joinWithInvite(phone: string, code: string): Promise<string | null> {
  if (!backendConfigured) return 'The app is not connected to the server yet.';
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY },
      body: JSON.stringify({ phone, code }),
    });
    const body = await res.json().catch(() => ({}));
    if (res.status === 401 || body.error === 'invalid_invite') {
      return 'That number and code do not match. Check the code on WhatsApp, or message us.';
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