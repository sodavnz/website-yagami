# Yagami Images Worker (Cloudflare R2)

Worker trung gian để admin dashboard upload/xóa ảnh trên Cloudflare R2. Đọc ảnh (khách xem
menu/gallery) đi thẳng qua R2 public URL, không qua Worker này.

## Cài đặt lần đầu

```bash
cd r2-worker
npm install
npx wrangler login          # mở trình duyệt, đăng nhập tài khoản Cloudflare
```

### 1. Tạo bucket R2

```bash
npx wrangler r2 bucket create yagami-images
```

Vào **Cloudflare Dashboard → R2 → yagami-images → Settings → Public Development URL**, bấm
**Enable** để lấy URL dạng `https://pub-xxxxxxxx.r2.dev`. Dán URL này vào `PUBLIC_BASE_URL`
trong `wrangler.toml`.

(Nếu có domain riêng trên Cloudflare, có thể gắn custom domain cho bucket thay vì dùng r2.dev.)

### 2. Sửa `wrangler.toml`

- `PUBLIC_BASE_URL`: URL public của bucket (bước 1).
- `ALLOWED_ORIGIN`: domain thật của website (vd `https://yagami.online`) để chặn CORS từ nơi khác.
- `SUPABASE_URL` / `SUPABASE_ANON_KEY`: lấy từ `.env` ở thư mục gốc (giống hệt giá trị frontend
  đang dùng - anon key vốn công khai, không phải bí mật).

Worker xác thực request upload/xóa bằng cách gọi `GET /auth/v1/user` của Supabase với token của
admin đang đăng nhập - không cần biết thuật toán ký JWT (kể cả sau khi Supabase đổi từ HS256
sang ES256), không cần giữ secret ký nào trong Worker.

### 3. Set secret cho script migration (không bắt buộc để deploy chạy được)

```bash
npx wrangler secret put MIGRATION_SECRET
# tự nghĩ 1 chuỗi ngẫu nhiên dài, dùng khi chạy script di chuyển ảnh cũ (../scripts/migrate-images-to-r2.mjs)
```

### 4. Deploy

```bash
npx wrangler deploy
```

Lệnh trên in ra URL dạng `https://yagami-images.<subdomain>.workers.dev` - copy vào
`VITE_R2_WORKER_URL` trong file `.env` ở thư mục gốc project, và `PUBLIC_BASE_URL` (bước 1)
vào `VITE_R2_PUBLIC_URL`.

### 5. Build lại app

Sau khi cập nhật `.env`, chạy lại `npm run build` ở thư mục gốc để bundle nhận biến mới, rồi
upload lại lên hosting như thường lệ.

## Sau khi quota Supabase reset (~27/7)

Chạy script chuyển toàn bộ ảnh cũ đang nằm trên Supabase Storage sang R2 (xem hướng dẫn ở đầu
file `scripts/migrate-images-to-r2.mjs`).
