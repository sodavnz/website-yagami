export interface Env {
  IMAGES_BUCKET: R2Bucket;
  SUPABASE_URL: string;
  SUPABASE_ANON_KEY: string;
  PUBLIC_BASE_URL: string;
  ALLOWED_ORIGIN: string;
  MIGRATION_SECRET?: string;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

// ALLOWED_ORIGIN có thể chứa nhiều domain, cách nhau bằng dấu phẩy (kể cả localhost khi dev).
// Chỉ trả lại đúng origin của request nếu nó nằm trong danh sách - trình duyệt sẽ tự chặn
// những origin lạ.
function resolveOrigin(request: Request, env: Env): string {
  const allowed = (env.ALLOWED_ORIGIN || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  const requestOrigin = request.headers.get('Origin') || '';
  if (requestOrigin && allowed.includes(requestOrigin)) return requestOrigin;

  return allowed[0] || '';
}

function corsHeaders(origin: string): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type, X-Migration-Secret',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function json(body: unknown, status: number, headers: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json' },
  });
}

// Xác thực token đăng nhập admin bằng cách hỏi thẳng Supabase Auth (GET /auth/v1/user).
// Không cần biết thuật toán ký JWT (HS256/ES256...), không cần giữ secret nào trong Worker -
// nếu Supabase đổi cách ký token sau này, chỗ này vẫn hoạt động bình thường.
async function verifyWithSupabase(token: string, env: Env): Promise<boolean> {
  try {
    const res = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: env.SUPABASE_ANON_KEY,
      },
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function isAuthorized(request: Request, env: Env): Promise<boolean> {
  // Cho phép script migration dùng secret riêng (không cần JWT trình duyệt)
  const migrationSecret = request.headers.get('X-Migration-Secret');
  if (migrationSecret && env.MIGRATION_SECRET && migrationSecret === env.MIGRATION_SECRET) {
    return true;
  }

  const authHeader = request.headers.get('Authorization') || '';
  const token = authHeader.replace(/^Bearer\s+/i, '');
  if (!token) return false;

  return verifyWithSupabase(token, env);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const headers = corsHeaders(resolveOrigin(request, env));

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }

    const url = new URL(request.url);
    const path = url.searchParams.get('path');

    if (!path || path.includes('..') || path.startsWith('/')) {
      return json({ error: 'Thiếu hoặc sai tham số path' }, 400, headers);
    }

    if (request.method === 'POST' || request.method === 'DELETE') {
      const ok = await isAuthorized(request, env);
      if (!ok) {
        return json({ error: 'Unauthorized' }, 401, headers);
      }
    }

    if (request.method === 'POST') {
      const body = await request.arrayBuffer();

      if (body.byteLength === 0) {
        return json({ error: 'File rỗng' }, 400, headers);
      }
      if (body.byteLength > MAX_FILE_SIZE) {
        return json({ error: 'File vượt quá 10MB' }, 413, headers);
      }

      await env.IMAGES_BUCKET.put(path, body, {
        httpMetadata: {
          contentType: request.headers.get('Content-Type') || 'application/octet-stream',
        },
      });

      const publicUrl = `${env.PUBLIC_BASE_URL.replace(/\/$/, '')}/${path}`;
      return json({ url: publicUrl }, 200, headers);
    }

    if (request.method === 'DELETE') {
      await env.IMAGES_BUCKET.delete(path);
      return json({ success: true }, 200, headers);
    }

    return json({ error: 'Method not allowed' }, 405, headers);
  },
};
