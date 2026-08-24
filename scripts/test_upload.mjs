import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://mmppezzzykbbfiqturvz.supabase.co';
const supabaseKey = 'sb_publishable_zvqIDIePaf0fB3IQ4KEDOg_CY_Kz5nl';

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
