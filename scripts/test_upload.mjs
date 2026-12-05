import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
// Run with: node --env-file=.env.local scripts/test_upload.mjs
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function testUpload() {
  const names = ['project', 'projects', 'portfolio', 'media', 'images', 'assets', 'public', 'uploads', 'documents'];
  for (const name of names) {
    const testBuf = Buffer.from('test');
    const { data, error } = await supabase.storage.from(name).upload('test.txt', testBuf, { upsert: true });
    console.log(`Upload to "${name}":`, error ? error.message : `SUCCESS -> ${data?.path}`);
  }
}

testUpload().catch(console.error);
