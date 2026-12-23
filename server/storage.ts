import { createClient } from '@supabase/supabase-js';
import fs from 'node:fs';
import path from 'node:path';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const BUCKET_NAME = process.env.SUPABASE_BUCKET || 'love-uploads';

export const hasSupabaseStorage = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);

const supabase = hasSupabaseStorage
  ? createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!)
  : null;

const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');

let bucketChecked = false;

async function ensureBucket(): Promise<void> {
  if (!supabase || bucketChecked) return;
  const { data: buckets } = await supabase.storage.listBuckets();
  const exists = buckets?.some((b) => b.name === BUCKET_NAME);
  if (!exists) {
    await supabase.storage.createBucket(BUCKET_NAME, { public: true });
  }
  bucketChecked = true;
}

export async function saveUploadedFile(file: Express.Multer.File): Promise<string> {
  const ext = path.extname(file.originalname) || '';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;

  if (supabase) {
    await ensureBucket();
    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(safeName, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });
    if (error) {
      throw new Error(`Supabase upload failed: ${error.message}`);
    }
    const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(safeName);
    return data.publicUrl;
  }

  // Local fallback
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  const dest = path.join(UPLOADS_DIR, safeName);
  fs.writeFileSync(dest, file.buffer);
  return `/uploads/${safeName}`;
}
