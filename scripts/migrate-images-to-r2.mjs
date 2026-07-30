// Chạy 1 lần sau khi Supabase gỡ hạn chế, để chuyển toàn bộ ảnh cũ từ Supabase Storage sang
// Cloudflare R2, cập nhật lại URL trong database, và sửa luôn favicon/og:image trong index.html.
//
// Toàn bộ cấu hình đọc từ file .env ở thư mục gốc. Chạy đúng một lệnh:
//
//   node --env-file=.env scripts/migrate-images-to-r2.mjs
//
// Script chạy lại được nhiều lần an toàn: ảnh nào đã chuyển sang R2 sẽ tự động bị bỏ qua.

import { createClient } from '@supabase/supabase-js';
import { readFile, writeFile } from 'node:fs/promises';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const WORKER_URL = process.env.WORKER_URL || process.env.VITE_R2_WORKER_URL;
const MIGRATION_SECRET = process.env.MIGRATION_SECRET;

const missing = Object.entries({
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  WORKER_URL,
  MIGRATION_SECRET,
})
  .filter(([, v]) => !v)
  .map(([k]) => k);

if (missing.length > 0) {
  console.error(`Thiếu biến môi trường: ${missing.join(', ')}`);
  console.error('Chạy bằng: node --env-file=.env scripts/migrate-images-to-r2.mjs');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const OLD_STORAGE_MARKER = '/storage/v1/object/public/images/';

// [bảng, cột chứa url, id column, folder đích trên R2]
const TARGETS = [
  ['menu_images', 'image_url', 'id', 'menu'],
  ['space_images', 'image_url', 'id', 'space'],
  ['site_settings', 'profile_image', 'id', 'profile'],
];

async function uploadToR2(bytes, contentType, folder, ext) {
  const path = `${folder}/${Math.random().toString(36).substring(2)}-${Date.now()}.${ext}`;
  const res = await fetch(`${WORKER_URL}/upload?path=${encodeURIComponent(path)}`, {
    method: 'POST',
    headers: {
      'Content-Type': contentType || 'application/octet-stream',
      'X-Migration-Secret': MIGRATION_SECRET,
    },
    body: bytes,
  });

  if (!res.ok) {
    throw new Error(`Worker trả lỗi ${res.status}: ${await res.text().catch(() => '')}`);
  }

  const data = await res.json();
  return data.url;
}

async function migrateTable(table, column, idColumn, folder) {
  console.log(`\n=== ${table}.${column} ===`);

  const { data: rows, error } = await supabase.from(table).select(`${idColumn}, ${column}`);
  if (error) {
    console.error(`Lỗi đọc bảng ${table}:`, error.message);
    return;
  }

  const pending = (rows || []).filter((r) => r[column] && r[column].includes(OLD_STORAGE_MARKER));
  console.log(`Tìm thấy ${pending.length} ảnh cần chuyển.`);

  let success = 0;
  let failed = 0;

  for (const row of pending) {
    const oldUrl = row[column];
    try {
      const res = await fetch(oldUrl);
      if (!res.ok) throw new Error(`Không tải được ảnh gốc (HTTP ${res.status})`);

      const contentType = res.headers.get('content-type') || 'application/octet-stream';
      const ext = oldUrl.split('.').pop().split(/[?#]/)[0] || 'jpg';
      const bytes = new Uint8Array(await res.arrayBuffer());

      const newUrl = await uploadToR2(bytes, contentType, folder, ext);

      const { error: updateError } = await supabase
        .from(table)
        .update({ [column]: newUrl })
        .eq(idColumn, row[idColumn]);

      if (updateError) throw updateError;

      console.log(`  OK  ${row[idColumn]}: ${oldUrl} -> ${newUrl}`);
      success++;
    } catch (err) {
      console.error(`  LỖI ${row[idColumn]}: ${err.message || err}`);
      failed++;
    }
  }

  console.log(`Kết quả ${table}: ${success} thành công, ${failed} lỗi.`);
}

// index.html có 3 chỗ trỏ thẳng vào Supabase Storage (favicon, og:image, twitter:image).
// Favicon được tải ở MỌI lượt truy cập của MỌI khách nên đây là nguồn đốt egress liên tục,
// tách biệt hoàn toàn với ảnh menu/gallery trong database.
async function migrateIndexHtml() {
  console.log('\n=== index.html (favicon + og:image + twitter:image) ===');

  const file = new URL('../index.html', import.meta.url);
  let html;
  try {
    html = await readFile(file, 'utf8');
  } catch (err) {
    console.error('Không đọc được index.html:', err.message);
    return;
  }

  const urls = [...new Set(
    [...html.matchAll(/https:\/\/[^"'\s]*\/storage\/v1\/object\/public\/images\/[^"'\s]*/g)]
      .map((m) => m[0])
  )];

  if (urls.length === 0) {
    console.log('Không còn URL Supabase Storage nào trong index.html.');
    return;
  }

  console.log(`Tìm thấy ${urls.length} URL cần chuyển.`);

  let changed = 0;
  let failed = 0;

  for (const oldUrl of urls) {
    try {
      const res = await fetch(oldUrl);
      if (!res.ok) throw new Error(`Không tải được ảnh gốc (HTTP ${res.status})`);

      const contentType = res.headers.get('content-type') || 'application/octet-stream';
      const ext = oldUrl.split('.').pop().split(/[?#]/)[0] || 'png';
      const bytes = new Uint8Array(await res.arrayBuffer());

      const newUrl = await uploadToR2(bytes, contentType, 'profile', ext);
      html = html.split(oldUrl).join(newUrl);
      changed++;

      console.log(`  OK  ${oldUrl} -> ${newUrl}`);
    } catch (err) {
      failed++;
      console.error(`  LỖI ${oldUrl}: ${err.message || err}`);
    }
  }

  // Chỉ ghi đè khi thực sự có thay đổi - tránh báo nhầm là đã xong khi tất cả đều lỗi.
  if (changed > 0) {
    await writeFile(file, html, 'utf8');
    console.log(`Đã cập nhật index.html (${changed} URL). Nhớ chạy lại \`npm run build\` và upload lên hosting.`);
  } else {
    console.log(`Không thay đổi index.html (${failed} URL lỗi). Cần chạy lại sau.`);
  }
}

for (const [table, column, idColumn, folder] of TARGETS) {
  await migrateTable(table, column, idColumn, folder);
}

await migrateIndexHtml();

console.log('\nHoàn tất migration.');
