import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
// Run with: node --env-file=.env.local scripts/upload_to_supabase.mjs
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  console.log('Fetching buckets...');
  const { data: buckets, error: bucketsErr } = await supabase.storage.listBuckets();
  console.log('Buckets:', buckets, bucketsErr);

  // Check if bucket 'projects' or 'project' exists
  let targetBucket = buckets?.find(b => b.name === 'projects' || b.name === 'project')?.name;
  
  if (!targetBucket) {
    console.log('Creating bucket "projects"...');
    const { data: newBucket, error: createErr } = await supabase.storage.createBucket('projects', { public: true });
    console.log('Create result:', newBucket, createErr);
    targetBucket = newBucket ? 'projects' : (buckets?.[0]?.name || 'projects');
  }

  console.log(`Using target bucket: ${targetBucket}`);

  const projectsDir = path.resolve(process.cwd(), 'public/Projects');
  
  function getFiles(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
      file = path.join(dir, file);
      const stat = fs.statSync(file);
      if (stat && stat.isDirectory()) {
        results = results.concat(getFiles(file));
      } else {
        results.push(file);
      }
    });
    return results;
  }

  const allFiles = getFiles(projectsDir);
  console.log(`Found ${allFiles.length} files to upload...`);

  for (const filePath of allFiles) {
    const relPath = path.relative(path.resolve(process.cwd(), 'public'), filePath).replace(/\\/g, '/');
    const fileBuffer = fs.readFileSync(filePath);
    
    let contentType = 'application/octet-stream';
    if (filePath.endsWith('.png')) contentType = 'image/png';
    else if (filePath.endsWith('.jpg') || filePath.endsWith('.jpeg')) contentType = 'image/jpeg';
    else if (filePath.endsWith('.pdf')) contentType = 'application/pdf';
    else if (filePath.endsWith('.apk')) contentType = 'application/vnd.android.package-archive';

    console.log(`Uploading ${relPath}...`);
    const { data, error } = await supabase.storage
      .from(targetBucket)
      .upload(relPath, fileBuffer, {
        contentType,
        upsert: true,
      });

    if (error) {
      console.error(`Error uploading ${relPath}:`, error.message);
    } else {
      console.log(`Uploaded ${relPath} -> ${data.path}`);
    }
  }

  // Also upload CV
  const cvPath = path.resolve(process.cwd(), 'public/CV.pdf');
  if (fs.existsSync(cvPath)) {
    const cvBuffer = fs.readFileSync(cvPath);
    console.log('Uploading CV.pdf...');
    const { data, error } = await supabase.storage
      .from(targetBucket)
      .upload('CV.pdf', cvBuffer, {
        contentType: 'application/pdf',
        upsert: true,
      });
    console.log('CV upload result:', data, error);
  }

  console.log('Upload process completed!');
}

run().catch(console.error);
