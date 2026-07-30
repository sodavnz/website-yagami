// Nén logo chi nhánh (site_settings.profile_image) xuống kích thước hợp lý.
// Logo hiển thị tối đa 96px trên giao diện, nên ảnh 512px là dư nét kể cả màn hình retina.
// Ảnh gốc 11112x11112 (1.84MB) khiến mọi khách phải tải gần 2MB chỉ để xem cái logo.
//
// Chạy: node --env-file=.env scripts/optimize-logos.mjs
// Chạy lại nhiều lần an toàn: ảnh đã đủ nhỏ sẽ được bỏ qua.

import { createClient } from '@supabase/supabase-js';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const execFileAsync = promisify(execFile);

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const WORKER_URL = process.env.WORKER_URL || process.env.VITE_R2_WORKER_URL;
const MIGRATION_SECRET = process.env.MIGRATION_SECRET;

const MAX_DIMENSION = 512;
const SIZE_THRESHOLD = 200 * 1024; // ảnh dưới 200KB coi như đã ổn, bỏ qua

const missing = Object.entries({ SUPABASE_URL, SERVICE_KEY, WORKER_URL, MIGRATION_SECRET })
  .filter(([, v]) => !v)
  .map(([k]) => k);

if (missing.length > 0) {
  console.error(`Thiếu biến môi trường: ${missing.join(', ')}`);
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

async function uploadToR2(buffer, path) {
  const res = await fetch(`${WORKER_URL}/upload?path=${encodeURIComponent(path)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'image/png', 'X-Migration-Secret': MIGRATION_SECRET },
    body: buffer,
  });
  if (!res.ok) throw new Error(`Worker lỗi ${res.status}: ${await res.text().catch(() => '')}`);
  return (await res.json()).url;
}

const { data: rows, error } = await supabase
  .from('site_settings')
  .select('id, branch_id, profile_image');

if (error) {
  console.error('Lỗi đọc site_settings:', error.message);
  process.exit(1);
}

// Nhiều chi nhánh có thể dùng chung một URL -> chỉ xử lý mỗi URL một lần.
const byUrl = new Map();
for (const row of rows || []) {
  if (!row.profile_image) continue;
  if (!byUrl.has(row.profile_image)) byUrl.set(row.profile_image, []);
  byUrl.get(row.profile_image).push(row);
}

console.log(`Có ${rows?.length || 0} bản ghi, ${byUrl.size} ảnh logo khác nhau.\n`);

const workDir = await mkdtemp(join(tmpdir(), 'logo-opt-'));
let optimized = 0;
let skipped = 0;
let failed = 0;

for (const [url, affectedRows] of byUrl) {
  const label = url.split('/').pop();
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Không tải được (HTTP ${res.status})`);
    const original = Buffer.from(await res.arrayBuffer());

    if (original.length < SIZE_THRESHOLD) {
      console.log(`BỎ QUA  ${label} (${(original.length / 1024).toFixed(0)}KB - đã đủ nhỏ)`);
      skipped++;
      continue;
    }

    const inPath = join(workDir, `in-${label}`);
    const outPath = join(workDir, `out-${label}`);
    await writeFile(inPath, original);

    await execFileAsync('ffmpeg', [
      '-y', '-i', inPath,
      '-vf', `scale='min(${MAX_DIMENSION},iw)':-1:flags=lanczos`,
      '-compression_level', '100',
      outPath,
    ]);

    const resized = await readFile(outPath);
    const newUrl = await uploadToR2(resized, `profile/logo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.png`);

    for (const row of affectedRows) {
      const { error: upErr } = await supabase
        .from('site_settings')
        .update({ profile_image: newUrl })
        .eq('id', row.id);
      if (upErr) throw upErr;
    }

    const saved = (1 - resized.length / original.length) * 100;
    console.log(
      `TỐI ƯU  ${label}: ${(original.length / 1024).toFixed(0)}KB -> ${(resized.length / 1024).toFixed(0)}KB ` +
      `(giảm ${saved.toFixed(1)}%, áp dụng cho ${affectedRows.length} chi nhánh)`
    );
    optimized++;
  } catch (err) {
    console.error(`LỖI     ${label}: ${err.message || err}`);
    failed++;
  }
}

await rm(workDir, { recursive: true, force: true });

console.log(`\nXong: ${optimized} ảnh đã tối ưu, ${skipped} bỏ qua, ${failed} lỗi.`);
