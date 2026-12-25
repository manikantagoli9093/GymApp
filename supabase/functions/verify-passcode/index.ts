// Deploy: supabase functions deploy verify-passcode --no-verify-jwt
// This endpoint is intentionally service-role-only for the passcode table;
// it never returns hashes. Add a rate limit at your CDN/auth gateway in production.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' }

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors })
  const auth = request.headers.get('Authorization') ?? ''
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const caller = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } })
  const { data: identity } = await caller.auth.getUser()
  if (!identity.user) return Response.json({ error: 'Unauthorized' }, { status: 401, headers: cors })
  const { stage, passcode } = await request.json()
  if (!['passcode_1_hash', 'passcode_2_hash', 'admin_passcode_hash'].includes(stage) || !/^\d{4,12}$/.test(passcode)) return Response.json({ error: 'Invalid request' }, { status: 400, headers: cors })
  const { data: record } = await admin.from('app_passcodes').select('*').eq('user_id', identity.user.id).single()
  if (!record) return Response.json({ error: 'Passcodes not configured' }, { status: 404, headers: cors })
  if (record.locked_until && new Date(record.locked_until) > new Date()) return Response.json({ valid: false, locked: true }, { status: 429, headers: cors })
  const encoder = new TextEncoder()
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(passcode)))).map((byte) => byte.toString(16).padStart(2, '0')).join('')
  const valid = hash === record[stage]
  const failed = valid ? 0 : record.failed_attempts + 1
  await admin.from('app_passcodes').update({ failed_attempts: failed, locked_until: failed >= 5 ? new Date(Date.now() + 30_000).toISOString() : null }).eq('user_id', identity.user.id)
  return Response.json({ valid, locked: !valid && failed >= 5 }, { headers: cors })
})
