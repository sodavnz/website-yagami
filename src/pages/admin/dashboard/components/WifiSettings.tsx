import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../../../lib/supabase';
import {
  buildWifiPayload,
  defaultWifiSettings,
  loadLocalWifiSettings,
  saveLocalWifiSettings,
  WifiSettings as WifiSettingsData,
} from '../../../../lib/wifi';

interface WifiSettingsProps {
  branchId: string | number;
}

export default function WifiSettings({ branchId }: WifiSettingsProps) {
  const [settings, setSettings] = useState<WifiSettingsData>(defaultWifiSettings);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setMessage({ type: '', text: '' });
    let loadedFromSupabase = false;

    try {
      const { data, error } = await supabase
        .from('wifi_settings')
        .select('ssid, password, security_type, is_active')
        .eq('branch_id', branchId)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setSettings({
          ssid: data.ssid || '',
          password: data.password || '',
          security_type: data.security_type || 'WPA',
          is_active: data.is_active ?? true,
        });
        loadedFromSupabase = true;
      }
    } catch {
      setMessage({
        type: 'warning',
        text: 'Đang dùng dữ liệu test trên trình duyệt vì chưa có bảng wifi_settings trong Supabase.',
      });
    } finally {
      if (!loadedFromSupabase) {
        setSettings(loadLocalWifiSettings(branchId));
      }
      setLoading(false);
    }
  }, [branchId]);

  useEffect(() => {
    if (branchId) {
      loadSettings();
    }
  }, [branchId, loadSettings]);

  const handleSave = async () => {
    setSaving(true);
    setMessage({ type: '', text: '' });

    const nextSettings = {
      ...settings,
      ssid: settings.ssid.trim(),
      security_type: 'WPA' as const,
    };

    if (!nextSettings.ssid || !nextSettings.password) {
      setMessage({ type: 'error', text: 'Vui lòng nhập Tên Wi-Fi và Password.' });
      setSaving(false);
      return;
    }

    saveLocalWifiSettings(branchId, nextSettings);

    try {
      const { error } = await supabase
        .from('wifi_settings')
        .upsert({
          branch_id: branchId,
          ssid: nextSettings.ssid,
          password: nextSettings.password,
          security_type: nextSettings.security_type,
          is_active: nextSettings.is_active,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'branch_id' });

      if (error) throw error;
      setMessage({ type: 'success', text: 'Đã lưu Wi-Fi vào Supabase.' });
    } catch {
      setMessage({ type: 'success', text: 'Đã lưu bản test trên trình duyệt. Sau khi tạo bảng Supabase, dữ liệu sẽ lưu thật.' });
    } finally {
      setSettings(nextSettings);
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="py-8 text-center text-zinc-500">Đang tải...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-zinc-100">Cài đặt Wi-Fi</h2>
        <p className="mt-1 text-sm font-medium text-zinc-400">
          Nhập đúng từng ký tự của Tên Wi-Fi và Password cho chi nhánh đang chọn.
        </p>
      </div>

      {message.text && (
        <div className={`rounded-xl border p-4 text-sm font-semibold ${
          message.type === 'error'
            ? 'border-red-500/20 bg-red-500/10 text-red-400'
            : message.type === 'warning'
              ? 'border-amber-500/20 bg-amber-500/10 text-amber-300'
              : 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
        }`}>
          {message.text}
        </div>
      )}

      <div className="rounded-2xl border border-zinc-800 bg-[#18181B] p-6 space-y-5">
        <label className="flex items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3">
          <div>
            <p className="font-semibold text-zinc-100">Hiển thị nút Kết nối Wi-Fi</p>
            <p className="text-sm text-zinc-500">Tắt mục này nếu chi nhánh đổi mật khẩu hoặc chưa muốn công khai.</p>
          </div>
          <input
            type="checkbox"
            checked={settings.is_active}
            onChange={(e) => setSettings({ ...settings, is_active: e.target.checked })}
            className="h-5 w-5 accent-red-600"
          />
        </label>

        <div>
          <label className="mb-2 block text-sm font-semibold text-zinc-100">Tên Wi-Fi</label>
          <input
            type="text"
            value={settings.ssid}
            onChange={(e) => setSettings({ ...settings, ssid: e.target.value })}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 font-medium text-zinc-100 placeholder-zinc-600 focus:border-red-500/40 focus:outline-none focus:ring-2 focus:ring-red-500/40"
            placeholder="VD: YAGAMI WIFI"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-zinc-100">Password</label>
          <input
            type="text"
            value={settings.password}
            onChange={(e) => setSettings({ ...settings, password: e.target.value })}
            className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 font-mono font-medium text-zinc-100 placeholder-zinc-600 focus:border-red-500/40 focus:outline-none focus:ring-2 focus:ring-red-500/40"
            placeholder="Nhập đúng password Wi-Fi"
          />
        </div>

        <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
          <p className="mb-2 text-sm font-semibold text-zinc-100">Preview QR payload</p>
          <p className="break-all font-mono text-xs text-zinc-400">{buildWifiPayload(settings)}</p>
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? 'Đang lưu...' : 'Lưu Wi-Fi'}
          </button>
        </div>
      </div>
    </div>
  );
}
