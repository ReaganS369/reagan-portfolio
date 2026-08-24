import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://mmppezzzykbbfiqturvz.supabase.co';
const supabaseKey = 'sb_publishable_zvqIDIePaf0fB3IQ4KEDOg_CY_Kz5nl';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testBuckets() {
  const names = ['project', 'projects', 'portfolio', 'media', 'images', 'assets', 'public', 'uploads', 'documents'];
  for (const name of names) {
    const { data, error } = await supabase.storage.from(name).list();
    console.log(`Bucket "${name}":`, error ? error.message : `FOUND (files: ${data?.length})`);
  }
}

testBuckets().catch(console.error);
