import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

// TODO: remove "detail" from this response before launch
const fail = (step: string, err?: { message?: string } | null) => {
  console.error(step, err?.message ?? '');
  return json({ error: 'server_error', step, detail: err?.message ?? null }, 500);
};

// Reads the new key set (a JSON object with a "default" key), or the old single key.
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

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function makeCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  let phone = '';
  let code = '';
  let referral = '';
  try {
    const body = await req.json();
    phone = String(body.phone ?? '');
    code = String(body.code ?? '');
    referral = String(body.referral ?? '').trim().toUpperCase();
  } catch {
    return json({ error: 'bad_request' }, 400);
  }
  if (!/^\+234[789][01]\d{8}$/.test(phone) || !/^\d{6}$/.test(code) || !/^([A-Z2-9]{6})?$/.test(referral)) {
    return json({ error: 'invalid_input' }, 400);
  }

  const url = Deno.env.get('SUPABASE_URL') ?? '';
  const secretKey = readKey('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY');
  const publishableKey = readKey('SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY');
  if (!url || !secretKey || !publishableKey) {
    return fail('keys_missing', { message: `url:${!!url} secret:${!!secretKey} publishable:${!!publishableKey}` });
  }

  const admin = createClient(url, secretKey, { auth: { persistSession: false } });
  const anon = createClient(url, publishableKey, { auth: { persistSession: false } });

  const { data: ok, error: verifyError } = await admin.rpc('verify_invite', { p_phone: phone, p_code: code });
  if (verifyError) return fail('verify_invite', verifyError);
  if (!ok) return json({ error: 'invalid_invite' }, 401);

  // Accounts use a private, made-up email so no phone provider or SMS is needed.
  const email = `${phone.slice(1)}@phone.sabiroad.app`;
  const password = crypto.randomUUID() + crypto.randomUUID();

  const { data: existing, error: lookupError } = await admin
    .from('profiles')
    .select('id')
    .eq('phone', phone)
    .maybeSingle();
  if (lookupError) return fail('profile_lookup', lookupError);

  if (existing) {
    const { error } = await admin.auth.admin.updateUserById(existing.id, { password });
    if (error) return fail('update_user', error);
  } else {
    // A referral code only counts for people joining for the first time
    let referredBy: string | null = null;
    if (referral) {
      const { data: ref, error: refError } = await admin
        .from('profiles')
        .select('id')
        .eq('referral_code', referral)
        .maybeSingle();
      if (refError) return fail('referral_lookup', refError);
      if (!ref) return json({ error: 'invalid_referral' }, 400);
      referredBy = ref.id;
    }

    const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
    if (error || !data.user) return fail('create_user', error);
    const { error: profileError } = await admin
      .from('profiles')
      .insert({ id: data.user.id, phone, referral_code: makeCode(), referred_by: referredBy });
    if (profileError) {
      // undo the account so the next try starts clean
      await admin.auth.admin.deleteUser(data.user.id);
      return fail('create_profile', profileError);
    }
  }

  const { data: signedIn, error: signInError } = await anon.auth.signInWithPassword({ email, password });
  if (signInError || !signedIn.session) return fail('sign_in', signInError);

  return json({
    access_token: signedIn.session.access_token,
    refresh_token: signedIn.session.refresh_token,
  });
});