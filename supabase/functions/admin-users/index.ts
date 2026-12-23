import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

const EMAIL_RULE = /^[a-z0-9._-]+@sabiroad\.app$/;

function readKey(newVar: string, oldVar: string): string {
  const raw = Deno.env.get(newVar);
  if (raw) {
    try {
      const all = JSON.parse(raw) as Record<string, string>;
      const key = all['default'] ?? Object.values(all)[0];
      if (key) return key;
    } catch {
      // fall back to the old variable
    }
  }
  return Deno.env.get(oldVar) ?? '';
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

  const url = Deno.env.get('SUPABASE_URL') ?? '';
  const secretKey = readKey('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !secretKey) return json({ error: 'The server is not set up correctly.' }, 500);
  const admin = createClient(url, secretKey, { auth: { persistSession: false } });

  // Who is asking? They must be signed in and listed as an admin.
  const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '').trim();
  if (!token) return json({ error: 'Please log in again.' }, 401);
  const { data: who, error: whoError } = await admin.auth.getUser(token);
  if (whoError || !who.user) return json({ error: 'Please log in again.' }, 401);
  const { data: me } = await admin.from('admins').select('user_id').eq('user_id', who.user.id).maybeSingle();
  if (!me) return json({ error: 'You are not an admin.' }, 403);

  const log = async (action: string, target: string, detail?: string) => {
    await admin.from('admin_audit_log').insert({
      actor_id: who.user.id,
      actor_email: who.user.email ?? null,
      action,
      target,
      detail: detail ?? null,
    });
  };

  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Bad request.' }, 400);
  }
  const action = String(body.action ?? '');

  if (action === 'create') {
    const email = String(body.email ?? '').trim().toLowerCase();
    const password = String(body.password ?? '');
    if (!EMAIL_RULE.test(email)) return json({ error: 'Use an email that ends with @sabiroad.app.' }, 400);
    if (password.length < 12) return json({ error: 'The password must be at least 12 characters.' }, 400);
    const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
    if (error || !data.user) return json({ error: error?.message ?? 'Could not create this user.' }, 400);
    const { error: insertError } = await admin.from('admins').insert({ user_id: data.user.id });
    if (insertError) {
      await admin.auth.admin.deleteUser(data.user.id);
      return json({ error: 'Could not add this admin.' }, 500);
    }
    await log('admin_added', email);
    return json({ ok: true });
  }

  const userId = String(body.user_id ?? '');
  const { data: target } = await admin.from('admins').select('user_id').eq('user_id', userId).maybeSingle();
  if (!target) return json({ error: 'That person is not an admin.' }, 404);
  const { data: targetUser } = await admin.auth.admin.getUserById(userId);
  const targetEmail = targetUser?.user?.email ?? userId;

  if (action === 'reset_password') {
    const password = String(body.password ?? '');
    if (password.length < 12) return json({ error: 'The password must be at least 12 characters.' }, 400);
    const { error } = await admin.auth.admin.updateUserById(userId, { password });
    if (error) return json({ error: error.message }, 400);
    await log('admin_password_reset', targetEmail, 'reset by another admin');
    return json({ ok: true });
  }

  if (action === 'remove') {
    if (userId === who.user.id) return json({ error: 'You cannot remove yourself.' }, 400);
    const { count } = await admin.from('admins').select('user_id', { count: 'exact', head: true });
    if ((count ?? 0) <= 1) return json({ error: 'You cannot remove the last admin.' }, 400);
    await admin.from('admins').delete().eq('user_id', userId);
    const { error } = await admin.auth.admin.deleteUser(userId);
    if (error) return json({ error: error.message }, 400);
    await log('admin_removed', targetEmail);
    return json({ ok: true });
  }

  return json({ error: 'Unknown action.' }, 400);
});