import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { useBranch } from '../../../contexts/BranchContext';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
}

interface ContactData {
  phone: string;
  email: string;
  address: string;
  working_hours: string;
  map_embed_url: string | null;
  additional_info: string;
  share_link: string;
}

interface SiteSettings {
  profile_image: string;
  title: string;
}

interface SocialLink {
  id: string;
  platform: string;
  url: string;
  icon_class: string;
  gradient_colors: string;
  is_active: boolean;
}

export default function ContactModal({ isOpen, onClose, isDarkMode }: ContactModalProps) {
  const { currentBranch } = useBranch();
  const visualTheme = currentBranch?.visual_theme || 'default';
  const isLiberation = visualTheme === 'liberation';
  // Liberation luôn dark
  const dark = isLiberation ? true : isDarkMode;
  const [contactData, setContactData] = useState<ContactData>({
    phone: '0123456789',
    email: 'yagami@rachsoi.vn',
    address: 'Rạch Sỏi, Kiên Giang, Việt Nam',
    working_hours: '8:00 - 22:00 (Hàng ngày)',
    map_embed_url: null,
    additional_info: '',
    share_link: ''
  });
  const [siteSettings, setSiteSettings] = useState<SiteSettings>({
    profile_image: '',
    title: 'YAGAMI RẠCH SỎI'
  });
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen && currentBranch) {
      loadContactInfo();
    }
  }, [isOpen, currentBranch]);

  const loadContactInfo = async () => {
    if (!currentBranch) return;
    
    try {
      // Load site settings for current branch
      const { data: settingsData } = await supabase
        .from('site_settings')
        .select('*')
        .eq('branch_id', currentBranch.id)
        .single();

      if (settingsData) {
        setSiteSettings({
          profile_image: settingsData.profile_image || settingsData.logo_url || '',
          title: settingsData.title || settingsData.site_name || currentBranch.name
        });
      }

      // Load contact info for current branch
      const { data, error } = await supabase
        .from('contact_info')
        .select('*')
        .eq('branch_id', currentBranch.id)
        .single();

      if (error) throw error;

      if (data) {
        setContactData({
          phone: data.phone || currentBranch.phone || '0123456789',
          email: data.email || currentBranch.email || '',
          address: data.address || currentBranch.address || 'Rạch Sỏi, Kiên Giang, Việt Nam',
          working_hours: data.working_hours || '8:00 - 22:00 (Hàng ngày)',
          map_embed_url: data.map_embed_url,
          additional_info: data.additional_info || '',
          share_link: data.share_link || ''
        });
      } else {
        // Fallback to branch data if no contact_info found
        setContactData({
          phone: currentBranch.phone || '0123456789',
          email: currentBranch.email || '',
          address: currentBranch.address || 'Rạch Sỏi, Kiên Giang, Việt Nam',
          working_hours: '8:00 - 22:00 (Hàng ngày)',
          map_embed_url: null,
          additional_info: '',
          share_link: ''
        });
      }

      // Load social links for current branch
      const { data: socialData, error: socialError } = await supabase
        .from('social_links')
        .select('*')
        .eq('branch_id', currentBranch.id)
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (socialError) throw socialError;
      setSocialLinks(socialData || []);

    } catch (error) {
      console.error('Error loading contact info:', error);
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

  if (!isOpen) return null;

  // Liberation theme helpers
  const libBg = 'linear-gradient(160deg, #1a0000 0%, #6B0000 40%, #9B1B1B 100%)';
  const libCard = { background: 'rgba(100,0,0,0.5)', border: '1px solid rgba(255,215,0,0.25)', backdropFilter: 'blur(8px)' };
  const libIconBg = 'linear-gradient(135deg, #B8860B, #FFD700)';
  const libCallBtn = 'linear-gradient(135deg, #B8860B 0%, #FFD700 50%, #B8860B 100%)';

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 animate-fade-in"
        onClick={onClose}
      />

      {/* Modal - Fullscreen */}
      <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
        <div
          className="w-full h-full overflow-hidden pointer-events-auto transition-all duration-500"
          style={isLiberation
            ? { background: libBg }
            : { background: dark ? 'linear-gradient(135deg,#1a1a2e,#16213e,#0f3460)' : 'linear-gradient(135deg,#f8f9fa,#e9ecef,#dee2e6)' }
          }
          onClick={(e) => e.stopPropagation()}
        >
          {/* Liberation background stars */}
          {isLiberation && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[500px] h-[250px] rounded-full blur-3xl" style={{ background: 'rgba(255,200,0,0.12)' }} />
              <div className="absolute -bottom-10 left-0 right-0 h-32 blur-2xl" style={{ background: 'linear-gradient(to top,rgba(255,80,0,0.3),transparent)' }} />
              {[{ t: '8%', l: '6%', s: 28 }, { t: '6%', r: '8%', s: 22 }, { t: '30%', l: '3%', s: 18 }, { b: '25%', r: '5%', s: 16 }].map((p: any, i) => (
                <div key={i} className="absolute liberation-star-glow" style={{ top: p.t, bottom: p.b, left: p.l, right: p.r }}>
                  <svg viewBox="0 0 100 100" style={{ width: p.s, height: p.s, filter: 'drop-shadow(0 0 8px rgba(255,215,0,0.9))' }}>
                    <polygon points="50,5 61,35 95,35 67,57 77,90 50,68 23,90 33,57 5,35 39,35" fill="#FFD700"/>
                  </svg>
                </div>
              ))}
            </div>
          )}

          {/* Header */}
          <div
            className="sticky top-0 p-6 flex items-center justify-between z-10"
            style={isLiberation
              ? { background: 'linear-gradient(135deg, #4A0000, #8B0000)', borderBottom: '1px solid rgba(255,215,0,0.3)' }
              : { background: 'linear-gradient(to right, #E84118, #FF6B35)' }
            }
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 flex items-center justify-center rounded-full"
                style={isLiberation ? { background: 'rgba(255,215,0,0.2)', border: '1px solid rgba(255,215,0,0.4)' } : { background: 'rgba(255,255,255,0.2)' }}>
                <i className="ri-contacts-line text-2xl text-white w-6 h-6 flex items-center justify-center"></i>
              </div>
              <h2 className="text-2xl font-bold"
                style={isLiberation
                  ? { background: 'linear-gradient(135deg,#FFD700,#FFF3A0,#FFD700)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }
                  : { color: 'white' }
                }>Liên Hệ</h2>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 flex items-center justify-center rounded-full transition-all cursor-pointer"
              style={isLiberation
                ? { background: 'rgba(255,215,0,0.15)', border: '1px solid rgba(255,215,0,0.3)' }
                : { background: 'rgba(255,255,255,0.2)' }
              }
            >
              <i className="ri-close-line text-2xl text-white w-6 h-6 flex items-center justify-center"></i>
            </button>
          </div>

          {/* Content */}
          <div className="overflow-y-auto h-[calc(100vh-88px)] p-6 relative z-10">
            {loading ? (
              <div className="text-center py-12" style={{ color: isLiberation ? '#FFD700' : 'white' }}>Đang tải...</div>
            ) : (
              <div className="max-w-4xl mx-auto space-y-6">
                {/* Profile Section */}
                <div className="text-center mb-6">
                  <div className="mb-6">
                    <img
                      src={siteSettings.profile_image}
                      alt={siteSettings.title}
                      className="h-24 w-auto mx-auto object-contain flex-shrink-0"
                      style={{ borderRadius: '0 !important', clipPath: 'none' }}
                    />
                  </div>
                  <h3 className="text-2xl font-bold mb-1"
                    style={isLiberation
                      ? { background: 'linear-gradient(135deg,#FFD700,#FFF3A0,#FFB800)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }
                      : { color: dark ? 'white' : '#1f2937' }
                    }>{siteSettings.title}</h3>
                  <p style={{ color: isLiberation ? 'rgba(255,215,0,0.7)' : dark ? 'rgba(255,255,255,0.7)' : '#4b5563' }}>
                    {contactData.additional_info || 'Liên hệ với chúng tôi để được tư vấn và hỗ trợ'}
                  </p>
                </div>

                {/* Contact Info Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  {contactInfo.map((info, index) => (
                    <div key={index} className="rounded-2xl p-4 transition-all duration-500"
                      style={isLiberation ? libCard : {
                        background: dark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.8)',
                        border: dark ? '1px solid rgba(255,255,255,0.2)' : '1px solid #e5e7eb',
                        backdropFilter: 'blur(8px)',
                      }}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 flex items-center justify-center rounded-full flex-shrink-0"
                          style={{ background: isLiberation ? libIconBg : '#E84118' }}>
                          <i className={`${info.icon} text-xl w-5 h-5 flex items-center justify-center`}
                            style={{ color: isLiberation ? '#3D0000' : 'white' }}></i>
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold mb-1"
                            style={{ color: isLiberation ? '#FFD700' : dark ? 'white' : '#1f2937' }}>{info.title}</h4>
                          {info.link ? (
                            <a href={info.link}
                              target={info.link.startsWith('http') ? '_blank' : undefined}
                              rel={info.link.startsWith('http') ? 'noopener noreferrer' : undefined}
                              className="text-sm hover:underline cursor-pointer"
                              style={{ color: isLiberation ? 'rgba(255,220,100,0.85)' : dark ? 'rgba(255,255,255,0.8)' : '#4b5563' }}>
                              {info.content}
                            </a>
                          ) : (
                            <p className="text-sm"
                              style={{ color: isLiberation ? 'rgba(255,220,100,0.85)' : dark ? 'rgba(255,255,255,0.8)' : '#4b5563' }}>
                              {info.content}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Call Button */}
                <a
                  href={`tel:${formatPhoneForCall(contactData.phone)}`}
                  className="block w-full rounded-2xl p-4 font-bold text-center hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer mb-6 whitespace-nowrap"
                  style={isLiberation
                    ? { background: libCallBtn, color: '#3D0000', boxShadow: '0 0 20px rgba(255,215,0,0.4)' }
                    : { background: 'linear-gradient(to right,#E84118,#FF6B35)', color: 'white' }
                  }
                >
                  <i className="ri-phone-fill mr-2 w-5 h-5 inline-flex items-center justify-center"></i>
                  GỌI NGAY: {contactData.phone}
                </a>

                {/* Social Media */}
                {socialLinks.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-center font-bold mb-4"
                      style={{ color: isLiberation ? '#FFD700' : dark ? 'white' : '#1f2937' }}>
                      Kết Nối Với Chúng Tôi
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {socialLinks.map((social) => (
                        <a key={social.id} href={social.url} target="_blank" rel="noopener noreferrer"
                          className="rounded-2xl p-4 transition-all duration-500 hover:scale-105 cursor-pointer"
                          style={isLiberation ? { ...libCard, borderColor: 'rgba(255,215,0,0.2)' } : {
                            background: dark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.8)',
                            border: dark ? '1px solid rgba(255,255,255,0.2)' : '1px solid #e5e7eb',
                          }}>
                          <div className="flex items-center gap-3">
                            <div className={`w-12 h-12 flex items-center justify-center rounded-full bg-gradient-to-br ${social.gradient_colors} flex-shrink-0 shadow-lg`}>
                              <i className={`${social.icon_class} text-2xl text-white w-6 h-6 flex items-center justify-center`}></i>
                            </div>
                            <div className="flex-1">
                              <h5 className="font-bold" style={{ color: isLiberation ? '#FFD700' : dark ? 'white' : '#1f2937' }}>{social.platform}</h5>
                              <p className="text-xs" style={{ color: isLiberation ? 'rgba(255,215,0,0.6)' : dark ? 'rgba(255,255,255,0.6)' : '#6b7280' }}>Nhấn để liên hệ</p>
                            </div>
                            <i className="ri-arrow-right-line text-lg w-5 h-5 flex items-center justify-center"
                              style={{ color: isLiberation ? 'rgba(255,215,0,0.5)' : dark ? 'rgba(255,255,255,0.4)' : '#9ca3af' }}></i>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Google Maps */}
                <div className="rounded-2xl overflow-hidden"
                  style={isLiberation ? libCard : {
                    background: dark ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.8)',
                    border: dark ? '1px solid rgba(255,255,255,0.2)' : '1px solid #e5e7eb',
                  }}>
                  <div className="p-4" style={{ borderBottom: isLiberation ? '1px solid rgba(255,215,0,0.2)' : dark ? '1px solid rgba(255,255,255,0.2)' : '1px solid #e5e7eb' }}>
                    <h4 className="font-bold" style={{ color: isLiberation ? '#FFD700' : dark ? 'white' : '#1f2937' }}>
                      <i className="ri-map-pin-fill mr-2 w-5 h-5 inline-flex items-center justify-center"
                        style={{ color: isLiberation ? '#FFD700' : '#E84118' }}></i>
                      Vị Trí Của Chúng Tôi
                    </h4>
                  </div>
                  <div className="relative w-full h-96">
                    <iframe
                      src={extractMapUrl(contactData.map_embed_url)}
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title="Vị trí"
                    />
                  </div>
                  <div className="p-4">
                    <a href={getDirectionsLink()} target="_blank" rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full rounded-xl p-3 font-semibold text-center hover:scale-105 transition-all duration-300 cursor-pointer whitespace-nowrap"
                      style={isLiberation
                        ? { background: 'rgba(255,215,0,0.12)', border: '1px solid rgba(255,215,0,0.35)', color: '#FFD700' }
                        : { background: dark ? 'rgba(255,255,255,0.1)' : 'white', border: dark ? '1px solid rgba(255,255,255,0.2)' : '1px solid #e5e7eb', color: dark ? 'white' : '#1f2937' }
                      }
                    >
                      <i className="ri-navigation-line text-lg w-5 h-5 flex items-center justify-center"></i>
                      Chỉ Đường Trên Google Maps
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
