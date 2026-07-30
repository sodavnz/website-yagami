import { supabase } from './supabase';

const WORKER_URL = import.meta.env.VITE_R2_WORKER_URL as string;
const PUBLIC_BASE_URL = import.meta.env.VITE_R2_PUBLIC_URL as string;

async function authHeader(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error('Chưa đăng nhập, vui lòng đăng nhập lại');
  return `Bearer ${token}`;
}

/**
 * Upload file lên Cloudflare R2 (qua Worker) và trả về public URL.
 * folder: 'menu' | 'space' | 'profile' ...
 */
export async function uploadImage(file: File, folder: string): Promise<string> {
  if (!WORKER_URL) {
    throw new Error('Chưa cấu hình VITE_R2_WORKER_URL');
  }

  const fileExt = file.name.split('.').pop();
  const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
  const path = `${folder}/${fileName}`;

  const res = await fetch(`${WORKER_URL}/upload?path=${encodeURIComponent(path)}`, {
    method: 'POST',
    headers: {
      Authorization: await authHeader(),
      'Content-Type': file.type || 'application/octet-stream',
    },
    body: file,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Lỗi tải ảnh lên: ${text || res.statusText}`);
  }

  const data = await res.json();
  return data.url as string;
}

/**
 * Xóa ảnh khỏi R2 dựa trên public URL đã lưu trong DB.
 * Nếu URL không thuộc R2 (ví dụ ảnh cũ còn trên Supabase), bỏ qua.
 */
export async function deleteImage(url: string): Promise<void> {
  const path = extractPath(url);
  if (!path || !WORKER_URL) return;

  try {
    const res = await fetch(`${WORKER_URL}/delete?path=${encodeURIComponent(path)}`, {
      method: 'DELETE',
      headers: { Authorization: await authHeader() },
    });
    if (!res.ok) {
      console.warn('R2 delete warning:', await res.text().catch(() => res.statusText));
    }
  } catch (err) {
    console.warn('R2 delete warning:', err);
  }
}

function extractPath(url: string): string | null {
  if (PUBLIC_BASE_URL && url.startsWith(PUBLIC_BASE_URL)) {
    return url.slice(PUBLIC_BASE_URL.length).replace(/^\/+/, '');
  }
  return null;
}
