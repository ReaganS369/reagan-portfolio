/**
 * Verifies docs/v2/APPLY_ME.sql with the PUBLIC anon key — i.e. exactly what
 * any visitor could do. Run after applying the SQL:
 *
 *   node --env-file=.env.local scripts/verify-guest-comments.mjs
 *
 * It creates one throwaway guest and one comment on target "site/__verify__",
 * then soft-deletes that comment. Nothing else is written.
 */
import { createClient } from '@supabase/supabase-js';
import crypto from 'node:crypto';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !key) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY');
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });

let failed = 0;
const ok = (name, pass, detail = '') => {
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  — ${detail}` : ''}`);
  if (!pass) failed++;
};

// 1. anon cannot read private notes (or the table at all)
{
  const { data, error } = await db.from('reviews').select('id, private_suggestion').limit(5);
  ok('anon cannot select reviews.private_suggestion', Boolean(error) || (data ?? []).length === 0, error?.code ?? `${data?.length} rows`);
}
// 2. the public view works and has no private column
{
  const { error } = await db.from('public_reviews').select('id').limit(1);
  ok('public_reviews view is readable', !error, error?.message);
  const leak = await db.from('public_reviews').select('private_suggestion').limit(1);
  ok('public_reviews has no private_suggestion', leak.error?.code === '42703', leak.error?.code);
}
// 3. anon cannot update / delete reviews directly
{
  // Aimed at an id that doesn't exist, so this is harmless even before the
  // fix: with the privilege revoked PostgREST answers 42501, without it 0 rows.
  const NONE = '00000000-0000-0000-0000-000000000000';
  const upd = await db.from('reviews').update({ public_review: 'x' }).eq('id', NONE).select('id');
  ok('anon cannot update reviews (privilege revoked)', upd.error?.code === '42501', upd.error?.code ?? 'update allowed');
  const del = await db.from('reviews').delete().eq('id', NONE).select('id');
  ok('anon cannot delete reviews (privilege revoked)', del.error?.code === '42501', del.error?.code ?? 'delete allowed');
}
// 4. anon cannot touch comments / guests directly
{
  const c = await db.from('comments').select('id').limit(1);
  ok('anon cannot select comments table', c.error?.code === '42501', c.error?.code);
  const g = await db.from('guests').select('secret_hash').limit(1);
  ok('anon cannot select guests table', g.error?.code === '42501', g.error?.code);
}
// 5. RPCs: right secret works, wrong secret fails
{
  const guestId = crypto.randomUUID();
  const secret = crypto.randomBytes(32).toString('base64url');
  const up = await db.rpc('upsert_guest', { p_guest_id: guestId, p_secret: secret, p_display_name: 'Verify bot', p_avatar: '', p_relationship: '' });
  ok('upsert_guest with a new pass', !up.error, up.error?.message);

  const created = await db.rpc('create_comment', {
    p_guest_id: guestId, p_secret: secret, p_target_type: 'site', p_target_id: '__verify__',
    p_body: 'Verification comment — safe to ignore.', p_visibility: 'public',
  });
  ok('create_comment with the right secret', !created.error, created.error?.message);
  const id = created.data?.id;

  const wrong = await db.rpc('edit_comment', { p_guest_id: guestId, p_secret: crypto.randomBytes(32).toString('base64url'), p_comment_id: id, p_body: 'hijack' });
  ok('edit_comment with a WRONG secret is refused', /forbidden/.test(wrong.error?.message ?? ''), wrong.error?.message);

  const right = await db.rpc('edit_comment', { p_guest_id: guestId, p_secret: secret, p_comment_id: id, p_body: 'Verification comment (edited).' });
  ok('edit_comment with the right secret', !right.error, right.error?.message);

  const seen = await db.from('public_comments').select('id, display_name, body').eq('id', id);
  ok('public_comments shows it with the guest name', seen.data?.[0]?.display_name === 'Verify bot', JSON.stringify(seen.data?.[0] ?? seen.error));

  const spam = await db.rpc('create_comment', { p_guest_id: guestId, p_secret: secret, p_target_type: 'site', p_target_id: '__verify__', p_body: 'aaaaaaaaaaaa', p_visibility: 'public' });
  ok('repeated-character body is rejected', /repeated/.test(spam.error?.message ?? ''), spam.error?.message);

  const hp = await db.rpc('create_comment', { p_guest_id: guestId, p_secret: secret, p_target_type: 'site', p_target_id: '__verify__', p_body: 'hello there', p_visibility: 'public', p_honeypot: 'bot' });
  ok('honeypot is rejected server-side', /rejected/.test(hp.error?.message ?? ''), hp.error?.message);

  const delWrong = await db.rpc('delete_comment', { p_guest_id: guestId, p_secret: 'x'.repeat(43), p_comment_id: id });
  ok('delete_comment with a WRONG secret is refused', /forbidden/.test(delWrong.error?.message ?? ''), delWrong.error?.message);

  const del = await db.rpc('delete_comment', { p_guest_id: guestId, p_secret: secret, p_comment_id: id });
  ok('delete_comment with the right secret', !del.error, del.error?.message);
}

console.log(failed ? `\n${failed} check(s) failed.` : '\nAll checks passed — the privacy note can be promised again (it is, automatically).');
process.exit(failed ? 1 : 0);
