import { useState, useEffect } from 'react';
import { supabase } from '../../../../lib/supabase';

interface SocialLink {
  id: string;
  platform: string;
  url: string;
  icon_class: string;
  gradient_colors: string;
  display_order: number;
  is_active: boolean;
}

interface SocialLinksProps {
  branchId: string | number;
}

const GRADIENT_OPTIONS = [
  { value: 'from-[#1877F2] to-[#0C63D4]',  label: 'Facebook',   css: 'linear-gradient(135deg,#1877F2,#0C63D4)' },
  { value: 'from-[#0084FF] to-[#0066CC]',  label: 'Messenger',  css: 'linear-gradient(135deg,#0084FF,#0066CC)' },
  { value: 'from-[#0068FF] to-[#0052CC]',  label: 'Zalo',       css: 'linear-gradient(135deg,#0068FF,#0052CC)' },
  { value: 'from-[#E4405F] to-[#C13584]',  label: 'Instagram',  css: 'linear-gradient(135deg,#E4405F,#833ab4)' },
  { value: 'from-[#25D366] to-[#128C7E]',  label: 'WhatsApp',   css: 'linear-gradient(135deg,#25D366,#128C7E)' },
  { value: 'from-[#FF0000] to-[#CC0000]',  label: 'YouTube',    css: 'linear-gradient(135deg,#FF0000,#CC0000)' },
  { value: 'from-[#1DA1F2] to-[#0C85D0]',  label: 'Twitter/X',  css: 'linear-gradient(135deg,#1DA1F2,#0C85D0)' },
  { value: 'from-[#0A66C2] to-[#004182]',  label: 'LinkedIn',   css: 'linear-gradient(135deg,#0A66C2,#004182)' },
  { value: 'from-blue-500 to-blue-600',     label: 'Blue',       css: 'linear-gradient(135deg,#3B82F6,#2563EB)' },
  { value: 'from-purple-500 to-purple-600', label: 'Purple',     css: 'linear-gradient(135deg,#A855F7,#9333EA)' },
  { value: 'from-pink-500 to-pink-600',     label: 'Pink',       css: 'linear-gradient(135deg,#EC4899,#DB2777)' },
  { value: 'from-red-500 to-red-600',       label: 'Red',        css: 'linear-gradient(135deg,#EF4444,#DC2626)' },
  { value: 'from-orange-500 to-orange-600', label: 'Orange',     css: 'linear-gradient(135deg,#F97316,#EA580C)' },
  { value: 'from-green-500 to-green-600',   label: 'Green',      css: 'linear-gradient(135deg,#22C55E,#16A34A)' },
  { value: 'theme',                          label: 'Theo chủ đề', css: '' },
];

const THEME_CSS: Record<string, string> = {
  worldcup:   'linear-gradient(135deg,#1FAA59,#F7C948,#E84118)',
  liberation: 'linear-gradient(135deg,#B8860B,#FFD700)',
  tet:        'linear-gradient(135deg,#DC2626,#F59E0B)',
  valentine:  'linear-gradient(135deg,#EC4899,#E11D48)',
  default:    'linear-gradient(135deg,#EE4D2D,#FF6533)',
};

export default function SocialLinks({ branchId }: SocialLinksProps) {
  const [links, setLinks] = useState<SocialLink[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showAddForm, setShowAddForm] = useState(false);
  const [visualTheme, setVisualTheme] = useState('default');
  const [newLink, setNewLink] = useState({
    platform: '',
    url: '',
    icon_class: '',
    gradient_colors: 'from-[#1877F2] to-[#0C63D4]',
  });

  useEffect(() => {
    if (branchId) {
      loadLinks();
      loadTheme();
    }
  }, [branchId]);

  const loadTheme = async () => {
    try {
      const { data } = await supabase
        .from('branches')
        .select('visual_theme')
        .eq('id', branchId)
        .single();
      if (data?.visual_theme) setVisualTheme(data.visual_theme);
    } catch { /* ignore */ }
  };

  const loadLinks = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('social_links')
        .select('*')
        .eq('branch_id', branchId)
        .order('display_order', { ascending: true });
      if (error) throw error;
      setLinks(data || []);
    } catch (error) {
      console.error('Error loading social links:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    if (!newLink.platform || !newLink.url || !newLink.icon_class) {
      setMessage({ type: 'error', text: 'Vui lòng điền đầy đủ thông tin!' });
      return;
    }
    try {
      const maxOrder = links.length > 0 ? Math.max(...links.map(l => l.display_order)) : 0;
      const { error } = await supabase.from('social_links').insert({
        platform: newLink.platform,
        url: newLink.url,
        icon_class: newLink.icon_class,
        gradient_colors: newLink.gradient_colors,
        branch_id: branchId,
        display_order: maxOrder + 1,
        is_active: true,
      });
      if (error) throw error;
      setMessage({ type: 'success', text: 'Thêm mạng xã hội thành công!' });
      setShowAddForm(false);
      setNewLink({ platform: '', url: '', icon_class: '', gradient_colors: 'from-[#1877F2] to-[#0C63D4]' });
      await loadLinks();
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    }
  };

  const handleUpdate = async (id: string) => {
    try {
      const link = links.find(l => l.id === id);
      if (!link) return;
      const { error } = await supabase
        .from('social_links')
        .update({ platform: link.platform, url: link.url, icon_class: link.icon_class, gradient_colors: link.gradient_colors })
        .eq('id', id);
      if (error) throw error;
      setMessage({ type: 'success', text: 'Cập nhật thành công!' });
      setEditingId(null);
      await loadLinks();
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc muốn xóa mạng xã hội này?')) return;
    try {
      const { error } = await supabase.from('social_links').delete().eq('id', id);
      if (error) throw error;
      setMessage({ type: 'success', text: 'Xóa thành công!' });
      await loadLinks();
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    }
  };

  const handleToggleActive = async (id: string, isActive: boolean) => {
    try {
      const { error } = await supabase.from('social_links').update({ is_active: !isActive }).eq('id', id);
      if (error) throw error;
      await loadLinks();
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    }
  };

  const getSwatchCSS = (value: string) => {
    if (value === 'theme') return THEME_CSS[visualTheme] ?? THEME_CSS.default;
    return GRADIENT_OPTIONS.find(o => o.value === value)?.css ?? '';
  };

  const GradientPicker = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => (
    <div className="grid grid-cols-5 gap-2 p-3 bg-zinc-900 border border-zinc-700 rounded-xl">
      {GRADIENT_OPTIONS.map(opt => {
        const css = opt.value === 'theme' ? (THEME_CSS[visualTheme] ?? THEME_CSS.default) : opt.css;
        const isSelected = value === opt.value;
        const isTheme = opt.value === 'theme';
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`flex flex-col items-center gap-1.5 p-1.5 rounded-lg transition-all cursor-pointer ${
              isSelected
                ? 'bg-white/15 ring-2 ring-white/50 scale-105'
                : 'hover:bg-white/8 hover:scale-105'
            } ${isTheme ? 'col-span-2' : ''}`}
            title={opt.label}
          >
            <div
              className={`shadow-md flex-shrink-0 relative ${isTheme ? 'w-full h-8 rounded-lg' : 'w-9 h-9 rounded-full'}`}
              style={{ background: css }}
            >
              {isTheme && (
                <span className="absolute inset-0 flex items-center justify-center">
                  <i className="ri-palette-line text-white/80 text-sm" />
                </span>
              )}
            </div>
            <span className={`text-[10px] font-medium leading-tight text-center truncate w-full ${
              isSelected ? 'text-white' : 'text-zinc-400'
            }`}>
              {opt.label}
            </span>
          </button>
        );
      })}
    </div>
  );

  if (loading) {
    return <div className="text-zinc-100 text-center py-8 font-semibold">Đang tải...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-zinc-100">Quản lý mạng xã hội</h2>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-green-300 text-green-800 font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap"
        >
          <i className="ri-add-line mr-2 w-4 h-4 inline-flex items-center justify-center"></i>
          Thêm mạng xã hội
        </button>
      </div>

      {message.text && (
        <div className={`p-4 rounded-xl ${
          message.type === 'success'
            ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-semibold'
            : 'bg-red-500/10 border border-red-500/20 text-red-400 font-semibold'
        }`}>
          {message.text}
        </div>
      )}

      {/* Add Form */}
      {showAddForm && (
        <div className="bg-[#18181B] border border-zinc-800 rounded-2xl p-6">
          <h3 className="text-xl font-bold text-zinc-100 mb-4">Thêm mạng xã hội mới</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-zinc-100 text-sm font-semibold mb-2">Tên nền tảng</label>
              <input
                type="text"
                value={newLink.platform}
                onChange={(e) => setNewLink({ ...newLink, platform: e.target.value })}
                className="w-full bg-[#18181B] border border-zinc-700 rounded-xl px-4 py-2 text-zinc-100 font-medium placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#E84118] focus:border-red-500/40"
                placeholder="VD: Facebook, Zalo, Messenger..."
              />
            </div>
            <div>
              <label className="block text-zinc-100 text-sm font-semibold mb-2">URL</label>
              <input
                type="text"
                value={newLink.url}
                onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                className="w-full bg-[#18181B] border border-zinc-700 rounded-xl px-4 py-2 text-zinc-100 font-medium placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#E84118] focus:border-red-500/40"
                placeholder="https://..."
              />
            </div>
            <div>
              <label className="block text-zinc-100 text-sm font-semibold mb-2">Icon class (Remix Icon)</label>
              <input
                type="text"
                value={newLink.icon_class}
                onChange={(e) => setNewLink({ ...newLink, icon_class: e.target.value })}
                className="w-full bg-[#18181B] border border-zinc-700 rounded-xl px-4 py-2 text-zinc-100 font-medium placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#E84118] focus:border-red-500/40"
                placeholder="ri-facebook-fill"
              />
              <p className="text-zinc-400 text-xs mt-1 font-medium">
                Tìm icon tại:{' '}
                <a href="https://remixicon.com/" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline cursor-pointer font-semibold">
                  remixicon.com
                </a>
              </p>
            </div>
            <div>
              <label className="block text-zinc-100 text-sm font-semibold mb-2">
                Màu gradient
                {newLink.gradient_colors && (
                  <span className="ml-2 inline-flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full inline-block border border-white/20" style={{ background: getSwatchCSS(newLink.gradient_colors) }} />
                    <span className="text-zinc-400 font-normal">
                      {GRADIENT_OPTIONS.find(o => o.value === newLink.gradient_colors)?.label}
                    </span>
                  </span>
                )}
              </label>
              <GradientPicker
                value={newLink.gradient_colors}
                onChange={(v) => setNewLink({ ...newLink, gradient_colors: v })}
              />
            </div>
            {/* Preview */}
            <div className="flex items-center gap-3 p-3 bg-zinc-900/60 rounded-xl border border-zinc-800">
              <div
                className="w-12 h-12 flex items-center justify-center rounded-full shadow-lg flex-shrink-0"
                style={{ background: getSwatchCSS(newLink.gradient_colors) }}
              >
                {newLink.icon_class
                  ? <i className={`${newLink.icon_class} text-xl text-white`} />
                  : <i className="ri-link text-xl text-white/60" />
                }
              </div>
              <span className="text-zinc-300 text-sm font-medium">{newLink.platform || 'Xem trước'}</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleAdd}
                className="flex-1 px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-green-300 text-green-800 font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap"
              >
                Thêm
              </button>
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setNewLink({ platform: '', url: '', icon_class: '', gradient_colors: 'from-[#1877F2] to-[#0C63D4]' });
                }}
                className="flex-1 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap"
              >
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Links List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {links.map((link) => (
          <div
            key={link.id}
            className={`bg-[#18181B] border border-zinc-800 rounded-2xl p-4 ${!link.is_active ? 'opacity-50' : ''}`}
          >
            {editingId === link.id ? (
              <div className="space-y-3">
                <div>
                  <label className="block text-zinc-100 text-sm font-semibold mb-2">Tên nền tảng</label>
                  <input
                    type="text"
                    value={link.platform}
                    onChange={(e) => setLinks(links.map(l => l.id === link.id ? { ...l, platform: e.target.value } : l))}
                    className="w-full bg-[#18181B] border border-zinc-700 rounded-xl px-4 py-2 text-zinc-100 font-medium focus:outline-none focus:ring-2 focus:ring-[#E84118] focus:border-red-500/40"
                  />
                </div>
                <div>
                  <label className="block text-zinc-100 text-sm font-semibold mb-2">URL</label>
                  <input
                    type="text"
                    value={link.url}
                    onChange={(e) => setLinks(links.map(l => l.id === link.id ? { ...l, url: e.target.value } : l))}
                    className="w-full bg-[#18181B] border border-zinc-700 rounded-xl px-4 py-2 text-zinc-100 font-medium focus:outline-none focus:ring-2 focus:ring-[#E84118] focus:border-red-500/40"
                  />
                </div>
                <div>
                  <label className="block text-zinc-100 text-sm font-semibold mb-2">Icon class (Remix Icon)</label>
                  <input
                    type="text"
                    value={link.icon_class}
                    onChange={(e) => setLinks(links.map(l => l.id === link.id ? { ...l, icon_class: e.target.value } : l))}
                    className="w-full bg-[#18181B] border border-zinc-700 rounded-xl px-4 py-2 text-zinc-100 font-medium placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-[#E84118] focus:border-red-500/40"
                    placeholder="ri-facebook-fill"
                  />
                </div>
                <div>
                  <label className="block text-zinc-100 text-sm font-semibold mb-2">
                    Màu gradient
                    <span className="ml-2 inline-flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full inline-block border border-white/20" style={{ background: getSwatchCSS(link.gradient_colors) }} />
                      <span className="text-zinc-400 font-normal">
                        {GRADIENT_OPTIONS.find(o => o.value === link.gradient_colors)?.label}
                      </span>
                    </span>
                  </label>
                  <GradientPicker
                    value={link.gradient_colors}
                    onChange={(v) => setLinks(links.map(l => l.id === link.id ? { ...l, gradient_colors: v } : l))}
                  />
                </div>
                {/* Preview */}
                <div className="flex items-center gap-3 p-3 bg-zinc-900/60 rounded-xl border border-zinc-800">
                  <div
                    className="w-12 h-12 flex items-center justify-center rounded-full shadow-lg flex-shrink-0"
                    style={{ background: getSwatchCSS(link.gradient_colors) }}
                  >
                    <i className={`${link.icon_class} text-xl text-white`} />
                  </div>
                  <span className="text-zinc-300 text-sm font-medium">{link.platform}</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleUpdate(link.id)}
                    className="flex-1 px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-green-300 text-green-800 font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap"
                  >
                    Lưu
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="flex-1 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap"
                  >
                    Hủy
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 flex items-center justify-center rounded-full shadow-lg flex-shrink-0"
                    style={{ background: getSwatchCSS(link.gradient_colors) }}
                  >
                    <i className={`${link.icon_class} text-xl text-white`}></i>
                  </div>
                  <div>
                    <h3 className="text-zinc-100 font-bold">{link.platform}</h3>
                    <p className="text-zinc-400 text-sm font-medium truncate max-w-[200px]">{link.url}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleActive(link.id, link.is_active)}
                    className={`w-8 h-8 flex items-center justify-center rounded-lg transition-all cursor-pointer ${
                      link.is_active
                        ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-green-300'
                        : 'bg-zinc-800 text-gray-500 hover:bg-zinc-700 border border-zinc-700'
                    }`}
                  >
                    <i className={link.is_active ? 'ri-eye-line' : 'ri-eye-off-line'}></i>
                  </button>
                  <button
                    onClick={() => setEditingId(link.id)}
                    className="w-8 h-8 flex items-center justify-center bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-blue-300 rounded-lg transition-all cursor-pointer"
                  >
                    <i className="ri-edit-line"></i>
                  </button>
                  <button
                    onClick={() => handleDelete(link.id)}
                    className="w-8 h-8 flex items-center justify-center bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-300 rounded-lg transition-all cursor-pointer"
                  >
                    <i className="ri-delete-bin-line"></i>
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {links.length === 0 && (
        <div className="text-center py-12 text-zinc-400">
          <i className="ri-links-line text-4xl mb-4 w-10 h-10 inline-flex items-center justify-center"></i>
          <p className="font-semibold">Chưa có mạng xã hội nào. Nhấn "Thêm mạng xã hội" để bắt đầu!</p>
        </div>
      )}
    </div>
  );
}
