import { useState, useEffect } from 'react';
import { supabase } from '../../../../lib/supabase';

interface BranchEffectsProps {
  branchId: string;
  selectedBranch?: { id: string; name: string; slug: string } | null;
}

export default function BranchEffects({ branchId }: BranchEffectsProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  const [formData, setFormData] = useState({
    effect_type: 'none',
    effect_intensity: 30,
    theme_mode: 'default',
    visual_theme: 'default'
  });

  useEffect(() => {
    if (branchId) {
      fetchBranchEffects();
    }
  }, [branchId]);

  const fetchBranchEffects = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('branches')
        .select('effect_type, effect_intensity, theme_mode, visual_theme')
        .eq('id', branchId)
        .single();

      if (error) throw error;

      if (data) {
        setFormData({
          effect_type: data.effect_type || 'none',
          effect_intensity: data.effect_intensity || 30,
          theme_mode: data.theme_mode || 'default',
          visual_theme: data.visual_theme || 'default'
        });
      }
    } catch (error) {
      console.error('Error fetching branch effects:', error);
      showMessage('error', 'Không thể tải cài đặt hiệu ứng');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const { error } = await supabase
        .from('branches')
        .update({
          effect_type: formData.effect_type,
          effect_intensity: formData.effect_intensity,
          theme_mode: formData.theme_mode,
          visual_theme: formData.visual_theme
        })
        .eq('id', branchId);

      if (error) throw error;

      showMessage('success', 'Cập nhật hiệu ứng và giao diện thành công!');
    } catch (error) {
      console.error('Error updating effects:', error);
      showMessage('error', 'Có lỗi xảy ra khi cập nhật hiệu ứng');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8 text-zinc-300 font-medium">Đang tải...</div>;
  }

  if (!branchId) {
    return (
      <div className="text-center py-8">
        <p className="text-zinc-300 font-medium">Vui lòng chọn chi nhánh để quản lý hiệu ứng</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        {message && (
          <div className={`p-4 rounded-lg font-semibold ${message.type === 'success' ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border border-red-500/20 text-red-400'}`}>
            {message.text}
          </div>
        )}

        <div className="bg-[#18181B] rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-zinc-200 flex items-center gap-2">
              <i className="ri-palette-line text-[#E84118]"></i>
              Hiệu ứng trang
            </h2>
          </div>

          <div>
            <h2 className="text-xl font-bold text-zinc-100 mb-2">Giao diện & Hiệu ứng đặc biệt</h2>
            <p className="text-sm text-zinc-400 font-medium">
              Tùy chỉnh giao diện và hiệu ứng hiển thị trên website của chi nhánh
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Visual Theme Selection - GIAO DIỆN */}
            <div className="bg-[#18181B] p-6 rounded-lg border border-zinc-700">
              <div className="flex items-center gap-2 mb-4">
                <i className="ri-palette-line text-2xl text-red-400"></i>
                <h3 className="text-lg font-bold text-zinc-100">🎨 Giao diện trang</h3>
              </div>
              <p className="text-sm text-zinc-400 mb-4 font-medium">
                Chọn giao diện chủ đạo cho trang chi nhánh (màu sắc, bố cục, phong cách)
              </p>
              
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, visual_theme: 'default' })}
                  className={`w-full p-6 rounded-xl border-2 transition-all cursor-pointer ${
                    formData.visual_theme === 'default'
                      ? 'border-red-500 bg-red-500/10'
                      : 'border-zinc-800 bg-[#18181B] hover:border-zinc-600'
                  }`}
                >
                  <div className="flex items-center justify-center w-16 h-16 mx-auto mb-3 text-4xl">
                    <i className="ri-layout-line text-zinc-300"></i>
                  </div>
                  <div className="text-base font-bold text-zinc-100 text-center mb-2">Giao diện mặc định</div>
                  <div className="text-xs text-zinc-400 text-center">
                    Giao diện hiện đại với gradient tối và hiệu ứng ánh sáng
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, visual_theme: 'red' })}
                  className={`w-full p-6 rounded-xl border-2 transition-all cursor-pointer ${
                    formData.visual_theme === 'red'
                      ? 'border-red-500 bg-red-500/10'
                      : 'border-zinc-800 bg-[#18181B] hover:border-zinc-600'
                  }`}
                >
                  <div className="flex items-center justify-center w-16 h-16 mx-auto mb-3 text-4xl">
                    <i className="ri-fire-fill text-red-600"></i>
                  </div>
                  <div className="text-base font-bold text-zinc-100 text-center mb-2">Giao diện Đỏ</div>
                  <div className="text-xs text-zinc-400 text-center">
                    Giao diện rực rỡ, họa tiết hình khối giống trang chủ
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, visual_theme: 'tet' })}
                  className={`w-full p-6 rounded-xl border-2 transition-all cursor-pointer ${
                    formData.visual_theme === 'tet'
                      ? 'border-red-500 bg-red-500/10'
                      : 'border-zinc-800 bg-[#18181B] hover:border-zinc-600'
                  }`}
                >
                  <div className="flex items-center justify-center w-16 h-16 mx-auto mb-3 text-4xl">
                    🧧
                  </div>
                  <div className="text-base font-bold text-zinc-100 text-center mb-2">Giao diện Tết</div>
                  <div className="text-xs text-zinc-400 text-center">
                    Màu đỏ vàng truyền thống, đèn lồng và phướn
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, visual_theme: 'valentine' })}
                  className={`w-full p-6 rounded-xl border-2 transition-all cursor-pointer ${
                    formData.visual_theme === 'valentine'
                      ? 'border-red-500 bg-red-500/10'
                      : 'border-zinc-800 bg-[#18181B] hover:border-zinc-600'
                  }`}
                >
                  <div className="flex items-center justify-center w-16 h-16 mx-auto mb-3 text-4xl">
                    💝
                  </div>
                  <div className="text-base font-bold text-zinc-100 text-center mb-2">Giao diện Valentine</div>
                  <div className="text-xs text-zinc-400 text-center">
                    Màu hồng đỏ lãng mạn với bong bóng trái tim
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, visual_theme: 'liberation' })}
                  className={`w-full p-6 rounded-xl border-2 transition-all cursor-pointer ${
                    formData.visual_theme === 'liberation'
                      ? 'border-red-500 bg-red-500/10'
                      : 'border-zinc-800 bg-[#18181B] hover:border-zinc-600'
                  }`}
                >
                  <div className="flex items-center justify-center w-16 h-16 mx-auto mb-3">
                    <svg viewBox="0 0 60 60" className="w-12 h-12">
                      <rect x="5" y="8" width="50" height="34" rx="2" fill="#DC2626" opacity="0.9"/>
                      <polygon points="30,14 33,22 41,22 34,27 37,35 30,30 23,35 26,27 19,22 27,22" fill="#FFD700"/>
                      <rect x="5" y="8" width="3" height="40" fill="#991B1B"/>
                    </svg>
                  </div>
                  <div className="text-base font-bold text-zinc-100 text-center mb-2">Giao diện 30/4</div>
                  <div className="text-xs text-zinc-400 text-center">
                    Chào mừng Giải phóng miền Nam, tông đỏ vàng hào hùng
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, visual_theme: 'worldcup', theme_mode: 'default' })}
                  className={`w-full p-6 rounded-xl border-2 transition-all cursor-pointer ${
                    formData.visual_theme === 'worldcup'
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : 'border-zinc-800 bg-[#18181B] hover:border-zinc-600'
                  }`}
                >
                  <div className="flex items-center justify-center w-16 h-16 mx-auto mb-3">
                    <div className="relative w-14 h-14 rounded-full bg-gradient-to-br from-emerald-500 to-lime-300 shadow-lg shadow-emerald-500/20 flex items-center justify-center">
                      <i className="ri-football-line text-3xl text-[#082417]"></i>
                      <span className="absolute -right-1 -top-1 h-4 w-4 rounded-full bg-red-500 border-2 border-zinc-900"></span>
                      <span className="absolute -left-1 bottom-1 h-4 w-4 rounded-full bg-yellow-400 border-2 border-zinc-900"></span>
                    </div>
                  </div>
                  <div className="text-base font-bold text-zinc-100 text-center mb-2">Giao diện World Cup</div>
                  <div className="text-xs text-zinc-400 text-center">
                    Không khí cổ động bóng đá, sân vận động, cờ và ánh đèn
                  </div>
                </button>
              </div>
            </div>

            {/* Theme Mode Selection - CHẾ ĐỘ MÀU */}
            <div className="bg-[#18181B] p-6 rounded-lg border border-zinc-700">
              <div className="flex items-center gap-2 mb-4">
                <i className="ri-contrast-2-line text-2xl text-sky-400"></i>
                <h3 className="text-lg font-bold text-zinc-100">🌓 Chế độ màu nền</h3>
              </div>
              <p className="text-sm text-zinc-400 mb-4 font-medium">
                Chọn chế độ màu nền (tối/sáng) cho giao diện đã chọn ở trên
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, theme_mode: 'default' })}
                  className={`w-full p-6 rounded-xl border-2 transition-all cursor-pointer ${
                    formData.theme_mode === 'default'
                      ? 'border-sky-500 bg-sky-500/10'
                      : 'border-zinc-800 bg-[#18181B] hover:border-zinc-600'
                  }`}
                >
                  <div className="flex items-center justify-center w-16 h-16 mx-auto mb-3 text-4xl">
                    <i className="ri-moon-line text-zinc-300"></i>
                  </div>
                  <div className="text-base font-bold text-zinc-100 text-center mb-2">Chế độ tối (Mặc định)</div>
                  <div className="text-xs text-zinc-400 text-center">
                    Nền tối với gradient xanh dương/tím
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, theme_mode: 'light' })}
                  className={`w-full p-6 rounded-xl border-2 transition-all cursor-pointer ${
                    formData.theme_mode === 'light'
                      ? 'border-sky-500 bg-sky-500/10'
                      : 'border-zinc-800 bg-[#18181B] hover:border-zinc-600'
                  }`}
                >
                  <div className="flex items-center justify-center w-16 h-16 mx-auto mb-3 text-4xl">
                    <i className="ri-sun-line text-zinc-300"></i>
                  </div>
                  <div className="text-base font-bold text-zinc-100 text-center mb-2">Chế độ sáng</div>
                  <div className="text-xs text-zinc-400 text-center">
                    Nền sáng với gradient trắng/xám nhạt
                  </div>
                </button>
              </div>
            </div>

            {/* Effect Type Selection - HIỆU ỨNG */}
            <div className="bg-[#18181B] p-6 rounded-lg border border-zinc-700">
              <div className="flex items-center gap-2 mb-4">
                <i className="ri-sparkling-line text-2xl text-red-400"></i>
                <h3 className="text-lg font-bold text-zinc-100">✨ Hiệu ứng đặc biệt</h3>
              </div>
              <p className="text-sm text-zinc-400 mb-4 font-medium">
                Thêm hiệu ứng động (tuyết rơi, pháo hoa...) lên trên giao diện
              </p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, effect_type: 'none' })}
                  className={`w-full p-4 rounded-xl border-2 transition-all cursor-pointer ${
                    formData.effect_type === 'none'
                      ? 'border-emerald-500 bg-emerald-500/10 shadow-lg shadow-emerald-500/5'
                      : 'border-zinc-800 bg-[#18181B] hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-center w-12 h-12 mx-auto mb-2 text-3xl">
                    <i className="ri-close-circle-line text-gray-400"></i>
                  </div>
                  <div className="text-sm font-semibold text-zinc-100 text-center">Không có</div>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, effect_type: 'snow' })}
                  className={`w-full p-4 rounded-xl border-2 transition-all cursor-pointer ${
                    formData.effect_type === 'snow'
                      ? 'border-emerald-500 bg-emerald-500/10 shadow-lg shadow-emerald-500/5'
                      : 'border-zinc-800 bg-[#18181B] hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-center w-12 h-12 mx-auto mb-2 text-3xl">
                    ❄️
                  </div>
                  <div className="text-sm font-semibold text-zinc-100 text-center">Tuyết rơi</div>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, effect_type: 'fireworks' })}
                  className={`w-full p-4 rounded-xl border-2 transition-all cursor-pointer ${
                    formData.effect_type === 'fireworks'
                      ? 'border-emerald-500 bg-emerald-500/10 shadow-lg shadow-emerald-500/5'
                      : 'border-zinc-800 bg-[#18181B] hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-center w-12 h-12 mx-auto mb-2 text-3xl">
                    🎆
                  </div>
                  <div className="text-sm font-semibold text-zinc-100 text-center">Pháo hoa</div>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, effect_type: 'hearts' })}
                  className={`w-full p-4 rounded-xl border-2 transition-all cursor-pointer ${
                    formData.effect_type === 'hearts'
                      ? 'border-emerald-500 bg-emerald-500/10 shadow-lg shadow-emerald-500/5'
                      : 'border-zinc-800 bg-[#18181B] hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-center w-12 h-12 mx-auto mb-2 text-3xl">
                    ❤️
                  </div>
                  <div className="text-sm font-semibold text-zinc-100 text-center">Trái tim bay</div>
                </button>
              </div>

              <p className="text-xs text-zinc-400 mt-4 font-medium">
                Hiệu ứng sẽ xuất hiện trên toàn bộ website (độc lập với giao diện)
              </p>
            </div>

            {/* Effect Intensity */}
            <div className="bg-[#18181B] p-6 rounded-lg border border-zinc-800">
              <h3 className="text-base font-bold text-zinc-100 mb-4">
                Cường độ hiệu ứng: {formData.effect_intensity}%
              </h3>
              
              <input
                type="range"
                min="0"
                max="50"
                value={formData.effect_intensity}
                onChange={(e) => setFormData({ ...formData, effect_intensity: parseInt(e.target.value) })}
                className="w-full h-2 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-red-600"
                disabled={formData.effect_type === 'none'}
              />
              
              <div className="flex justify-between text-xs text-zinc-400 mt-2 font-medium">
                <span>0% - Ít</span>
                <span>50% - Nhiều</span>
              </div>

              <p className="text-xs text-zinc-400 mt-4 font-medium">
                Điều chỉnh số lượng và tốc độ của hiệu ứng
              </p>

              <div className="mt-4 p-4 bg-sky-500/10 border border-sky-500/20 rounded-lg">
                <p className="text-sm text-sky-400 font-semibold">
                  💡 Khuyến nghị: Giữ cường độ ≤ 50% để tránh giật lag
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
              >
                {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
