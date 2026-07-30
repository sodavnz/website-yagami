-- =============================================================
-- Migration: tạo bảng wifi_settings
-- Mục đích: lưu cấu hình Wi-Fi riêng cho từng chi nhánh.
--   Khớp với code: src/pages/admin/dashboard/components/WifiSettings.tsx
--   và src/lib/wifi.ts (cột: branch_id, ssid, password, security_type, is_active, updated_at)
-- Chạy file này trong Supabase Dashboard > SQL Editor.
-- =============================================================

-- 1) Bảng chính ------------------------------------------------
create table if not exists public.wifi_settings (
  id            bigint generated always as identity primary key,
  branch_id     uuid   not null references public.branches(id) on delete cascade,
  ssid          text   not null default '',
  password      text   not null default '',
  -- WPA | WEP | nopass  (mặc định WPA vì đa phần Wi-Fi quán là WPA/WPA2)
  security_type text   not null default 'WPA'
                  check (security_type in ('WPA', 'WEP', 'nopass')),
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- 2) Mỗi chi nhánh chỉ có 1 cấu hình Wi-Fi --------------------
--    (cần thiết để upsert onConflict: 'branch_id' hoạt động)
create unique index if not exists wifi_settings_branch_id_key
  on public.wifi_settings (branch_id);

-- 3) Tự cập nhật updated_at mỗi lần UPDATE ---------------------
create or replace function public.set_wifi_settings_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_wifi_settings_updated_at on public.wifi_settings;
create trigger trg_wifi_settings_updated_at
  before update on public.wifi_settings
  for each row execute function public.set_wifi_settings_updated_at();

-- 4) Row Level Security ---------------------------------------
-- LƯU Ý BẢO MẬT:
--   App này đăng nhập admin bằng mật khẩu tùy chỉnh (edge function),
--   KHÔNG dùng Supabase Auth, nên không có auth.uid() để phân quyền
--   theo staff. Các bảng hiện tại (social_links, navigation_links...)
--   đang ghi trực tiếp từ client bằng anon key => cho phép anon đọc/ghi.
--   Bảng này theo cùng mô hình để chạy ngay. Mật khẩu Wi-Fi ở đây là
--   loại khách được phép biết (không phải bí mật nội bộ).
--   Nếu sau này chuyển sang Supabase Auth, hãy siết lại policy INSERT/
--   UPDATE/DELETE theo chi nhánh được gán cho staff.

alter table public.wifi_settings enable row level security;

-- Public/khách: chỉ đọc các cấu hình đang bật
drop policy if exists "wifi_settings_select_active" on public.wifi_settings;
create policy "wifi_settings_select_active"
  on public.wifi_settings
  for select
  using (is_active = true);

-- Admin dashboard (anon key): đọc toàn bộ để chỉnh sửa
drop policy if exists "wifi_settings_select_all" on public.wifi_settings;
create policy "wifi_settings_select_all"
  on public.wifi_settings
  for select
  to anon, authenticated
  using (true);

-- Admin dashboard (anon key): thêm cấu hình
drop policy if exists "wifi_settings_insert" on public.wifi_settings;
create policy "wifi_settings_insert"
  on public.wifi_settings
  for insert
  to anon, authenticated
  with check (true);

-- Admin dashboard (anon key): cập nhật cấu hình
drop policy if exists "wifi_settings_update" on public.wifi_settings;
create policy "wifi_settings_update"
  on public.wifi_settings
  for update
  to anon, authenticated
  using (true)
  with check (true);

-- Admin dashboard (anon key): xóa cấu hình
drop policy if exists "wifi_settings_delete" on public.wifi_settings;
create policy "wifi_settings_delete"
  on public.wifi_settings
  for delete
  to anon, authenticated
  using (true);
