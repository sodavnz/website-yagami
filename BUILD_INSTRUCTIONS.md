# 🚀 Hướng dẫn Build và Deploy

> Cập nhật 28/07/2026 — build một lần, deploy ở thư mục gốc.

---

## 🎯 Cách hoạt động

Website **chỉ cần build MỘT LẦN** và deploy toàn bộ vào thư mục gốc. Bản thân ứng dụng đã hỗ
trợ sẵn nhiều chi nhánh thông qua đường dẫn URL:

| Đường dẫn | Hiển thị |
|-----------|----------|
| `yagami.online/` | Trang chọn chi nhánh |
| `yagami.online/rachsoi` | Trang Yagami Rạch Sỏi |
| `yagami.online/rachsoi/gallery` | Thư viện ảnh Rạch Sỏi |
| `yagami.online/rachsoi/contact` | Liên hệ Rạch Sỏi |
| `yagami.online/caitac` | Trang Yagami Cái Tắc |
| `yagami.online/admin` | Đăng nhập quản trị |
| `yagami.online/admin/dashboard` | Trang quản trị |

Chi nhánh được nhận diện từ đoạn đầu của đường dẫn (`/rachsoi` → slug `rachsoi`), rồi tải dữ
liệu tương ứng từ database. **Thêm chi nhánh mới không cần build lại** — chỉ cần tạo trong
Admin Dashboard là chạy được ngay.

---

## ⚠️ BƯỚC BẮT BUỘC TRƯỚC KHI BUILD

Từ khi chuyển ảnh sang Cloudflare R2, **file `.env` phải có đủ 4 biến** dưới đây. Vite nhúng
các biến này thẳng vào bundle lúc build — nếu thiếu, trang admin sẽ **không upload ảnh được**
(báo lỗi "Chưa cấu hình VITE_R2_WORKER_URL").

```env
VITE_PUBLIC_SUPABASE_URL="https://ernhbtyozgmeafvbigpc.supabase.co"
VITE_PUBLIC_SUPABASE_ANON_KEY="sb_publishable_..."
VITE_R2_WORKER_URL="https://yagami-images.sodavnz.workers.dev"
VITE_R2_PUBLIC_URL="https://pub-08d6782116014e70b6398e4c4c575f97.r2.dev"
```

`.env` nằm trong `.gitignore` nên **không có trên máy khác** — nếu build ở máy mới, phải tạo lại
file này trước.

**Không bao giờ** thêm tiền tố `VITE_` cho `SUPABASE_SERVICE_ROLE_KEY` hay `MIGRATION_SECRET` —
làm vậy sẽ đẩy khóa bí mật vào bundle và ai cũng đọc được.

---

## 🔨 Build

```powershell
cd D:\Antigravity\website-yagami
npm run build
```

Chỉ vậy thôi. Kết quả nằm trong thư mục **`out/`**.

> **Không cần đặt biến `BASE_PATH`.** Mặc định đã là `/` (xem `vite.config.ts`).
>
> Nếu trước đó bạn từng đặt `$env:BASE_PATH` trong cùng cửa sổ terminal, giá trị cũ vẫn còn và
> sẽ build sai. Xóa nó đi bằng lệnh:
> ```powershell
> Remove-Item Env:\BASE_PATH -ErrorAction SilentlyContinue
> ```

### Kiểm tra bản build đúng chưa

```powershell
Select-String -Path out\index.html -Pattern 'assets'
```

Đường dẫn phải là `/assets/...` (bắt đầu bằng dấu `/`, không có tên chi nhánh phía trước).

### Nếu build báo lỗi `EPERM: operation not permitted, unlink ... out\assets\...`

Thư mục `out/` đang bị khóa (dev server đang chạy, hoặc phần mềm diệt virus đang quét):

1. Tắt dev server (`Ctrl+C` ở terminal đang chạy `npm run dev`).
2. Nếu vẫn lỗi, đổi tên thư mục cũ rồi build lại:
   ```powershell
   Rename-Item out out_old
   npm run build
   ```
3. Xóa `out_old` sau khi máy nhả khóa (có thể cần khởi động lại máy).

---

## 📤 Upload lên hosting

### Cấu trúc trên hosting

```
public_html/
├── index.html          ← THAY khi deploy
├── assets/             ← THAY khi deploy
├── .htaccess           ← THAY khi deploy
├── api/                ← thư mục rỗng, tàn dư cũ, để nguyên
├── cgi-bin/            ← hệ thống, KHÔNG đụng
├── .well-known/        ← hệ thống (chứng chỉ SSL), KHÔNG đụng
├── caolanh/            ← website khác, KHÔNG đụng
├── kiemton/            ← website khác, KHÔNG đụng
└── nhaphang/           ← website khác, KHÔNG đụng
```

> ⚠️ **Trên hosting có 3 website khác** (`caolanh`, `kiemton`, `nhaphang`). File `.htaccess`
> trong project đã có dòng loại trừ chúng khỏi quy tắc chuyển hướng của Yagami:
> ```apache
> RewriteCond %{REQUEST_URI} !^/(caolanh|kiemton|nhaphang|api|cgi-bin|\.well-known)/
> ```
> **Thiếu dòng này, các trang con của 3 site kia sẽ bị chuyển nhầm về trang Yagami.**
> Nếu sau này thêm website mới vào hosting, nhớ bổ sung tên thư mục vào danh sách trên.

### Các bước

1. Chạy `npm run build`.
2. Vào cPanel → File Manager → `public_html/`.
3. **Sao lưu `.htaccess` hiện tại trước** (chọn file → Download), phòng khi cần khôi phục.
4. Xóa `index.html` và thư mục `assets/` cũ. **Chỉ xóa 2 thứ này** — không đụng vào các thư
   mục khác.
5. Upload **toàn bộ nội dung bên trong** thư mục `out/` (không upload cả thư mục `out`).
6. Upload `.htaccess` từ project, ghi đè file cũ.

> Thư mục `out/` có kèm file `.map` (source map) dung lượng lớn. Có thể **bỏ qua các file
> `.map`** khi upload — chúng chỉ phục vụ gỡ lỗi.

> Thư mục `out/api/` rỗng, không cần upload.

---

## ⚙️ File `.htaccess`

File `.htaccess` trong project đã cấu hình sẵn đúng cho cách deploy này, chỉ cần upload lên
`public_html/`. Phần quan trọng nhất:

```apache
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
```

Nghĩa là: mọi đường dẫn không trỏ tới file hoặc thư mục có thật đều trả về `index.html`, để
React Router phía trình duyệt tự xử lý. Không có dòng này, khách bấm F5 ở `/rachsoi/gallery`
sẽ gặp lỗi 404.

---

## ➕ Thêm chi nhánh mới

1. Đăng nhập `yagami.online/admin` → tab **"Chi nhánh"** → thêm mới, đặt slug (ví dụ `hatien`).
2. Thêm dữ liệu cho chi nhánh: Site Settings, Navigation Links, Social Links, Contact Info,
   Menu Images, Space Images.
3. Xong. Truy cập ngay `yagami.online/hatien`.

**Không cần build lại, không cần sửa `.htaccess`, không cần tạo thư mục trên hosting.**

---

## ✅ Kiểm tra sau khi deploy

1. `yagami.online/` → hiện trang chọn chi nhánh, liệt kê đủ các chi nhánh.
2. Bấm vào một chi nhánh → hiện đúng dữ liệu riêng của chi nhánh đó.
3. **Bấm F5 khi đang ở trang con** (ví dụ `yagami.online/rachsoi/gallery`) — nếu ra lỗi 404
   nghĩa là `.htaccess` chưa đúng hoặc chưa được upload.
4. Mở Console (F12) và tab Network, kiểm tra:
   - Không có lỗi 404 khi tải ảnh
   - Ảnh tải từ `pub-08d6782116014e70b6398e4c4c575f97.r2.dev` (Cloudflare R2)
   - **Không còn ảnh nào tải từ `supabase.co/storage`**
5. Đăng nhập `yagami.online/admin`, thử upload 1 ảnh để xác nhận kết nối R2 hoạt động.

---

## 🖼️ Quy tắc về ảnh (quan trọng)

Sự cố khóa dịch vụ tháng 7/2026 xảy ra do **ảnh quá nặng**: favicon và logo gốc là ảnh
11112×11112 pixel (1.84 MB), bị tải lại ở mọi lượt xem trang của mọi khách — tổng cộng gần
3.7 MB mỗi lượt xem, đốt hết 5 GB băng thông miễn phí của Supabase.

Để không lặp lại:

- **Logo / favicon:** tối đa 512×512 pixel. Ảnh hiển thị thực tế chỉ 40–96px.
- **Ảnh menu / không gian:** nén xuống dưới 300 KB trước khi upload. Dùng
  [squoosh.app](https://squoosh.app) hoặc [tinypng.com](https://tinypng.com).
- Ảnh nay lưu trên Cloudflare R2 (băng thông miễn phí không giới hạn) nên **không còn rủi ro
  khóa quota**, nhưng ảnh nhẹ vẫn giúp trang tải nhanh hơn nhiều, nhất là trên 4G.

---

## 🆘 Xử lý sự cố

### Lỗi 404 khi bấm F5 ở trang con
`.htaccess` chưa được upload lên `public_html/`, hoặc hosting chưa bật `mod_rewrite`.

### Vào `/rachsoi` nhưng ra trang chọn chi nhánh
Trên hosting có thư mục thật tên `rachsoi` trong `public_html/`, khiến Apache phục vụ thư mục
đó thay vì để React Router xử lý. Xóa thư mục đó đi.

### Website khác trên hosting (caolanh / kiemton / nhaphang) bị hỏng sau khi deploy
File `.htaccess` thiếu dòng loại trừ. Kiểm tra có dòng này trong khối `mod_rewrite` chưa:
```apache
RewriteCond %{REQUEST_URI} !^/(caolanh|kiemton|nhaphang|api|cgi-bin|\.well-known)/
```
Nếu vẫn lỗi, khôi phục `.htaccess` đã sao lưu rồi báo lại để xử lý — có thể site đó cần quy
tắc riêng.

### "Không tìm thấy chi nhánh"
Slug trong database không khớp với đường dẫn URL. Kiểm tra lại slug trong Admin Dashboard.

### Upload ảnh trong admin báo lỗi
- Kiểm tra `.env` có `VITE_R2_WORKER_URL` và `VITE_R2_PUBLIC_URL` chưa, rồi **build lại**.
- Kiểm tra Worker còn sống: mở `https://yagami-images.sodavnz.workers.dev/upload?path=x`
  (phải trả về lỗi 401 Unauthorized — như vậy là Worker đang chạy bình thường).
- Nếu domain website thay đổi, phải cập nhật `ALLOWED_ORIGIN` trong
  `r2-worker/wrangler.toml` rồi chạy `npx wrangler deploy`.

### Sau khi deploy, khách vẫn thấy bản cũ
Cache trình duyệt. File `.htaccess` đã cấu hình `index.html` không cache, nhưng khách cũ có thể
cần tải lại cứng (Ctrl+F5) một lần.
