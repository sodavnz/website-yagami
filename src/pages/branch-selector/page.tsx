import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';

interface Branch {
  id: string;
  name: string;
  slug: string;
  address: string;
  phone: string;
  hours: string;
}

// Bỏ dấu tiếng Việt để gõ "can tho" vẫn tìm được "Cần Thơ".
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/đ/g, 'd');

// Tách tỉnh/thành từ địa chỉ để làm nhãn trên thẻ.
// Địa chỉ nhập tay nên không phải lúc nào cũng sạch — trả về null khi
// không tách được gọn gàng, khi đó thẻ đơn giản là không hiện nhãn.
const getProvince = (address: string): string | null => {
  if (!address) return null;
  const main = address.split('(')[0]; // bỏ phần ghi chú trong ngoặc
  const last = main.split(',').pop()?.trim() ?? '';
  const cleaned = last.replace(/^(tỉnh|thành phố|tp\.?|t\.p\.?)\s+/i, '').trim();
  return cleaned.length > 0 && cleaned.length <= 20 ? cleaned : null;
};

export default function BranchSelector() {
  const navigate = useNavigate();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [logo, setLogo] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    document.title = 'Mì Cay Yagami - Hệ thống mì cay chất lượng';
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        // Lấy gộp 3 bảng rồi ghép ở client. Bản cũ query contact_info riêng cho
        // từng chi nhánh (1 + N request) — với 9 chi nhánh là 10 lượt gọi mỗi
        // lần mở trang chủ.
        const [branchRes, contactRes, settingsRes] = await Promise.all([
          supabase.from('branches').select('id, name, slug, address, phone').order('created_at', { ascending: true }),
          supabase.from('contact_info').select('branch_id, address, phone, working_hours'),
          supabase.from('site_settings').select('profile_image').limit(1),
        ]);

        if (branchRes.error) {
          console.error('Error loading branches:', branchRes.error);
          return;
        }

        const contacts = contactRes.data ?? [];
        const pick = (a?: string | null, b?: string | null) =>
          a && a.trim() !== '' ? a.trim() : (b ?? '').trim();

        setBranches(
          (branchRes.data ?? []).map((b) => {
            const c = contacts.find((x) => x.branch_id === b.id);
            return {
              id: b.id,
              name: b.name || 'Chi nhánh',
              slug: b.slug || '',
              address: pick(c?.address, b.address),
              phone: pick(c?.phone, b.phone),
              // Cột thật tên là working_hours. Bản cũ đọc `opening_hours` —
              // cột không tồn tại nên query lỗi và giờ mở luôn bị bỏ trống.
              hours: pick(c?.working_hours, ''),
            };
          })
        );

        setLogo(settingsRes.data?.[0]?.profile_image ?? '');
      } catch (error) {
        console.error('Error loading branches:', error);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const visible = useMemo(() => {
    const q = norm(query.trim());
    if (!q) return branches;
    return branches.filter((b) => norm(`${b.name} ${b.address}`).includes(q));
  }, [branches, query]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460]">
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-4 border-white/10 border-t-[#E84118] animate-spin"></div>
            <div
              className="absolute inset-2 rounded-full border-4 border-white/10 border-b-[#FF6533] animate-spin"
              style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}
            ></div>
          </div>
          <p className="text-white/50 text-sm tracking-wide">Đang tải...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460]">
      {/* Quầng sáng nền — cùng bộ orb với trang chi nhánh để hai trang liền mạch */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '1s' }}
        ></div>
        <div
          className="absolute top-1/2 left-1/2 w-96 h-96 bg-teal-500/20 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: '2s' }}
        ></div>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        {/* ============ HERO ============ */}
        <header className="min-h-[78vh] flex flex-col items-center justify-center text-center gap-5 py-16">
          {logo && (
            <img
              src={logo}
              alt="Mì Cay Yagami"
              className="w-24 h-auto animate-slide-up"
              style={{ filter: 'drop-shadow(0 8px 28px rgba(232,65,24,0.45))' }}
            />
          )}

          <h1
            className="text-5xl sm:text-6xl md:text-7xl font-extrabold text-white leading-[1.05] tracking-tight animate-slide-up"
            style={{ animationDelay: '0.1s' }}
          >
            Mì Cay{' '}
            <span
              style={{
                background: 'linear-gradient(135deg, #E84118, #FF6533)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Yagami
            </span>
          </h1>

          <span
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-white text-xs font-bold shadow-lg animate-slide-up"
            style={{ background: 'linear-gradient(to right, #E84118, #FF6533)', animationDelay: '0.2s' }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-white ring-4 ring-white/25"></span>
            Hệ Thống Mì Cay
          </span>

          <p
            className="max-w-md text-lg md:text-xl font-light text-white/70 leading-relaxed animate-slide-up"
            style={{ animationDelay: '0.3s' }}
          >
            Hương vị cay nồng — Đậm đà xứ Hàn
          </p>

          <a
            href="#branches"
            className="mt-2 inline-flex flex-col items-center gap-1.5 text-white/40 hover:text-white/70 focus-visible:text-white/70 transition-colors text-xs font-semibold uppercase tracking-[0.18em] animate-slide-up"
            style={{ animationDelay: '0.4s' }}
          >
            Chọn chi nhánh
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-4 h-4 animate-bounce"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
            </svg>
          </a>
        </header>

        {/* ============ CHI NHÁNH ============ */}
        <main id="branches" className="pb-24">
          <div className="flex flex-wrap items-end justify-between gap-5 mb-7">
            <div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight mb-1.5">Chọn chi nhánh</h2>
              <p className="text-white/50 text-sm">
                Chọn nơi gần bạn nhất để xem thực đơn, không gian và thông tin liên hệ.
              </p>
            </div>

            {branches.length > 3 && (
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm theo tên hoặc địa chỉ…"
                aria-label="Lọc chi nhánh"
                autoComplete="off"
                className="flex-[0_1_300px] min-w-[220px] px-4 py-2.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-sm placeholder:text-white/40 focus:outline-none focus:border-[#FF6533] focus:bg-white/[0.16] transition-colors"
              />
            )}
          </div>

          {visible.length > 0 ? (
            <ul className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 list-none p-0 m-0">
              {visible.map((branch, index) => {
                const province = getProvince(branch.address);
                return (
                  <li key={branch.id}>
                    <button
                      onClick={() => branch.slug && navigate(`/${branch.slug}`)}
                      className="group h-full w-full flex flex-col gap-3.5 p-5 text-left rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-lg cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:bg-white/[0.16] hover:border-white/[0.34] hover:shadow-[0_18px_44px_rgba(232,65,24,0.2)] focus:outline-none focus-visible:border-[#FF6533] animate-slide-up"
                      style={{ animationDelay: `${0.5 + index * 0.06}s` }}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className="flex-none w-11 h-11 rounded-xl grid place-items-center transition-transform duration-300 group-hover:scale-110"
                          style={{
                            background: 'linear-gradient(135deg, #E84118, #FF6533)',
                            boxShadow: '0 6px 18px rgba(232,65,24,0.32)',
                          }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" className="w-5 h-5">
                            <path d="M11.47 3.841a.75.75 0 0 1 1.06 0l8.69 8.69a.75.75 0 1 0 1.06-1.061l-8.689-8.69a2.25 2.25 0 0 0-3.182 0l-8.69 8.69a.75.75 0 1 0 1.061 1.06l8.69-8.689Z" />
                            <path d="m12 5.432 8.159 8.159c.03.03.06.058.091.086v6.198c0 1.035-.84 1.875-1.875 1.875H15a.75.75 0 0 1-.75-.75v-4.5a.75.75 0 0 0-.75-.75h-3a.75.75 0 0 0-.75.75V21a.75.75 0 0 1-.75.75H5.625a1.875 1.875 0 0 1-1.875-1.875v-6.198a2.29 2.29 0 0 0 .091-.086L12 5.432Z" />
                          </svg>
                        </span>

                        <div className="min-w-0">
                          {province && (
                            <span className="block text-[0.66rem] font-bold uppercase tracking-[0.15em] text-[#FF6533] mb-0.5">
                              {province}
                            </span>
                          )}
                          <h3 className="text-lg font-bold text-white leading-snug">{branch.name}</h3>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        {branch.address && (
                          <p className="flex items-start gap-2.5 m-0 text-[0.855rem] text-white/70 leading-relaxed">
                            <svg viewBox="0 0 20 20" fill="currentColor" className="flex-none w-4 h-4 mt-0.5 text-white/40">
                              <path
                                fillRule="evenodd"
                                d="M10 19s7-6.13 7-11a7 7 0 1 0-14 0c0 4.87 7 11 7 11Zm0-8.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z"
                                clipRule="evenodd"
                              />
                            </svg>
                            <span>{branch.address}</span>
                          </p>
                        )}

                        {branch.phone && (
                          <p className="flex items-center gap-2.5 m-0 text-[0.855rem] text-white/70 tabular-nums">
                            <svg viewBox="0 0 20 20" fill="currentColor" className="flex-none w-4 h-4 text-white/40">
                              <path
                                fillRule="evenodd"
                                d="M2 3.5A1.5 1.5 0 0 1 3.5 2h1.148a1.5 1.5 0 0 1 1.465 1.175l.716 3.223a1.5 1.5 0 0 1-1.052 1.767l-.933.267c-.41.117-.643.555-.48.95a11.542 11.542 0 0 0 6.254 6.254c.395.163.833-.07.95-.48l.267-.933a1.5 1.5 0 0 1 1.767-1.052l3.223.716A1.5 1.5 0 0 1 18 15.352V16.5a1.5 1.5 0 0 1-1.5 1.5H15c-1.149 0-2.263-.15-3.326-.43A13.022 13.022 0 0 1 2.43 8.326 13.019 13.019 0 0 1 2 5V3.5Z"
                                clipRule="evenodd"
                              />
                            </svg>
                            <span>{branch.phone}</span>
                          </p>
                        )}

                        {branch.hours && (
                          <p className="flex items-start gap-2.5 m-0 text-[0.855rem] text-white/70 tabular-nums">
                            <svg viewBox="0 0 20 20" fill="currentColor" className="flex-none w-4 h-4 mt-0.5 text-white/40">
                              <path
                                fillRule="evenodd"
                                d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm.75-13a.75.75 0 0 0-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 0 0 0-1.5h-3.25V5Z"
                                clipRule="evenodd"
                              />
                            </svg>
                            <span>{branch.hours}</span>
                          </p>
                        )}
                      </div>

                      <span
                        className="mt-auto self-start inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-white text-[0.84rem] font-bold transition-shadow duration-300 group-hover:shadow-[0_8px_22px_rgba(232,65,24,0.48)]"
                        style={{
                          background: 'linear-gradient(to right, #E84118, #FF6533)',
                          boxShadow: '0 5px 16px rgba(232,65,24,0.3)',
                        }}
                      >
                        Xem chi nhánh
                        <svg
                          viewBox="0 0 20 20"
                          fill="currentColor"
                          className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1"
                        >
                          <path
                            fillRule="evenodd"
                            d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="py-16 text-center rounded-2xl bg-white/[0.06] border border-white/10">
              <p className="text-white/40">
                {branches.length === 0 ? 'Chưa có chi nhánh nào' : 'Không tìm thấy chi nhánh nào khớp'}
              </p>
            </div>
          )}
        </main>

        <footer className="border-t border-white/10 py-7 text-center text-white/40 text-sm">
          © {new Date().getFullYear()} Mì Cay Yagami
        </footer>
      </div>
    </div>
  );
}
