import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MenuModal from '../home/components/MenuModal';
import SpaceModal from '../home/components/SpaceModal';
import ContactModal from '../home/components/ContactModal';
import WifiModal from '../home/components/WifiModal';
import VisitorCounter from '../../components/feature/VisitorCounter';
import { supabase } from '../../lib/supabase';
import { useBranch } from '../../contexts/BranchContext';
import { defaultWifiSettings, loadLocalWifiSettings, WifiSettings } from '../../lib/wifi';
import yamiMascot from '../../assets/yami-football-mascot.png';

interface NavLink {
  id: string;
  title: string;
  url: string | null;
  link_type: 'external' | 'internal' | 'modal';
  internal_route: string | null;
  modal_type: string | null;
  button_style: string;
  display_order: number;
  is_active: boolean;
}

interface SocialLink {
  id: string;
  platform: string;
  url: string;
  icon_class: string;
  gradient_colors: string;
  display_order: number;
  is_active: boolean;
}

interface SiteSettings {
  profile_image: string;
  title: string;
  subtitle: string;
}

interface SpaceImage {
  id: number;
  image_url: string;
  title: string;
  description: string;
}

export default function BranchPage() {
  const { branchSlug } = useParams<{ branchSlug: string }>();
  const navigate = useNavigate();
  const { currentBranch, loading: contextLoading, error: contextError } = useBranch();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSpaceOpen, setIsSpaceOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isWifiOpen, setIsWifiOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [loading, setLoading] = useState(true);
  const [contactButtonText, setContactButtonText] = useState('LIÊN HỆ');
  const [visualTheme, setVisualTheme] = useState<string>('default');
  const [settings, setSettings] = useState<SiteSettings>({
    profile_image: '',
    title: 'YAGAMI',
    subtitle: 'Verified',
  });
  const [navLinks, setNavLinks] = useState<NavLink[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [spaceImages, setSpaceImages] = useState<SpaceImage[]>([]);
  const [wifiSettings, setWifiSettings] = useState<WifiSettings>(defaultWifiSettings);

  useEffect(() => {
    if (contextLoading) return;

    // Chỉ navigate về / khi có lỗi thực sự từ server
    // Không navigate khi currentBranch = null tạm thời (context chưa kịp fetch)
    if (contextError) {
      navigate('/');
      return;
    }

    if (!currentBranch) return;

    const theme = currentBranch.visual_theme || 'default';
    setVisualTheme(theme);
    // Liberation theme luôn dark mode (nền đỏ đậm)
    if (theme === 'liberation' || theme === 'worldcup') {
      setIsDarkMode(true);
    }
    loadAdditionalData(currentBranch.id);
  }, [currentBranch, contextLoading, contextError]);

  useEffect(() => {
    if (currentBranch) {
      document.title = `${currentBranch.name} - Mì Cay Yagami`;
    }
  }, [currentBranch]);

  useEffect(() => {
    if (currentBranch) {
      // Update document title
      document.title = `${currentBranch.name} - Mì Cay Yagami`;
      
      // Update meta description
      const metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription) {
        metaDescription.setAttribute('content', `${currentBranch.name} - Mì Cay Yagami tại ${currentBranch.address}`);
      }
      
      // Update meta keywords
      const metaKeywords = document.querySelector('meta[name="keywords"]');
      if (metaKeywords) {
        metaKeywords.setAttribute('content', `${currentBranch.name}, Mì Cay Yagami, ${currentBranch.address}`);
      }
      
      // Update Open Graph title
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) {
        ogTitle.setAttribute('content', `${currentBranch.name} - Mì Cay Yagami`);
      }
      
      // Update Open Graph description
      const ogDescription = document.querySelector('meta[property="og:description"]');
      if (ogDescription) {
        ogDescription.setAttribute('content', `${currentBranch.name} - Mì Cay Yagami tại ${currentBranch.address}`);
      }
      
      // Update Twitter title
      const twitterTitle = document.querySelector('meta[property="twitter:title"]');
      if (twitterTitle) {
        twitterTitle.setAttribute('content', `${currentBranch.name} - Mì Cay Yagami`);
      }
      
      // Update Twitter description
      const twitterDescription = document.querySelector('meta[property="twitter:description"]');
      if (twitterDescription) {
        twitterDescription.setAttribute('content', `${currentBranch.name} - Mì Cay Yagami tại ${currentBranch.address}`);
      }
      
      // Update canonical URL
      const canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) {
        canonical.setAttribute('href', `${window.location.origin}${__BASE_PATH__}/${currentBranch.slug}`);
      }
      
      // Update OG URL
      const ogUrl = document.querySelector('meta[property="og:url"]');
      if (ogUrl) {
        ogUrl.setAttribute('href', `${window.location.origin}${__BASE_PATH__}/${currentBranch.slug}`);
      }
      
      // Update Twitter URL
      const twitterUrl = document.querySelector('meta[property="twitter:url"]');
      if (twitterUrl) {
        twitterUrl.setAttribute('href', `${window.location.origin}${__BASE_PATH__}/${currentBranch.slug}`);
      }
      
      // Update profile image if available
      if (settings.profile_image) {
        const ogImage = document.querySelector('meta[property="og:image"]');
        if (ogImage) {
          ogImage.setAttribute('content', settings.profile_image);
        }
        
        const twitterImage = document.querySelector('meta[property="twitter:image"]');
        if (twitterImage) {
          twitterImage.setAttribute('content', settings.profile_image);
        }
      }
    }
  }, [currentBranch, settings.profile_image]);

  const loadAdditionalData = async (branchId: number) => {
    try {
      // Load site settings for this branch
      const settingsResponse = await supabase
        .from('site_settings')
        .select('*')
        .eq('branch_id', branchId)
        .single();

      if (settingsResponse?.data && !settingsResponse.error) {
        setSettings(settingsResponse.data);
      }

      // Load navigation links for this branch
      const linksResponse = await supabase
        .from('navigation_links')
        .select('*')
        .eq('branch_id', branchId)
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (linksResponse?.data && !linksResponse.error) {
        setNavLinks(linksResponse.data);
      }

      // Load social links for this branch
      const socialResponse = await supabase
        .from('social_links')
        .select('*')
        .eq('branch_id', branchId)
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (socialResponse?.data && !socialResponse.error) {
        setSocialLinks(socialResponse.data);
      }

      // Load contact button text for this branch
      const contactResponse = await supabase
        .from('contact_info')
        .select('button_text')
        .eq('branch_id', branchId)
        .single();

      if (contactResponse?.data?.button_text && !contactResponse.error) {
        setContactButtonText(contactResponse.data.button_text);
      }

      // Load space images for this branch
      const spaceResponse = await supabase
        .from('space_images')
        .select('*')
        .eq('branch_id', branchId)
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (spaceResponse?.data && !spaceResponse.error) {
        setSpaceImages(spaceResponse.data);
      }

      try {
        const wifiResponse = await supabase
          .from('wifi_settings')
          .select('ssid, password, security_type, is_active')
          .eq('branch_id', branchId)
          .maybeSingle();

        if (wifiResponse?.data && !wifiResponse.error) {
          setWifiSettings({
            ssid: wifiResponse.data.ssid || '',
            password: wifiResponse.data.password || '',
            security_type: wifiResponse.data.security_type || 'WPA',
            is_active: wifiResponse.data.is_active ?? true,
          });
        } else {
          setWifiSettings(loadLocalWifiSettings(branchId));
        }
      } catch {
        setWifiSettings(loadLocalWifiSettings(branchId));
      }
    } catch (error) {
      console.error('Error loading branch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLinkClick = (link: NavLink) => {
    if (link.link_type === 'modal') {
      if (link.modal_type === 'menu') {
        setIsMenuOpen(true);
      } else if (link.modal_type === 'space') {
        setIsSpaceOpen(true);
      } else if (link.modal_type === 'contact') {
        setIsContactOpen(true);
      }
    } else if (link.link_type === 'internal' && link.internal_route) {
      navigate(`/${branchSlug}${link.internal_route}`);
    } else if (link.link_type === 'external' && link.url) {
      window.open(link.url, '_blank');
    }
  };

  const handleContactClick = () => {
    navigate(`/${branchSlug}/contact`);
  };

  const renderButton = (link: NavLink) => {
    const baseClasses = "block w-full rounded-2xl p-4 font-semibold text-center hover:scale-105 transition-all duration-300 cursor-pointer shadow-lg whitespace-nowrap";

    // Liberation: button nền đỏ đậm viền vàng, chữ trắng/vàng
    const liberationDefault = "bg-gradient-to-r from-[#6B0000]/80 to-[#9B0000]/80 backdrop-blur-md border border-yellow-500/40 text-white hover:border-yellow-400/70 hover:from-[#8B0000]/90 hover:to-[#B22222]/90";
    const liberationGradient = "bg-gradient-to-r from-[#B8860B] to-[#FFD700] text-[#3D0000] font-bold hover:shadow-[0_0_20px_rgba(255,215,0,0.5)]";
    const worldCupDefault = "bg-[#07111F]/78 backdrop-blur-md border border-emerald-300/30 text-white hover:border-[#F7C948]/70 hover:bg-[#0B2D1E]/86";
    const worldCupGradient = "bg-gradient-to-r from-[#1FAA59] via-[#F7C948] to-[#E84118] text-[#06140F] font-bold hover:shadow-[0_0_22px_rgba(247,201,72,0.32)]";

    if (link.link_type === 'internal' && link.internal_route === '/contact') {
      return (
        <button
          key={link.id}
          onClick={handleContactClick}
          className={`${baseClasses} backdrop-blur-md border ${
            visualTheme === 'liberation'
              ? liberationDefault
              : visualTheme === 'worldcup'
              ? worldCupDefault
              : isDarkMode
              ? 'bg-white/10 border-white/20 text-white hover:bg-white/20'
              : 'bg-white/80 border-gray-200 text-gray-800 hover:bg-white'
          }`}
        >
          {contactButtonText}
        </button>
      );
    }

    if (link.button_style === 'gradient') {
      return (
        <button
          key={link.id}
          onClick={() => handleLinkClick(link)}
          className={`${baseClasses} ${
            visualTheme === 'liberation'
              ? liberationGradient
              : visualTheme === 'worldcup'
              ? worldCupGradient
              : 'bg-gradient-to-r from-[#EE4D2D] to-[#FF6533] text-white hover:shadow-2xl'
          }`}
        >
          {link.title}
        </button>
      );
    }

    return (
      <button
        key={link.id}
        onClick={() => handleLinkClick(link)}
        className={`${baseClasses} backdrop-blur-md border ${
          visualTheme === 'liberation'
            ? liberationDefault
            : visualTheme === 'worldcup'
            ? worldCupDefault
            : isDarkMode
            ? 'bg-white/10 border-white/20 text-white hover:bg-white/20'
            : 'bg-white/80 border-gray-200 text-gray-800 hover:bg-white'
        }`}
      >
        {link.title}
      </button>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460] flex items-center justify-center">
        <div className="text-white text-xl">Đang tải...</div>
      </div>
    );
  }

  if (!currentBranch) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460] flex items-center justify-center">
        <div className="text-white text-xl">Không tìm thấy chi nhánh</div>
      </div>
    );
  }

  // Determine background gradient based on visual theme
  const getBackgroundGradient = () => {
    if (visualTheme === 'tet') {
      return isDarkMode
        ? 'bg-gradient-to-br from-[#8B0000] via-[#B22222] to-[#DC143C]'
        : 'bg-gradient-to-br from-[#FFD700] via-[#FFA500] to-[#FF6347]';
    }
    if (visualTheme === 'valentine') {
      return isDarkMode
        ? 'bg-gradient-to-br from-[#8B1538] via-[#C41E3A] to-[#E91E63]'
        : 'bg-gradient-to-br from-[#FFE4E1] via-[#FFB6C1] to-[#FFC0CB]';
    }
    if (visualTheme === 'liberation') {
      // Luôn dùng đỏ đậm hào hùng bất kể dark/light mode
      return 'bg-[#3D0000]';
    }
    if (visualTheme === 'worldcup') {
      return 'bg-[#06140F]';
    }
    return isDarkMode
      ? 'bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460]'
      : 'bg-gradient-to-br from-[#f8f9fa] via-[#e9ecef] to-[#dee2e6]';
  };

  // Determine orb colors based on visual theme
  const getOrbColors = () => {
    if (visualTheme === 'red') {
      return []; // Red theme uses its own geometric elements
    }
    if (visualTheme === 'liberation') {
      return []; // Liberation theme uses its own decorative elements
    }
    if (visualTheme === 'worldcup') {
      return []; // World Cup theme uses its own stadium elements
    }
    if (visualTheme === 'tet') {
      return [
        'bg-red-500/30',
        'bg-yellow-500/30',
        'bg-orange-500/30'
      ];
    }
    if (visualTheme === 'valentine') {
      return [
        'bg-pink-500/20',
        'bg-red-500/20',
        'bg-rose-500/20'
      ];
    }
    return [
      'bg-purple-500/20',
      'bg-blue-500/20',
      'bg-teal-500/20'
    ];
  };

  const orbColors = getOrbColors();

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 transition-all duration-500 relative overflow-hidden ${getBackgroundGradient()}`}>
      {/* Decorative Red Theme Geometry */}
      {visualTheme === 'red' && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          {/* Warm radial gradient - vivid reds */}
          {isDarkMode && <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(185, 28, 28, 0.4) 0%, rgba(153, 27, 27, 0.4) 35%, rgba(127, 29, 29, 0.4) 65%, transparent 100%)' }}></div>}
          
          {/* Decorative circles */}
          <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full blur-3xl opacity-60" style={{ background: isDarkMode ? 'rgba(202,138,4,0.15)' : 'rgba(202,138,4,0.3)' }}></div>
          <div className="absolute -bottom-40 -left-20 w-[500px] h-[500px] rounded-full blur-3xl opacity-60" style={{ background: isDarkMode ? 'rgba(248,113,113,0.12)' : 'rgba(248,113,113,0.3)' }}></div>
          <div className="absolute top-1/3 right-1/4 w-[600px] h-[600px] rounded-full blur-3xl opacity-60" style={{ background: isDarkMode ? 'rgba(127,29,29,0.3)' : 'rgba(252,165,165,0.4)' }}></div>

          {/* Geometric block shapes */}
          <div className="absolute top-10 left-[10%] w-20 h-20 border-2 rotate-45 rounded-lg" style={{ borderColor: isDarkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)' }}></div>
          <div className="absolute top-[60%] right-[5%] w-32 h-32 border-2 rotate-12 rounded-lg" style={{ borderColor: isDarkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }}></div>
          <div className="absolute bottom-20 left-[20%] w-16 h-16 border-2 rotate-45 rounded-lg" style={{ borderColor: isDarkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)', background: isDarkMode ? 'rgba(202,138,4,0.08)' : 'rgba(202,138,4,0.15)' }}></div>

          {/* Subtle dot pattern overlay */}
          <div className="absolute inset-0 opacity-[0.04]" style={{
            backgroundImage: `radial-gradient(circle, ${isDarkMode ? 'white' : 'black'} 1px, transparent 1px)`,
            backgroundSize: '32px 32px',
          }}></div>
        </div>
      )}

      {/* Liberation Day 30/4 Decorative Elements */}
      {visualTheme === 'liberation' && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">

          {/* ── Gradient layers ── */}
          <div className="absolute inset-0" style={{ background: 'linear-gradient(160deg, #1a0000 0%, #6B0000 35%, #9B1B1B 65%, #7F0000 100%)' }} />
          {/* Golden crown glow - trung tâm trên */}
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full blur-3xl" style={{ background: 'rgba(255,200,0,0.18)' }} />
          {/* Fire glow - đáy */}
          <div className="absolute -bottom-10 left-0 right-0 h-48 blur-2xl" style={{ background: 'linear-gradient(to top, rgba(255,80,0,0.5), transparent)' }} />
          {/* Side red glow */}
          <div className="absolute top-1/3 -left-20 w-64 h-64 rounded-full blur-3xl" style={{ background: 'rgba(200,20,20,0.3)' }} />
          <div className="absolute top-1/4 -right-20 w-64 h-64 rounded-full blur-3xl" style={{ background: 'rgba(220,38,38,0.25)' }} />

          {/* ── Film strip (góc trên phải) ── */}
          <div className="absolute top-0 right-0 opacity-25" style={{ width: '80px' }}>
            <div style={{ background: '#0a0000', padding: '4px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
              {[...Array(10)].map((_, i) => (
                <div key={i} style={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
                  <div style={{ width: '10px', height: '10px', background: '#1a0000', border: '1px solid #3d0000', borderRadius: '2px', flexShrink: 0 }} />
                  <div style={{ flex: 1, height: '28px', background: i % 3 === 0 ? '#3d0000' : i % 3 === 1 ? '#2d1010' : '#1a0a0a', borderRadius: '2px' }} />
                  <div style={{ width: '10px', height: '10px', background: '#1a0000', border: '1px solid #3d0000', borderRadius: '2px', flexShrink: 0 }} />
                </div>
              ))}
            </div>
          </div>

          {/* ── Cờ Việt Nam (trái) ── */}
          <div className="absolute top-[8%] left-0 liberation-flag-wave" style={{ transformOrigin: 'left center' }}>
            <div className="relative rounded-r-sm" style={{ width: '72px', height: '48px', background: '#DC2626', boxShadow: '0 0 20px rgba(220,38,38,0.6)' }}>
              <svg viewBox="0 0 60 60" className="absolute inset-0 w-full h-full p-1.5">
                <polygon points="30,6 36,22 54,22 40,33 45,50 30,40 15,50 20,33 6,22 24,22" fill="#FFD700"/>
              </svg>
            </div>
            <div style={{ width: '4px', height: '100px', background: 'linear-gradient(to bottom, #92400E, #78350F)', marginTop: '-2px' }} />
          </div>

          {/* ── Cờ Việt Nam (phải) ── */}
          <div className="absolute top-[18%] right-0 liberation-flag-wave" style={{ transformOrigin: 'right center', animationDelay: '0.7s' }}>
            <div className="relative rounded-l-sm" style={{ width: '64px', height: '42px', background: '#B91C1C', boxShadow: '0 0 16px rgba(185,28,28,0.6)' }}>
              <svg viewBox="0 0 60 60" className="absolute inset-0 w-full h-full p-1.5">
                <polygon points="30,6 36,22 54,22 40,33 45,50 30,40 15,50 20,33 6,22 24,22" fill="#FFD700"/>
              </svg>
            </div>
          </div>

          {/* ── Ngôi sao vàng lớn - trung tâm trên ── */}
          <div className="absolute liberation-star-glow" style={{ top: '4%', left: '50%', transform: 'translateX(-50%)' }}>
            <svg viewBox="0 0 100 100" style={{ width: '80px', height: '80px', filter: 'drop-shadow(0 0 18px rgba(255,215,0,0.95))' }}>
              <polygon points="50,5 61,35 95,35 67,57 77,90 50,68 23,90 33,57 5,35 39,35" fill="#FFD700"/>
            </svg>
          </div>

          {/* ── 6 ngôi sao vàng rải rác ── */}
          {([
            { top: '6%',  left: '10%',  w: 44, delay: '0.4s' },
            { top: '4%',  right: '18%', w: 36, delay: '0.9s' },
            { top: '20%', left: '5%',   w: 30, delay: '1.4s' },
            { top: '16%', right: '5%',  w: 32, delay: '1.8s' },
            { bottom: '22%', left: '6%',  w: 24, delay: '0.2s' },
            { bottom: '28%', right: '8%', w: 20, delay: '1.1s' },
          ] as Array<{ top?: string; bottom?: string; left?: string; right?: string; w: number; delay: string }>).map((s, i) => (
            <div key={`s${i}`} className="absolute liberation-star-glow" style={{ top: s.top, bottom: s.bottom, left: s.left, right: s.right, animationDelay: s.delay }}>
              <svg viewBox="0 0 100 100" style={{ width: s.w, height: s.w, filter: 'drop-shadow(0 0 10px rgba(255,215,0,0.85))' }}>
                <polygon points="50,5 61,35 95,35 67,57 77,90 50,68 23,90 33,57 5,35 39,35" fill="#FFD700"/>
              </svg>
            </div>
          ))}

          {/* ── Xe tăng (trái & phải, silhouette vàng) ── */}
          <div className="absolute bottom-3 left-0" style={{ opacity: 0.28 }}>
            <svg viewBox="0 0 220 90" style={{ width: '140px', height: 'auto', fill: '#FFD700' }}>
              {/* thân xe */}
              <rect x="15" y="52" width="175" height="24" rx="5"/>
              {/* tháp pháo */}
              <rect x="50" y="36" width="100" height="22" rx="4"/>
              <rect x="85" y="24" width="80" height="16" rx="3"/>
              {/* nòng pháo */}
              <rect x="145" y="28" width="65" height="6" rx="3"/>
              {/* bánh xe */}
              <circle cx="38"  cy="76" r="11"/><circle cx="78"  cy="76" r="11"/>
              <circle cx="118" cy="76" r="11"/><circle cx="158" cy="76" r="11"/>
              {/* số 843 */}
              <text x="60" y="70" fontSize="10" fill="#7F0000" fontWeight="bold">843</text>
            </svg>
          </div>
          <div className="absolute bottom-3 right-0" style={{ opacity: 0.22, transform: 'scaleX(-1)' }}>
            <svg viewBox="0 0 220 90" style={{ width: '110px', height: 'auto', fill: '#FFD700' }}>
              <rect x="15" y="52" width="175" height="24" rx="5"/>
              <rect x="50" y="36" width="100" height="22" rx="4"/>
              <rect x="85" y="24" width="80" height="16" rx="3"/>
              <rect x="145" y="28" width="65" height="6" rx="3"/>
              <circle cx="38"  cy="76" r="11"/><circle cx="78"  cy="76" r="11"/>
              <circle cx="118" cy="76" r="11"/><circle cx="158" cy="76" r="11"/>
              <text x="60" y="70" fontSize="10" fill="#7F0000" fontWeight="bold">390</text>
            </svg>
          </div>

          {/* ── Lửa / Ngọn lửa đáy trang ── */}
          {[...Array(14)].map((_, i) => (
            <div key={`flame-${i}`} className="absolute liberation-flame" style={{
              left: `${i * 7.2}%`,
              bottom: 0,
              animationDelay: `${(i * 0.18) % 1.8}s`,
              animationDuration: `${1.4 + (i % 4) * 0.3}s`,
            }}>
              <div style={{
                width: i % 3 === 0 ? '18px' : i % 3 === 1 ? '14px' : '10px',
                height: i % 2 === 0 ? '52px' : '38px',
                borderRadius: '50% 50% 20% 20%',
                background: i % 4 === 0
                  ? 'linear-gradient(to top, #FF0000, #FF6600 60%, transparent)'
                  : i % 4 === 1
                  ? 'linear-gradient(to top, #FF4500, #FFD700 60%, transparent)'
                  : i % 4 === 2
                  ? 'linear-gradient(to top, #CC0000, #FF3300 60%, transparent)'
                  : 'linear-gradient(to top, #FF6600, #FFAA00 60%, transparent)',
                filter: 'blur(3px)',
                opacity: 0.75,
              }}/>
            </div>
          ))}

          {/* ── Pháo hoa bùng phát ── */}
          {([
            { cx: '18%', cy: '22%', color: '#FFD700', r: 55, delay: '0s',   spokes: 10 },
            { cx: '80%', cy: '18%', color: '#FF6B6B', r: 45, delay: '1.8s', spokes: 8  },
            { cx: '88%', cy: '42%', color: '#FFD700', r: 38, delay: '3.5s', spokes: 8  },
            { cx: '8%',  cy: '38%', color: '#FFA500', r: 42, delay: '2.5s', spokes: 9  },
          ] as Array<{ cx: string; cy: string; color: string; r: number; delay: string; spokes: number }>).map((fw, fi) => (
            <div key={`fw-${fi}`} className="absolute liberation-burst" style={{ left: fw.cx, top: fw.cy, animationDelay: fw.delay }}>
              <svg viewBox="-80 -80 160 160" style={{ width: `${fw.r * 2}px`, height: `${fw.r * 2}px`, marginLeft: `-${fw.r}px`, marginTop: `-${fw.r}px`, filter: `drop-shadow(0 0 8px ${fw.color})` }}>
                {[...Array(fw.spokes)].map((_, j) => {
                  const angle = (j * 360) / fw.spokes;
                  return (
                    <g key={j} transform={`rotate(${angle})`}>
                      <line x1="0" y1="0" x2="0" y2="-65" stroke={fw.color} strokeWidth="2.5" strokeLinecap="round" opacity="0.9"/>
                      <circle cx="0" cy="-68" r="3" fill={fw.color}/>
                    </g>
                  );
                })}
                <circle cx="0" cy="0" r="5" fill={fw.color}/>
              </svg>
            </div>
          ))}

          {/* ── Sparkle particles bay lên ── */}
          {[...Array(8)].map((_, i) => (
            <div key={`sp-${i}`} className="absolute liberation-sparkle" style={{
              left: `${8 + i * 12}%`,
              bottom: '8%',
              animationDuration: `${5 + i * 1.5}s`,
              animationDelay: `${i * 0.8}s`,
            }}>
              <svg viewBox="0 0 20 20" style={{ width: '12px', height: '12px', filter: 'drop-shadow(0 0 4px rgba(255,215,0,0.9))' }}>
                <polygon points="10,0 12,7 20,7 14,12 16,20 10,15 4,20 6,12 0,7 8,7" fill="#FFD700" opacity="0.85"/>
              </svg>
            </div>
          ))}

          {/* ── Gold dot pattern ── */}
          <div className="absolute inset-0 opacity-[0.04]" style={{
            backgroundImage: 'radial-gradient(circle, #FFD700 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}/>
        </div>
      )}

      {/* World Cup Cheer Decorative Elements */}
      {visualTheme === 'worldcup' && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute inset-0" style={{ background: 'linear-gradient(160deg, #03110B 0%, #08351F 42%, #0A1F2E 72%, #07111F 100%)' }} />
          <div className="absolute inset-0 opacity-[0.16]" style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.12) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }} />
          {/* Football pitch markings - outer oval */}
          <div
            className="absolute left-1/2 top-[18%] -translate-x-1/2 rounded-[50%]"
            style={{
              height: '560px',
              width: 'min(920px, 140vw)',
              border: '1.5px solid rgba(31,170,89,0.42)',
              boxShadow: '0 0 40px rgba(31,170,89,0.18), inset 0 0 80px rgba(31,170,89,0.07)',
            }}
          />
          {/* Center circle */}
          <div
            className="absolute left-1/2 top-[38%] -translate-x-1/2 rounded-full"
            style={{
              height: '240px',
              width: '240px',
              border: '1.5px solid rgba(31,170,89,0.36)',
              boxShadow: '0 0 24px rgba(31,170,89,0.14), inset 0 0 40px rgba(31,170,89,0.05)',
            }}
          />
          {/* Center spot */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full"
            style={{ background: 'rgba(31,170,89,0.55)', boxShadow: '0 0 10px rgba(31,170,89,0.7)' }}
          />
          {/* Center line */}
          <div className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-white/10 to-transparent" />

          <div className="absolute -top-20 left-1/2 h-56 w-[760px] -translate-x-1/2 rounded-full blur-3xl" style={{ background: 'rgba(247,201,72,0.18)' }} />
          <div className="absolute -bottom-20 left-0 right-0 h-56 blur-3xl" style={{ background: 'linear-gradient(to top, rgba(31,170,89,0.62), transparent)' }} />
          <div className="absolute left-0 top-0 h-72 w-52 -skew-x-12 bg-gradient-to-br from-[#E84118]/30 to-transparent blur-2xl" />
          <div className="absolute right-0 top-0 h-72 w-52 skew-x-12 bg-gradient-to-bl from-[#F7C948]/24 to-transparent blur-2xl" />

          {[
            { left: '6%', top: '5%', rotate: '18deg' },
            { right: '6%', top: '5%', rotate: '-18deg' },
            { left: '18%', top: '0%', rotate: '10deg' },
            { right: '18%', top: '0%', rotate: '-10deg' },
          ].map((light, index) => (
            <div key={`wc-light-${index}`} className="absolute worldcup-spotlight" style={{ ...light, animationDelay: `${index * 0.35}s` }}>
              <div className="grid grid-cols-3 gap-1 rounded bg-slate-950/70 p-2 shadow-[0_0_24px_rgba(255,255,255,0.28)]">
                {[...Array(6)].map((_, bulb) => (
                  <span key={bulb} className="h-3 w-3 rounded-full bg-white shadow-[0_0_16px_rgba(255,255,255,0.95)]" />
                ))}
              </div>
              <div className="mx-auto h-52 w-28 origin-top opacity-40 blur-md" style={{ background: 'linear-gradient(to bottom, rgba(255,255,255,0.36), transparent)' }} />
            </div>
          ))}

          {/* Sweeping light beam */}
          <div className="absolute left-1/2 top-0 h-[120%] w-40 -translate-x-1/2 worldcup-sweep" style={{ background: 'linear-gradient(to bottom, rgba(247,201,72,0.12), transparent)', filter: 'blur(28px)' }} />

          {/* Bunting flags (rope across top) */}
          <div className="absolute left-0 right-0 top-0 flex justify-center gap-2 px-4 pt-2">
            {['#E84118', '#F7C948', '#1FAA59', '#FFFFFF', '#FF6B35', '#0EA5E9', '#F7C948', '#1FAA59'].map((color, index) => (
              <div key={`wc-flag-${index}`} className="worldcup-flag-wave" style={{ animationDelay: `${index * 0.12}s` }}>
                <div className="h-9 w-7 rounded-b-sm shadow-lg" style={{ background: color, clipPath: 'polygon(0 0, 100% 0, 100% 78%, 50% 100%, 0 78%)' }} />
              </div>
            ))}
          </div>

          {/* Floating soccer balls — sát mép trái/phải, nửa dưới trang */}
          {[
            { left: '1%',  top: '58%',    size: 34, delay: '0s' },
            { right: '1%', top: '65%',    size: 28, delay: '0.8s' },
            { left: '2%',  bottom: '22%', size: 24, delay: '1.6s' },
            { right: '2%', bottom: '28%', size: 20, delay: '2.2s' },
          ].map((ball, index) => (
            <div key={`wc-ball-${index}`} className="absolute worldcup-ball-float" style={{ ...ball, animationDelay: ball.delay }}>
              <svg viewBox="0 0 100 100" style={{ width: ball.size, height: ball.size, filter: 'drop-shadow(0 0 12px rgba(255,255,255,0.35))' }}>
                <circle cx="50" cy="50" r="46" fill="#F8FAFC" />
                <polygon points="50,26 66,38 60,58 40,58 34,38" fill="#0F172A" />
                <path d="M34 38 L16 32 M66 38 L84 32 M40 58 L28 78 M60 58 L72 78 M50 26 L50 8" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />
                <circle cx="50" cy="50" r="46" fill="none" stroke="#0F172A" strokeWidth="4" />
              </svg>
            </div>
          ))}

          {/* Twinkling stars */}
          {[
            { left: '15%', top: '12%', size: 14, delay: '0s' },
            { right: '20%', top: '16%', size: 10, delay: '0.6s' },
            { left: '28%', top: '24%', size: 8, delay: '1.2s' },
            { right: '10%', top: '28%', size: 12, delay: '0.3s' },
            { left: '8%', top: '20%', size: 9, delay: '1.8s' },
          ].map((star, index) => (
            <div key={`wc-star-${index}`} className="absolute worldcup-twinkle" style={{ left: star.left, right: star.right, top: star.top, animationDelay: star.delay }}>
              <svg viewBox="0 0 24 24" style={{ width: star.size, height: star.size }}>
                <polygon points="12,2 14,9 21,9 15,14 17,21 12,17 7,21 9,14 3,9 10,9" fill="#F7C948" style={{ filter: 'drop-shadow(0 0 5px rgba(247,201,72,0.9))' }} />
              </svg>
            </div>
          ))}

          {/* Mascot - bottom left */}
          <img
            src={yamiMascot}
            alt=""
            className="absolute bottom-0 left-0 w-24 sm:w-32 worldcup-mascot-left select-none"
            style={{ filter: 'drop-shadow(0 6px 18px rgba(0,0,0,0.55))' }}
          />
          {/* Mascot - bottom right, flipped */}
          <img
            src={yamiMascot}
            alt=""
            className="absolute bottom-0 right-0 w-24 sm:w-32 worldcup-mascot-right select-none"
            style={{ filter: 'drop-shadow(0 6px 18px rgba(0,0,0,0.55))' }}
          />

          {/* Confetti */}
          {[...Array(24)].map((_, index) => (
            <div
              key={`wc-confetti-${index}`}
              className="absolute worldcup-confetti"
              style={{
                left: `${2 + index * 4.1}%`,
                top: '-20px',
                animationDelay: `${(index % 9) * 0.28}s`,
                animationDuration: `${4 + (index % 5) * 0.4}s`,
              }}
            >
              <div
                className="h-3 w-1.5 rounded-sm"
                style={{
                  background: ['#E84118', '#F7C948', '#1FAA59', '#FFFFFF', '#0EA5E9'][index % 5],
                  transform: `rotate(${index * 31}deg)`,
                }}
              />
            </div>
          ))}

          <div className="absolute inset-x-0 bottom-0 h-16 bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.08)_0_2px,transparent_2px_24px)] opacity-50" />
        </div>
      )}

      {/* Love Bubbles - CHỈ HIỂN THỊ KHI visual_theme === 'valentine' */}
      {visualTheme === 'valentine' && (
        <div className="fixed top-0 left-0 right-0 h-24 md:h-32 pointer-events-none z-50">
          {/* Bong bóng 1 */}
          <div 
            className="absolute special-swing"
            style={{
              left: '8%',
              top: '0',
              transformOrigin: 'top center',
              animationDuration: '3s'
            }}
          >
            {/* Dây nối */}
            <div className="w-0.5 h-10 md:h-16 bg-gradient-to-b from-pink-300/40 to-transparent mx-auto"></div>
            {/* Bong bóng trái tim */}
            <div 
              className="w-8 h-8 md:w-10 md:h-10 relative"
              style={{
                filter: 'drop-shadow(0 4px 15px rgba(255, 105, 180, 0.4))',
              }}
            >
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <defs>
                  <linearGradient id="heart-gradient-1" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style={{ stopColor: 'rgba(255, 182, 193, 0.4)', stopOpacity: 1 }} />
                    <stop offset="100%" style={{ stopColor: 'rgba(255, 105, 180, 0.4)', stopOpacity: 1 }} />
                  </linearGradient>
                  <filter id="bubble-glow-1">
                    <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                    <feMerge>
                      <feMergeNode in="coloredBlur"/>
                      <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                  </filter>
                </defs>
                <path 
                  d="M50,85 C50,85 20,60 20,40 C20,25 30,20 40,25 C45,27.5 50,32.5 50,32.5 C50,32.5 55,27.5 60,25 C70,20 80,25 80,40 C80,60 50,85 50,85 Z"
                  fill="url(#heart-gradient-1)"
                  stroke="rgba(255, 255, 255, 0.5)"
                  strokeWidth="2"
                  filter="url(#bubble-glow-1)"
                />
              </svg>
            </div>
          </div>

          {/* Bong bóng 2 */}
          <div 
            className="absolute special-swing"
            style={{
              left: '22%',
              top: '0',
              transformOrigin: 'top center',
              animationDelay: '0.5s',
              animationDuration: '3.5s'
            }}
          >
            <div className="w-0.5 h-12 md:h-20 bg-gradient-to-b from-pink-400/40 to-transparent mx-auto"></div>
            <div 
              className="w-9 h-9 md:w-12 md:h-12 relative"
              style={{
                filter: 'drop-shadow(0 4px 15px rgba(255, 20, 147, 0.4))',
              }}
            >
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <defs>
                  <linearGradient id="heart-gradient-2" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style={{ stopColor: 'rgba(255, 192, 203, 0.4)', stopOpacity: 1 }} />
                    <stop offset="100%" style={{ stopColor: 'rgba(255, 20, 147, 0.4)', stopOpacity: 1 }} />
                  </linearGradient>
                </defs>
                <path 
                  d="M50,85 C50,85 20,60 20,40 C20,25 30,20 40,25 C45,27.5 50,32.5 50,32.5 C50,32.5 55,27.5 60,25 C70,20 80,25 80,40 C80,60 50,85 50,85 Z"
                  fill="url(#heart-gradient-2)"
                  stroke="rgba(255, 255, 255, 0.5)"
                  strokeWidth="2"
                  filter="url(#bubble-glow-1)"
                />
              </svg>
            </div>
          </div>

          {/* Bong bóng 3 */}
          <div 
            className="absolute special-swing"
            style={{
              left: '38%',
              top: '0',
              transformOrigin: 'top center',
              animationDelay: '1s',
              animationDuration: '3s'
            }}
          >
            <div className="w-0.5 h-8 md:h-12 bg-gradient-to-b from-pink-300/40 to-transparent mx-auto"></div>
            <div 
              className="w-10 h-10 md:w-13 md:h-13 relative"
              style={{
                filter: 'drop-shadow(0 4px 15px rgba(255, 182, 193, 0.4))',
              }}
            >
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <defs>
                  <linearGradient id="heart-gradient-3" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style={{ stopColor: 'rgba(255, 182, 193, 0.4)', stopOpacity: 1 }} />
                    <stop offset="100%" style={{ stopColor: 'rgba(255, 105, 180, 0.4)', stopOpacity: 1 }} />
                  </linearGradient>
                </defs>
                <path 
                  d="M50,85 C50,85 20,60 20,40 C20,25 30,20 40,25 C45,27.5 50,32.5 50,32.5 C50,32.5 55,27.5 60,25 C70,20 80,25 80,40 C80,60 50,85 50,85 Z"
                  fill="url(#heart-gradient-3)"
                  stroke="rgba(255, 255, 255, 0.5)"
                  strokeWidth="2"
                  filter="url(#bubble-glow-1)"
                />
              </svg>
            </div>
          </div>

          {/* Bong bóng 4 */}
          <div 
            className="absolute special-swing"
            style={{
              left: '52%',
              top: '0',
              transformOrigin: 'top center',
              animationDelay: '1.5s',
              animationDuration: '3.5s'
            }}
          >
            <div className="w-0.5 h-14 md:h-18 bg-gradient-to-b from-red-300/40 to-transparent mx-auto"></div>
            <div 
              className="w-9 h-9 md:w-12 md:h-12 relative"
              style={{
                filter: 'drop-shadow(0 4px 15px rgba(255, 99, 71, 0.4))',
              }}
            >
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <defs>
                  <linearGradient id="heart-gradient-4" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style={{ stopColor: 'rgba(255, 160, 122, 0.4)', stopOpacity: 1 }} />
                    <stop offset="100%" style={{ stopColor: 'rgba(255, 99, 71, 0.4)', stopOpacity: 1 }} />
                  </linearGradient>
                </defs>
                <path 
                  d="M50,85 C50,85 20,60 20,40 C20,25 30,20 40,25 C45,27.5 50,32.5 50,32.5 C50,32.5 55,27.5 60,25 C70,20 80,25 80,40 C80,60 50,85 50,85 Z"
                  fill="url(#heart-gradient-4)"
                  stroke="rgba(255, 255, 255, 0.5)"
                  strokeWidth="2"
                  filter="url(#bubble-glow-1)"
                />
              </svg>
            </div>
          </div>

          {/* Bong bóng 5 */}
          <div 
            className="absolute special-swing"
            style={{
              left: '66%',
              top: '0',
              transformOrigin: 'top center',
              animationDelay: '2s',
              animationDuration: '3s'
            }}
          >
            <div className="w-0.5 h-10 md:h-16 bg-gradient-to-b from-purple-300/40 to-transparent mx-auto"></div>
            <div 
              className="w-8 h-8 md:w-10 md:h-10 relative"
              style={{
                filter: 'drop-shadow(0 4px 15px rgba(218, 112, 214, 0.4))',
              }}
            >
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <defs>
                  <linearGradient id="heart-gradient-5" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style={{ stopColor: 'rgba(221, 160, 221, 0.4)', stopOpacity: 1 }} />
                    <stop offset="100%" style={{ stopColor: 'rgba(218, 112, 214, 0.4)', stopOpacity: 1 }} />
                  </linearGradient>
                </defs>
                <path 
                  d="M50,85 C50,85 20,60 20,40 C20,25 30,20 40,25 C45,27.5 50,32.5 50,32.5 C50,32.5 55,27.5 60,25 C70,20 80,25 80,40 C80,60 50,85 50,85 Z"
                  fill="url(#heart-gradient-5)"
                  stroke="rgba(255, 255, 255, 0.5)"
                  strokeWidth="2"
                  filter="url(#bubble-glow-1)"
                />
              </svg>
            </div>
          </div>

          {/* Bong bóng 6 */}
          <div 
            className="absolute special-swing"
            style={{
              left: '80%',
              top: '0',
              transformOrigin: 'top center',
              animationDelay: '2.5s',
              animationDuration: '3.5s'
            }}
          >
            <div className="w-0.5 h-12 md:h-20 bg-gradient-to-b from-pink-400/40 to-transparent mx-auto"></div>
            <div 
              className="w-9 h-9 md:w-12 md:h-12 relative"
              style={{
                filter: 'drop-shadow(0 4px 15px rgba(255, 105, 180, 0.4))',
              }}
            >
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <defs>
                  <linearGradient id="heart-gradient-6" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style={{ stopColor: 'rgba(255, 182, 193, 0.4)', stopOpacity: 1 }} />
                    <stop offset="100%" style={{ stopColor: 'rgba(255, 105, 180, 0.4)', stopOpacity: 1 }} />
                  </linearGradient>
                </defs>
                <path 
                  d="M50,85 C50,85 20,60 20,40 C20,25 30,20 40,25 C45,27.5 50,32.5 50,32.5 C50,32.5 55,27.5 60,25 C70,20 80,25 80,40 C80,60 50,85 50,85 Z"
                  fill="url(#heart-gradient-6)"
                  stroke="rgba(255, 255, 255, 0.5)"
                  strokeWidth="2"
                  filter="url(#bubble-glow-1)"
                />
              </svg>
            </div>
          </div>

          {/* Bong bóng 7 - Ẩn trên mobile */}
          <div 
            className="absolute special-swing hidden md:block"
            style={{
              left: '15%',
              top: '0',
              transformOrigin: 'top center',
              animationDelay: '3s',
              animationDuration: '3s'
            }}
          >
            <div className="w-0.5 h-24 bg-gradient-to-b from-pink-300/40 to-transparent mx-auto"></div>
            <div 
              className="w-14 h-14 relative"
              style={{
                filter: 'drop-shadow(0 4px 15px rgba(255, 20, 147, 0.4))',
              }}
            >
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <path 
                  d="M50,85 C50,85 20,60 20,40 C20,25 30,20 40,25 C45,27.5 50,32.5 50,32.5 C50,32.5 55,27.5 60,25 C70,20 80,25 80,40 C80,60 50,85 50,85 Z"
                  fill="url(#heart-gradient-2)"
                  stroke="rgba(255, 255, 255, 0.5)"
                  strokeWidth="2"
                  filter="url(#bubble-glow-1)"
                />
              </svg>
            </div>
          </div>

          {/* Bong bóng 8 - Ẩn trên mobile */}
          <div 
            className="absolute special-swing hidden md:block"
            style={{
              left: '60%',
              top: '0',
              transformOrigin: 'top center',
              animationDelay: '3.5s',
              animationDuration: '3.5s'
            }}
          >
            <div className="w-0.5 h-14 bg-gradient-to-b from-red-400/40 to-transparent mx-auto"></div>
            <div 
              className="w-12 h-12 relative"
              style={{
                filter: 'drop-shadow(0 4px 15px rgba(220, 20, 60, 0.4))',
              }}
            >
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <defs>
                  <linearGradient id="heart-gradient-8" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style={{ stopColor: 'rgba(255, 99, 71, 0.4)', stopOpacity: 1 }} />
                    <stop offset="100%" style={{ stopColor: 'rgba(220, 20, 60, 0.4)', stopOpacity: 1 }} />
                  </linearGradient>
                </defs>
                <path 
                  d="M50,85 C50,85 20,60 20,40 C20,25 30,20 40,25 C45,27.5 50,32.5 50,32.5 C50,32.5 55,27.5 60,25 C70,20 80,25 80,40 C80,60 50,85 50,85 Z"
                  fill="url(#heart-gradient-8)"
                  stroke="rgba(255, 255, 255, 0.5)"
                  strokeWidth="2"
                  filter="url(#bubble-glow-1)"
                />
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* Animated Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Gradient Orbs */}
        {orbColors.length >= 3 && (
          <>
            <div className={`absolute top-1/4 left-1/4 w-96 h-96 ${orbColors[0]} rounded-full blur-3xl animate-pulse`}></div>
            <div className={`absolute bottom-1/4 right-1/4 w-96 h-96 ${orbColors[1]} rounded-full blur-3xl animate-pulse`} style={{ animationDelay: '1s' }}></div>
            <div className={`absolute top-1/2 left-1/2 w-96 h-96 ${orbColors[2]} rounded-full blur-3xl animate-pulse`} style={{ animationDelay: '2s' }}></div>
          </>
        )}
        
        {/* Tet decorations - Phướn bay - CHỈ HIỂN THỊ KHI visual_theme === 'tet' */}
        {visualTheme === 'tet' && (
          <>
            {/* Đèn lồng + Phướn trái */}
            <div className="absolute top-0 left-10 flex flex-col items-center">
              {/* Đèn lồng */}
              <div className="w-20 h-24 mb-2 special-swing" style={{ animationDuration: '3s', transformOrigin: 'top center' }}>
                <div className="relative w-full h-full">
                  {/* Dây treo */}
                  <div className="absolute top-0 left-1/2 w-0.5 h-4 bg-yellow-600 -translate-x-1/2"></div>
                  
                  {/* Thân đèn */}
                  <div className="absolute top-4 left-0 right-0 h-16 bg-gradient-to-b from-red-600 via-red-500 to-red-600 rounded-lg shadow-2xl">
                    {/* Viền vàng trên */}
                    <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-yellow-500 via-yellow-400 to-yellow-500 rounded-t-lg"></div>
                    {/* Viền vàng dưới */}
                    <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-yellow-500 via-yellow-400 to-yellow-500 rounded-b-lg"></div>
                    
                    {/* Ánh sáng phát ra */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-300/40 to-transparent animate-pulse"></div>
                    
                    {/* Chữ Phúc */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-2xl font-bold text-yellow-300" style={{ textShadow: '0 0 10px rgba(255,215,0,0.8)' }}>福</span>
                    </div>
                  </div>
                  
                  {/* Tua rua đèn */}
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 flex gap-1">
                    <div className="w-1 h-6 bg-gradient-to-b from-yellow-500 to-red-600 special-wave" style={{ animationDelay: '0s', animationDuration: '2s' }}></div>
                    <div className="w-1 h-8 bg-gradient-to-b from-yellow-500 to-red-600 special-wave" style={{ animationDelay: '0.2s', animationDuration: '2.2s' }}></div>
                    <div className="w-1 h-6 bg-gradient-to-b from-yellow-500 to-red-600 special-wave" style={{ animationDelay: '0.4s', animationDuration: '2s' }}></div>
                  </div>
                  
                  {/* Hào quang */}
                  <div className="absolute top-4 left-1/2 -translate-x-1/2 w-32 h-32 bg-yellow-500/20 rounded-full blur-2xl animate-pulse"></div>
                </div>
              </div>
              
              {/* Phướn dài */}
              <div className="w-16 h-64 special-wave" style={{ animationDelay: '0s', animationDuration: '3s' }}>
                <div className="w-full h-full bg-gradient-to-b from-red-600 via-red-500 to-red-600 rounded-b-lg shadow-2xl relative">
                  {/* Viền vàng */}
                  <div className="absolute inset-0 border-2 border-yellow-500/50 rounded-b-lg"></div>
                  {/* Ánh sáng lấp lánh */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-300/30 to-transparent"></div>
                  {/* Tua rua phướn */}
                  <div className="absolute bottom-0 left-0 right-0 h-8 flex justify-around">
                    <div className="w-1 h-full bg-yellow-600"></div>
                    <div className="w-1 h-full bg-yellow-600"></div>
                    <div className="w-1 h-full bg-yellow-600"></div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Đèn lồng + Phướn phải */}
            <div className="absolute top-0 right-10 flex flex-col items-center">
              {/* Đèn lồng */}
              <div className="w-20 h-24 mb-2 special-swing" style={{ animationDuration: '3.5s', animationDelay: '1s', transformOrigin: 'top center' }}>
                <div className="relative w-full h-full">
                  {/* Dây treo */}
                  <div className="absolute top-0 left-1/2 w-0.5 h-4 bg-yellow-600 -translate-x-1/2"></div>
                  
                  {/* Thân đèn */}
                  <div className="absolute top-4 left-0 right-0 h-16 bg-gradient-to-b from-red-600 via-red-500 to-red-600 rounded-lg shadow-2xl">
                    {/* Viền vàng trên */}
                    <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-yellow-500 via-yellow-400 to-yellow-500 rounded-t-lg"></div>
                    {/* Viền vàng dưới */}
                    <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-yellow-500 via-yellow-400 to-yellow-500 rounded-b-lg"></div>
                    
                    {/* Ánh sáng phát ra */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-300/40 to-transparent animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                    
                    {/* Chữ Lộc */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-2xl font-bold text-yellow-300" style={{ textShadow: '0 0 10px rgba(255,215,0,0.8)' }}>祿</span>
                    </div>
                  </div>
                  
                  {/* Tua rua đèn */}
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 flex gap-1">
                    <div className="w-1 h-6 bg-gradient-to-b from-yellow-500 to-red-600 special-wave" style={{ animationDelay: '0.1s', animationDuration: '2.1s' }}></div>
                    <div className="w-1 h-8 bg-gradient-to-b from-yellow-500 to-red-600 special-wave" style={{ animationDelay: '0.3s', animationDuration: '2.3s' }}></div>
                    <div className="w-1 h-6 bg-gradient-to-b from-yellow-500 to-red-600 special-wave" style={{ animationDelay: '0.5s', animationDuration: '2.1s' }}></div>
                  </div>
                  
                  {/* Hào quang */}
                  <div className="absolute top-4 left-1/2 -translate-x-1/2 w-32 h-32 bg-yellow-500/20 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                </div>
              </div>
              
              {/* Phướn dài */}
              <div className="w-16 h-64 special-wave" style={{ animationDelay: '1.5s', animationDuration: '3.5s' }}>
                <div className="w-full h-full bg-gradient-to-b from-red-600 via-red-500 to-red-600 rounded-b-lg shadow-2xl relative">
                  {/* Viền vàng */}
                  <div className="absolute inset-0 border-2 border-yellow-500/50 rounded-b-lg"></div>
                  {/* Ánh sáng lấp lánh */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-300/30 to-transparent"></div>
                  {/* Tua rua phướn */}
                  <div className="absolute bottom-0 left-0 right-0 h-8 flex justify-around">
                    <div className="w-1 h-full bg-yellow-600"></div>
                    <div className="w-1 h-full bg-yellow-600"></div>
                    <div className="w-1 h-full bg-yellow-600"></div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
        
        {/* Floating Particles */}
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-white/30 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${10 + Math.random() * 10}s`
            }}
          ></div>
        ))}
      </div>

      <div className={`w-full max-w-md relative z-10 ${visualTheme === 'worldcup' ? 'pb-28' : ''}`}>
        {/* World Cup 2026 header banner (in-flow, không đè logo) */}
        {visualTheme === 'worldcup' && (
          <div className="mb-4 flex justify-center animate-slide-up">
            <div className="worldcup-pulse relative overflow-hidden rounded-xl border border-[#F7C948]/45 bg-[#07111F]/75 px-6 py-2.5 text-center shadow-[0_0_28px_rgba(247,201,72,0.22)] backdrop-blur">
              <span className="pointer-events-none absolute inset-0 worldcup-shine" />
              <p className="relative text-sm font-black tracking-[0.34em] text-[#F7C948]">WORLD CUP 2026</p>
              <p className="relative mt-0.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white/80">Fan Zone · Yagami</p>
            </div>
          </div>
        )}

        {/* Back Button */}
        <button
          onClick={() => navigate('/')}
          className={`mb-4 flex items-center gap-2 transition-all duration-300 hover:gap-3 cursor-pointer ${
            visualTheme === 'liberation'
              ? 'text-yellow-300/80 hover:text-yellow-200'
              : isDarkMode ? 'text-white/60 hover:text-white' : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          <i className="ri-arrow-left-line"></i>
          <span>Quay lại chọn chi nhánh</span>
        </button>

        {/* Profile Section */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="mb-6">
            <img
              src={settings.profile_image}
              alt={settings.title}
              className="h-24 w-auto mx-auto object-contain flex-shrink-0 rounded-none transition-transform duration-500 hover:scale-110"
              style={{ 
                borderRadius: '0 !important',
                clipPath: 'none'
              }}
            />
            {settings.subtitle && (
              <div className="mt-3 animate-slide-up" style={{ animationDelay: '0.2s' }}>
                <span
                  className="inline-block px-4 py-1 rounded-full text-white text-xs font-semibold shadow-lg"
                  style={visualTheme === 'liberation'
                    ? { background: 'linear-gradient(135deg, #B8860B, #FFD700, #B8860B)', color: '#3D0000', fontWeight: 700 }
                    : visualTheme === 'worldcup'
                    ? { background: 'linear-gradient(135deg, #1FAA59, #F7C948, #E84118)', color: '#06140F', fontWeight: 800 }
                    : { background: 'linear-gradient(to right, #E84118, #FF6533)' }
                  }
                >
                  {settings.subtitle}
                </span>
              </div>
            )}
          </div>
          
          <h1
            className="text-3xl font-bold mb-2 transition-colors duration-500 animate-slide-up"
            style={{
              animationDelay: '0.3s',
              ...(visualTheme === 'liberation'
                ? {
                    background: 'linear-gradient(135deg, #FFD700 0%, #FFF3A0 40%, #FFB800 70%, #FF8C00 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    filter: 'drop-shadow(0 2px 8px rgba(255,200,0,0.5))',
                  }
                : visualTheme === 'worldcup'
                ? {
                    background: 'linear-gradient(135deg, #FFFFFF 0%, #F7C948 45%, #1FAA59 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    filter: 'drop-shadow(0 2px 10px rgba(31,170,89,0.45))',
                  }
                : { color: isDarkMode ? 'white' : '#1f2937' }),
            }}
          >
            {currentBranch.name}
          </h1>

          {/* Theme Toggle — ẩn khi liberation (nền luôn đỏ đậm) */}
          {visualTheme !== 'liberation' && visualTheme !== 'worldcup' && (
            <div className="flex items-center justify-center gap-2 mb-4 animate-slide-up" style={{ animationDelay: '0.4s' }}>
              <i className={`ri-sun-line text-lg w-5 h-5 flex items-center justify-center transition-colors duration-500 ${
                isDarkMode ? 'text-yellow-300/50' : 'text-yellow-500'
              }`}></i>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={isDarkMode}
                  onChange={() => setIsDarkMode(!isDarkMode)}
                />
                <div className={`w-11 h-6 rounded-full peer peer-focus:outline-none peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all transition-colors duration-500 ${
                  isDarkMode ? 'bg-[#E84118]' : 'bg-gray-400'
                }`}></div>
              </label>
              <i className={`ri-moon-line text-lg w-5 h-5 flex items-center justify-center transition-colors duration-500 ${
                isDarkMode ? 'text-blue-300' : 'text-blue-300/50'
              }`}></i>
            </div>
          )}
        </div>

        {/* Links Section */}
        <div className="space-y-4 mb-6">
          {navLinks.map((link, index) => (
            <div 
              key={link.id}
              className="animate-slide-up"
              style={{ animationDelay: `${0.5 + index * 0.1}s` }}
            >
              {renderButton(link)}
            </div>
          ))}
          {wifiSettings.is_active && (
            <div
              className="animate-slide-up"
              style={{ animationDelay: `${0.5 + navLinks.length * 0.1}s` }}
            >
              <button
                onClick={() => setIsWifiOpen(true)}
                className={`block w-full rounded-2xl p-4 font-semibold text-center hover:scale-105 transition-all duration-300 cursor-pointer shadow-lg whitespace-nowrap ${
                  visualTheme === 'liberation'
                    ? 'bg-gradient-to-r from-[#B8860B] to-[#FFD700] text-[#3D0000] font-bold hover:shadow-[0_0_20px_rgba(255,215,0,0.5)]'
                    : visualTheme === 'worldcup'
                    ? 'bg-gradient-to-r from-[#1FAA59] via-[#F7C948] to-[#E84118] text-[#06140F] font-bold hover:shadow-[0_0_22px_rgba(247,201,72,0.32)]'
                    : 'bg-gradient-to-r from-[#2C3E50] to-[#34495E] text-white hover:shadow-2xl'
                }`}
              >
                <i className="ri-wifi-line mr-2"></i>
                Kết nối Wi-Fi
              </button>
            </div>
          )}
        </div>

        {/* Social Media Icons */}
        {socialLinks.length > 0 && (
          <div className="flex items-center justify-center gap-4 mb-8 animate-slide-up" style={{ animationDelay: `${0.5 + navLinks.length * 0.1}s` }}>
            {socialLinks.map((social) => {
              const themeGradientCSS: Record<string, string> = {
                worldcup:   'linear-gradient(135deg,#1FAA59,#F7C948,#E84118)',
                liberation: 'linear-gradient(135deg,#B8860B,#FFD700)',
                tet:        'linear-gradient(135deg,#DC2626,#F59E0B)',
                valentine:  'linear-gradient(135deg,#EC4899,#E11D48)',
                default:    'linear-gradient(135deg,#EE4D2D,#FF6533)',
              };
              const isTheme = social.gradient_colors === 'theme';
              return (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-12 h-12 flex items-center justify-center rounded-full text-white hover:scale-110 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-2xl ${
                    isTheme ? '' : `bg-gradient-to-br ${social.gradient_colors}`
                  }`}
                  style={isTheme ? { background: themeGradientCSS[visualTheme] ?? themeGradientCSS.default } : undefined}
                >
                  <i className={`${social.icon_class} text-xl`}></i>
                </a>
              );
            })}
          </div>
        )}

        {/* Footer */}
        <div className="text-center animate-fade-in" style={{ animationDelay: '1s' }}>
          <p className={`text-sm mb-2 transition-colors duration-500 ${
            visualTheme === 'liberation'
              ? 'text-yellow-300/60'
              : isDarkMode ? 'text-white/60' : 'text-gray-600'
          }`}>
            © 2024 {currentBranch.name}. All rights reserved.
          </p>
        </div>
      </div>

      <MenuModal isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} branchId={String(currentBranch.id)} />
      <SpaceModal 
        isOpen={isSpaceOpen} 
        onClose={() => setIsSpaceOpen(false)} 
        images={spaceImages}
      />
      <ContactModal 
        isOpen={isContactOpen} 
        onClose={() => setIsContactOpen(false)} 
        isDarkMode={isDarkMode}
      />
      <WifiModal
        isOpen={isWifiOpen}
        onClose={() => setIsWifiOpen(false)}
        settings={wifiSettings}
      />
      
      <VisitorCounter />
    </div>
  );
}
