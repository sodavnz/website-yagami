import { useMemo, useState } from 'react';
import { buildWifiPayload, WifiSettings } from '@/lib/wifi';

interface WifiModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: WifiSettings;
}

export default function WifiModal({ isOpen, onClose, settings }: WifiModalProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState('');

  const payload = useMemo(() => buildWifiPayload(settings), [settings]);
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=${encodeURIComponent(payload)}`;

  const copyText = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      window.setTimeout(() => setCopied(''), 1600);
    } catch {
      setCopied('Không copy được');
      window.setTimeout(() => setCopied(''), 1600);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <button
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Đóng Wi-Fi"
      />

      <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="bg-gradient-to-r from-[#E84118] to-[#FF6B35] px-5 py-4 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20">
                <i className="ri-wifi-line text-2xl"></i>
              </span>
              <div>
                <h2 className="text-lg font-bold">Kết nối Wi-Fi</h2>
                <p className="text-sm text-white/80">Copy mật khẩu hoặc quét QR</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 transition hover:bg-white/25"
              aria-label="Đóng"
            >
              <i className="ri-close-line text-2xl"></i>
            </button>
          </div>
        </div>

        <div className="space-y-4 p-5">
          <div className="rounded-xl border border-orange-100 bg-orange-50 p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-orange-700">Tên Wi-Fi</p>
            <div className="flex items-center gap-2">
              <p className="min-w-0 flex-1 break-words text-lg font-bold text-[#1A1A1A]">{settings.ssid}</p>
              <button
                onClick={() => copyText('Tên Wi-Fi', settings.ssid)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#E84118] shadow-sm transition hover:bg-orange-100"
                aria-label="Copy tên Wi-Fi"
              >
                <i className="ri-file-copy-line text-xl"></i>
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">Password</p>
            <div className="flex items-center gap-2">
              <p className="min-w-0 flex-1 break-words font-mono text-lg font-bold text-zinc-900">
                {showPassword ? settings.password : '•'.repeat(Math.max(settings.password.length, 8))}
              </p>
              <button
                onClick={() => setShowPassword((value) => !value)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-zinc-700 shadow-sm transition hover:bg-zinc-100"
                aria-label={showPassword ? 'Ẩn password' : 'Hiện password'}
              >
                <i className={showPassword ? 'ri-eye-off-line text-xl' : 'ri-eye-line text-xl'}></i>
              </button>
              <button
                onClick={() => copyText('Password', settings.password)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E84118] text-white shadow-sm transition hover:bg-[#d63910]"
                aria-label="Copy password"
              >
                <i className="ri-file-copy-line text-xl"></i>
              </button>
            </div>
          </div>

          <div className="flex justify-center rounded-xl border border-zinc-200 bg-white p-4">
            <img src={qrUrl} alt="QR kết nối Wi-Fi" className="h-52 w-52" />
          </div>

          <p className="text-center text-sm leading-relaxed text-zinc-500">
            Website không thể tự kết nối Wi-Fi trên điện thoại. Hãy copy password hoặc quét QR để kết nối nhanh.
          </p>

          {copied && (
            <div className="rounded-lg bg-emerald-50 px-4 py-3 text-center text-sm font-semibold text-emerald-700">
              Đã copy: {copied}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

