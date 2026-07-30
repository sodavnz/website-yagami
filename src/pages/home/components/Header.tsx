
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useBranch } from '@/contexts/BranchContext';
import WifiModal from './WifiModal';
import { defaultWifiSettings, loadLocalWifiSettings, WifiSettings } from '@/lib/wifi';

export default function Header() {
  const { currentBranch } = useBranch();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [settings, setSettings] = useState<any>(null);
  const [navLinks, setNavLinks] = useState<any[]>([]);
  const [wifiSettings, setWifiSettings] = useState<WifiSettings>(defaultWifiSettings);
  const [isWifiOpen, setIsWifiOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      if (!currentBranch) return;

      // Fetch site settings
      const { data: settingsData } = await supabase
        .from('site_settings')
        .select('*')
        .eq('branch_id', currentBranch.id)
        .single();

      if (settingsData) {
        setSettings(settingsData);
      }

      // Fetch navigation links
      const { data: navData } = await supabase
        .from('navigation_links')
        .select('*')
        .eq('branch_id', currentBranch.id)
        .order('display_order', { ascending: true });

      if (navData) {
        setNavLinks(navData);
      }

      try {
        const { data: wifiData, error: wifiError } = await supabase
          .from('wifi_settings')
          .select('ssid, password, security_type, is_active')
          .eq('branch_id', currentBranch.id)
          .maybeSingle();

        if (wifiError) throw wifiError;

        if (wifiData) {
          setWifiSettings({
            ssid: wifiData.ssid || '',
            password: wifiData.password || '',
            security_type: wifiData.security_type || 'WPA',
            is_active: wifiData.is_active ?? true,
          });
        } else {
          setWifiSettings(loadLocalWifiSettings(currentBranch.id));
        }
      } catch {
        setWifiSettings(loadLocalWifiSettings(currentBranch.id));
      }
    };

    fetchData();
  }, [currentBranch]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-white shadow-md' : 'bg-white/90 backdrop-blur-md'
      }`}
    >
      {/* Bong bóng tình yêu đung đưa */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-[5]">
        {[...Array(8)].map((_, i) => {
          const hearts = ['💕', '💖', '💗', '💓', '💝', '💞', '💘', '❤️'];
          const colors = [
            'rgba(255,182,193,0.8)',
            'rgba(221,160,221,0.8)',
            'rgba(173,216,230,0.8)',
            'rgba(255,255,153,0.8)',
            'rgba(255,218,185,0.8)',
          ];
          const borderColors = [
            'rgba(255,105,180,0.9)',
            'rgba(186,85,211,0.9)',
            'rgba(135,206,250,0.9)',
            'rgba(255,215,0,0.9)',
            'rgba(255,160,122,0.9)',
          ];
          const shadowColors = [
            'rgba(255,182,193,0.8)',
            'rgba(221,160,221,0.8)',
            'rgba(173,216,230,0.8)',
            'rgba(255,255,153,0.8)',
            'rgba(255,218,185,0.8)',
          ];
          
          const colorIndex = i % 5;
          const size = typeof window !== 'undefined' && window.innerWidth < 768 
            ? 40 + Math.random() * 15 
            : 50 + Math.random() * 20;

          return (
            <div
              key={`love-bubble-${i}`}
              className="absolute animate-sway"
              style={{
                left: `${8 + i * 12}%`,
                top: '50%',
                transform: 'translateY(-50%)',
                animationDelay: `${i * 0.6}s`,
                animationDuration: `${3.5 + (i % 3)}s`,
                zIndex: 5,
              }}
            >
              <div
                className="relative rounded-full flex items-center justify-center shadow-2xl"
                style={{
                  width: `${size}px`,
                  height: `${size}px`,
                  background: `radial-gradient(circle at 30% 30%, ${colors[colorIndex]}, rgba(255,255,255,0.3))`,
                  border: `3px solid ${borderColors[colorIndex]}`,
                  boxShadow: `0 0 25px ${shadowColors[colorIndex]}, inset 0 0 15px rgba(255,255,255,0.5)`,
                }}
              >
                <span className="text-xl md:text-2xl" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))' }}>
                  {hearts[i]}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 md:py-4 relative z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-3">
            {settings?.profile_image && (
              <img
                src={settings.profile_image}
                alt={`${settings.title} Logo`}
                className="h-10 md:h-14 w-auto object-contain"
              />
            )}
            <span className="text-lg md:text-2xl font-bold text-[#E84118]">{settings?.title}</span>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="text-[#2C3E50] font-medium text-sm hover:text-[#E84118] transition-colors relative group cursor-pointer whitespace-nowrap"
              >
                {item.name}
                <span className="absolute bottom-0 left-1/2 w-0 h-0.5 bg-[#E84118] transition-all duration-300 group-hover:w-full group-hover:left-0"></span>
              </a>
            ))}
          </nav>

          <button className="hidden md:flex items-center gap-2 bg-gradient-to-r from-[#E84118] to-[#FF6B35] text-white px-6 py-3 rounded-full font-semibold hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer whitespace-nowrap">
            <i className="ri-calendar-line"></i>
            Đặt Bàn Ngay
          </button>

          {wifiSettings.is_active && (
            <button
              onClick={() => setIsWifiOpen(true)}
              className="hidden md:flex items-center gap-2 bg-[#2C3E50] text-white px-5 py-3 rounded-full font-semibold hover:bg-[#1f2c39] hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer whitespace-nowrap"
            >
              <i className="ri-wifi-line"></i>
              Wi-Fi
            </button>
          )}

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden text-2xl text-[#2C3E50] w-10 h-10 flex items-center justify-center cursor-pointer"
          >
            <i className={isMobileMenuOpen ? 'ri-close-line' : 'ri-menu-line'}></i>
          </button>
        </div>

        {isMobileMenuOpen && (
          <nav className="md:hidden mt-4 pb-4 flex flex-col gap-4">
            {navLinks.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="text-[#2C3E50] font-medium hover:text-[#E84118] transition-colors cursor-pointer"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {item.name}
              </a>
            ))}
            <button className="flex items-center justify-center gap-2 bg-gradient-to-r from-[#E84118] to-[#FF6B35] text-white px-6 py-3 rounded-full font-semibold cursor-pointer whitespace-nowrap">
              <i className="ri-calendar-line"></i>
              Đặt Bàn Ngay
            </button>
            {wifiSettings.is_active && (
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsWifiOpen(true);
                }}
                className="flex items-center justify-center gap-2 bg-[#2C3E50] text-white px-6 py-3 rounded-full font-semibold cursor-pointer whitespace-nowrap"
              >
                <i className="ri-wifi-line"></i>
                Kết nối Wi-Fi
              </button>
            )}
          </nav>
        )}
      </div>

      <WifiModal
        isOpen={isWifiOpen}
        onClose={() => setIsWifiOpen(false)}
        settings={wifiSettings}
      />

      <style>{`
        @keyframes sway {
          0%, 100% {
            transform: translateX(0) translateY(-50%) scale(1);
          }
          25% {
            transform: translateX(15px) translateY(-45%) scale(1.08);
          }
          50% {
            transform: translateX(0) translateY(-55%) scale(1.15);
          }
          75% {
            transform: translateX(-15px) translateY(-45%) scale(1.08);
          }
        }

        .animate-sway {
          animation: sway ease-in-out infinite;
        }
      `}</style>
    </header>
  );
}
