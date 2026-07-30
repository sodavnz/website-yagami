import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useBranch } from '../../contexts/BranchContext';

interface ContactData {
  phone: string;
  email: string;
  address: string;
  working_hours: string;
  map_embed_url: string | null;
  additional_info: string;
  button_text: string;
  share_link: string;
}

interface SiteSettings {
  logo_url: string | null;
  site_name: string;
}

interface SocialLink {
  id: string;
  platform: string;
  url: string;
  icon_class: string;
  gradient_colors: string;
  is_active: boolean;
}

export default function Contact() {
  const navigate = useNavigate();
  const { currentBranch } = useBranch();
  const visualTheme = currentBranch?.visual_theme || 'default';
  const isLiberation = visualTheme === 'liberation';
  const [isDarkMode, setIsDarkMode] = useState(true);
  // Liberation luôn dark
  const dark = isLiberation ? true : isDarkMode;
  const [loading, setLoading] = useState(true);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>({
    logo_url: null,
    site_name: 'YAGAMI RẠCH SỎI'
  });
  const [contactData, setContactData] = useState<ContactData>({
    phone: '0123456789',
    email: 'yagami@rachsoi.vn',
    address: 'Rạch Sỏi, Kiên Giang, Việt Nam',
    working_hours: '8:00 - 22:00 (Hàng ngày)',
    map_embed_url: null,
    additional_info: '',
    button_text: 'LIÊN HỆ',
    share_link: ''
  });
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (siteSettings.site_name) {
      document.title = `Liên Hệ - ${siteSettings.site_name}`;
    } else {
      document.title = 'Liên Hệ - Yagami Rạch Sỏi';
    }
  }, [siteSettings.site_name]);

  const loadData = async () => {
    try {
      // Load site settings
      const { data: settingsData } = await supabase
        .from('site_settings')
        .select('*')
        .single();

      if (settingsData) {
        setSiteSettings({
          logo_url: settingsData.logo_url,
          site_name: settingsData.site_name || 'YAGAMI RẠCH SỎI'
        });
      }

      // Load contact info
      const { data: contactInfo, error } = await supabase
        .from('contact_info')
        .select('*')
        .single();

      if (error) throw error;

      if (contactInfo) {
        setContactData({
          phone: contactInfo.phone || '0123456789',
          email: contactInfo.email || '',
          address: contactInfo.address || 'Rạch Sỏi, Kiên Giang, Việt Nam',
          working_hours: contactInfo.working_hours || '8:00 - 22:00 (Hàng ngày)',
          map_embed_url: contactInfo.map_embed_url,
          additional_info: contactInfo.additional_info || '',
          button_text: contactInfo.button_text || 'LIÊN HỆ',
          share_link: contactInfo.share_link || ''
        });
      }

      // Load social links from social_links table
      const { data: socialData, error: socialError } = await supabase
        .from('social_links')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (socialError) throw socialError;
      setSocialLinks(socialData || []);

    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const extractMapUrl = (embedCode: string | null) => {
    if (!embedCode) {
      return 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d125447.89474057!2d105.07!3d10.01!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31a089b5a63d8d0f%3A0x3e7e3e3e3e3e3e3e!2zUuG6oWNoIFPhu49pLCBLacOqbiBHaWFuZywgVmnhu4d0IE5hbQ!5e0!3m2!1svi!2s!4v1234567890123!5m2!1svi!2s';
    }
    const match = embedCode.match(/src="([^"]+)"/);
    return match ? match[1] : embedCode;
  };

  const formatPhoneForCall = (phone: string) => {
    return phone.replace(/\s/g, '');
  };

  const getDirectionsLink = () => {
    if (contactData.share_link) {
      return contactData.share_link;
    }
    return `https://maps.google.com/?q=${encodeURIComponent(contactData.address)}`;
  };

  const contactInfo = [
    {
      icon: 'ri-map-pin-line',
      title: 'Địa Chỉ',
      content: contactData.address,
      link: getDirectionsLink()
    },
    {
      icon: 'ri-phone-line',
      title: 'Điện Thoại',
      content: contactData.phone,
      link: `tel:${formatPhoneForCall(contactData.phone)}`
    },
    {
      icon: 'ri-time-line',
      title: 'Giờ Mở Cửa',
      content: contactData.working_hours,
      link: null
    }
  ];

  if (contactData.email) {
    contactInfo.push({
      icon: 'ri-mail-line',
      title: 'Email',
      content: contactData.email,
      link: `mailto:${contactData.email}`
    });
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#1a1a2e] via-[#16213e] to-[#0f3460] flex items-center justify-center">
        <div className="text-white text-xl">Đang tải...</div>
      </div>
    );
  }

  // Liberation style helpers
  const libCard = isLiberation
    ? { background: 'rgba(100,0,0,0.5)', border: '1px solid rgba(255,215,0,0.25)', backdropFilter: 'blur(8px)' }
    : { background: dark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.8)', border: dark ? '1px solid rgba(255,255,255,0.2)' : '1px solid #e5e7eb', backdropFilter: 'blur(8px)' };
  const libText = isLiberation ? '#FFD700' : dark ? 'white' : '#1f2937';
  const libSubText = isLiberation ? 'rgba(255,215,0,0.7)' : dark ? 'rgba(255,255,255,0.7)' : '#4b5563';
  const libIconBg = isLiberation ? 'linear-gradient(135deg,#B8860B,#FFD700)' : '#E84118';
  const libIconColor = isLiberation ? '#3D0000' : 'white';

  return (
    <div className="min-h-screen transition-all duration-500 relative overflow-hidden"
      style={{ background: isLiberation ? 'linear-gradient(160deg,#1a0000 0%,#6B0000 40%,#9B1B1B 100%)' : dark ? 'linear-gradient(135deg,#1a1a2e,#16213e,#0f3460)' : 'linear-gradient(135deg,#f8f9fa,#e9ecef,#dee2e6)' }}>

      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {isLiberation ? (
          <>
            <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[500px] h-[250px] rounded-full blur-3xl" style={{ background: 'rgba(255,200,0,0.12)' }} />
            <div className="absolute -bottom-10 left-0 right-0 h-32 blur-2xl" style={{ background: 'linear-gradient(to top,rgba(255,80,0,0.3),transparent)' }} />
            {[{ t: '10%', l: '4%', s: 26 }, { t: '8%', r: '6%', s: 20 }, { b: '20%', l: '5%', s: 16 }, { b: '30%', r: '4%', s: 14 }].map((p: any, i) => (
              <div key={i} className="absolute liberation-star-glow" style={{ top: p.t, bottom: p.b, left: p.l, right: p.r }}>
                <svg viewBox="0 0 100 100" style={{ width: p.s, height: p.s, filter: 'drop-shadow(0 0 8px rgba(255,215,0,0.9))' }}>
                  <polygon points="50,5 61,35 95,35 67,57 77,90 50,68 23,90 33,57 5,35 39,35" fill="#FFD700"/>
                </svg>
              </div>
            ))}
          </>
        ) : (
          <>
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
            <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-teal-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
          </>
        )}
      </div>

      {/* Header */}
      <div className="sticky top-0 z-50 backdrop-blur-md border-b transition-all duration-500"
        style={isLiberation
          ? { background: 'rgba(61,0,0,0.9)', borderColor: 'rgba(255,215,0,0.25)' }
          : { backgroundColor: dark ? 'rgba(26,26,46,0.8)' : 'rgba(255,255,255,0.8)', borderColor: dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }
        }>
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <button onClick={() => navigate(-1)}
            className="flex items-center gap-2 transition-all duration-300 hover:gap-3 cursor-pointer"
            style={{ color: isLiberation ? 'rgba(255,215,0,0.8)' : dark ? 'white' : '#1f2937' }}>
            <i className="ri-arrow-left-line text-xl w-6 h-6 flex items-center justify-center"></i>
            <span className="font-semibold whitespace-nowrap">Quay Lại</span>
          </button>

          <h1 className="text-xl font-bold"
            style={isLiberation
              ? { background: 'linear-gradient(135deg,#FFD700,#FFF3A0,#FFD700)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }
              : { color: dark ? 'white' : '#1f2937' }
            }>{contactData.button_text}</h1>

          {/* Ẩn toggle khi liberation */}
          {!isLiberation && (
            <div className="flex items-center gap-2">
              <i className={`ri-sun-line text-lg w-5 h-5 flex items-center justify-center ${dark ? 'text-yellow-300/50' : 'text-yellow-500'}`}></i>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" checked={isDarkMode} onChange={() => setIsDarkMode(!isDarkMode)} />
                <div className={`w-11 h-6 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all ${dark ? 'bg-[#E84118]' : 'bg-gray-400'}`}></div>
              </label>
              <i className={`ri-moon-line text-lg w-5 h-5 flex items-center justify-center ${dark ? 'text-blue-300' : 'text-blue-300/50'}`}></i>
            </div>
          )}
          {isLiberation && <div className="w-20" />}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 relative z-10">
        {/* Profile Section */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="w-32 h-32 rounded-full overflow-hidden border-4 shadow-2xl mx-auto mb-4 transition-all duration-500 hover:scale-110"
            style={{ borderColor: isLiberation ? 'rgba(255,215,0,0.4)' : dark ? 'rgba(255,255,255,0.2)' : '#d1d5db' }}>
            {siteSettings.logo_url ? (
              <img src={siteSettings.logo_url} alt={siteSettings.site_name} className="w-full h-full object-cover"
                onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            ) : (
              <div className="w-full h-full flex items-center justify-center"
                style={{ background: isLiberation ? 'rgba(100,0,0,0.5)' : dark ? 'rgba(255,255,255,0.1)' : '#e5e7eb' }}>
                <i className="ri-image-line text-4xl w-10 h-10 flex items-center justify-center"
                  style={{ color: isLiberation ? 'rgba(255,215,0,0.4)' : dark ? 'rgba(255,255,255,0.4)' : '#9ca3af' }}></i>
              </div>
            )}
          </div>
          <h2 className="text-2xl font-bold mb-2 animate-slide-up" style={{ animationDelay: '0.1s',
            ...(isLiberation ? { background: 'linear-gradient(135deg,#FFD700,#FFF3A0,#FFB800)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' } : { color: dark ? 'white' : '#1f2937' }) }}>
            {siteSettings.site_name}
          </h2>
          <p className="text-sm animate-slide-up" style={{ animationDelay: '0.2s', color: libSubText }}>
            {contactData.additional_info || 'Chào mừng bạn đến với chúng tôi'}
          </p>
        </div>

        {/* Contact Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {contactInfo.map((info, index) => (
            <div key={index} className="rounded-2xl p-6 transition-all duration-500 hover:scale-105 hover:shadow-2xl animate-slide-up"
              style={{ ...libCard, animationDelay: `${0.3 + index * 0.1}s` }}>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 flex items-center justify-center rounded-full flex-shrink-0 shadow-lg"
                  style={{ background: libIconBg }}>
                  <i className={`${info.icon} text-2xl w-6 h-6 flex items-center justify-center`} style={{ color: libIconColor }}></i>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold mb-2" style={{ color: libText }}>{info.title}</h3>
                  {info.link ? (
                    <a href={info.link}
                      target={info.link.startsWith('http') ? '_blank' : undefined}
                      rel={info.link.startsWith('http') ? 'noopener noreferrer' : undefined}
                      className="text-sm hover:underline cursor-pointer" style={{ color: libSubText }}>
                      {info.content}
                    </a>
                  ) : (
                    <p className="text-sm" style={{ color: libSubText }}>{info.content}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Social Media Links */}
        {socialLinks.length > 0 && (
          <div className="mb-8 animate-slide-up" style={{ animationDelay: '0.7s' }}>
            <h3 className="text-center font-bold mb-4" style={{ color: libText }}>Liên Hệ Qua Mạng Xã Hội</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {socialLinks.map((social, index) => (
                <a key={social.id} href={social.url} target="_blank" rel="noopener noreferrer"
                  className="rounded-2xl p-6 transition-all duration-500 hover:scale-105 hover:shadow-2xl cursor-pointer animate-slide-up"
                  style={{ ...libCard, animationDelay: `${0.8 + index * 0.1}s` }}>
                  <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 flex items-center justify-center rounded-full bg-gradient-to-br ${social.gradient_colors} flex-shrink-0 shadow-lg`}>
                      <i className={`${social.icon_class} text-3xl text-white w-7 h-7 flex items-center justify-center`}></i>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-lg" style={{ color: libText }}>{social.platform}</h4>
                      <p className="text-sm" style={{ color: libSubText }}>Nhấn để liên hệ</p>
                    </div>
                    <i className="ri-arrow-right-line text-xl w-5 h-5 flex items-center justify-center"
                      style={{ color: isLiberation ? 'rgba(255,215,0,0.5)' : dark ? 'rgba(255,255,255,0.4)' : '#9ca3af' }}></i>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Call Button */}
        <a href={`tel:${formatPhoneForCall(contactData.phone)}`}
          className="block w-full rounded-2xl p-5 font-bold text-center hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer mb-8 text-lg whitespace-nowrap animate-slide-up"
          style={{
            animationDelay: '1.1s',
            ...(isLiberation
              ? { background: 'linear-gradient(135deg,#B8860B 0%,#FFD700 50%,#B8860B 100%)', color: '#3D0000', boxShadow: '0 0 24px rgba(255,215,0,0.4)' }
              : { background: 'linear-gradient(to right,#E84118,#FF6B35)', color: 'white' })
          }}>
          <i className="ri-phone-fill mr-2 w-5 h-5 inline-flex items-center justify-center"></i>
          GỌI NGAY: {contactData.phone}
        </a>

        {/* Google Maps */}
        <div className="rounded-2xl overflow-hidden animate-slide-up" style={{ ...libCard, animationDelay: '1.2s' }}>
          <div className="p-4" style={{ borderBottom: isLiberation ? '1px solid rgba(255,215,0,0.2)' : dark ? '1px solid rgba(255,255,255,0.2)' : '1px solid #e5e7eb' }}>
            <h3 className="font-bold text-lg" style={{ color: libText }}>
              <i className="ri-map-pin-fill mr-2 w-5 h-5 inline-flex items-center justify-center"
                style={{ color: isLiberation ? '#FFD700' : '#E84118' }}></i>
              Vị Trí Của Chúng Tôi
            </h3>
          </div>
          <div className="relative w-full h-96">
            <iframe src={extractMapUrl(contactData.map_embed_url)} width="100%" height="100%"
              style={{ border: 0 }} allowFullScreen loading="lazy"
              referrerPolicy="no-referrer-when-downgrade" title="Vị trí" />
          </div>
          <div className="p-4">
            <a href={getDirectionsLink()} target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full rounded-xl p-3 font-semibold text-center hover:scale-105 transition-all duration-300 cursor-pointer whitespace-nowrap"
              style={isLiberation
                ? { background: 'rgba(255,215,0,0.12)', border: '1px solid rgba(255,215,0,0.35)', color: '#FFD700' }
                : { background: dark ? 'rgba(255,255,255,0.1)' : 'white', border: dark ? '1px solid rgba(255,255,255,0.2)' : '1px solid #e5e7eb', color: dark ? 'white' : '#1f2937' }
              }>
              <i className="ri-navigation-line text-lg w-5 h-5 flex items-center justify-center"></i>
              Chỉ Đường Trên Google Maps
            </a>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-12 pb-8 animate-fade-in" style={{ animationDelay: '1.3s' }}>
          <p className={`text-sm mb-2 transition-colors duration-500 ${
            isDarkMode ? 'text-white/60' : 'text-gray-600'
          }`}>
            © 2024 {siteSettings.site_name}. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
