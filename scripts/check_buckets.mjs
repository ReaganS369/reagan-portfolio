import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
// Run with: node --env-file=.env.local scripts/check_buckets.mjs
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function testBuckets() {
  const names = ['project', 'projects', 'portfolio', 'media', 'images', 'assets', 'public', 'uploads', 'documents'];
  for (const name of names) {
    const { data, error } = await supabase.storage.from(name).list();
    console.log(`Bucket "${name}":`, error ? error.message : `FOUND (files: ${data?.length})`);
  }
}

testBuckets().catch(console.error);
