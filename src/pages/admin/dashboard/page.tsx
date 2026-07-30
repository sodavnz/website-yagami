import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { useNavigate } from 'react-router-dom';
import SiteSettings from './components/SiteSettings';
import NavigationLinks from './components/NavigationLinks';
import SocialLinks from './components/SocialLinks';
import MenuImages from './components/MenuImages';
import SpaceImages from './components/SpaceImages';
import ContactInfo from './components/ContactInfo';
import BranchManagement from './components/BranchManagement';
import UserManagement from './components/UserManagement';
import WebsiteExpiration from './components/WebsiteExpiration';
import BranchEffects from './components/BranchEffects';
import WifiSettings from './components/WifiSettings';
import { AdminThemeProvider, useAdminTheme } from '../../../contexts/AdminThemeContext';

interface User {
  id: string;
  email: string;
  role: string;
  branch_id: string | null;
}

interface Branch {
  id: string;
  name: string;
  slug: string;
}

interface MenuItem {
  key: string;
  label: string;
  icon: string;
  adminOnly?: boolean;
}

const menuItems: MenuItem[] = [
  { key: 'site-settings', label: 'Cài đặt Trang', icon: 'ri-settings-3-line' },
  { key: 'navigation', label: 'Điều hướng', icon: 'ri-links-line' },
  { key: 'social', label: 'Mạng xã hội', icon: 'ri-share-line' },
  { key: 'menu', label: 'Menu', icon: 'ri-restaurant-line' },
  { key: 'space', label: 'Không gian', icon: 'ri-image-line' },
  { key: 'wifi', label: 'Wi-Fi', icon: 'ri-wifi-line' },
  { key: 'effects', label: 'Hiệu ứng', icon: 'ri-palette-line' },
  { key: 'contact', label: 'Liên hệ', icon: 'ri-phone-line' },
];

const adminMenuItems: MenuItem[] = [
  { key: 'branches', label: 'Chi nhánh', icon: 'ri-git-branch-line', adminOnly: true },
  { key: 'users', label: 'Người dùng', icon: 'ri-user-settings-line', adminOnly: true },
  { key: 'expiration', label: 'Hạn website', icon: 'ri-calendar-check-line' },
];

function DashboardContent() {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useAdminTheme();
  const [activeTab, setActiveTab] = useState('site-settings');
  const [user, setUser] = useState<User | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [userBranchIds, setUserBranchIds] = useState<string[]>([]);
  const [selectedBranch, setSelectedBranch] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Theme-aware class helper
  const t = (dark: string, light: string) => isDark ? dark : light;

  useEffect(() => {
    checkAuth();
  }, [navigate]);

  useEffect(() => {
    document.title = 'Bảng Điều Khiển Admin - Yagami';
  }, []);

  const checkAuth = async () => {
    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session) {
        navigate('/admin');
        return;
      }

      const { data: adminUser, error: adminError } = await supabase
        .from('admin_users')
        .select('id, email, role, branch_id')
        .eq('email', session.user.email)
        .single();

      if (adminError || !adminUser) {
        await supabase.auth.signOut();
        navigate('/admin');
        return;
      }

      setUser(adminUser);

      const { data: userBranchesData } = await supabase
        .from('user_branches')
        .select('branch_id')
        .eq('user_id', adminUser.id);

      const branchIds = userBranchesData?.map(ub => ub.branch_id) || [];
      setUserBranchIds(branchIds);

      const { data: branchesData } = await supabase
        .from('branches')
        .select('id, name, slug')
        .order('name');

      if (branchesData) {
        setBranches(branchesData);
        
        if (adminUser.role === 'staff') {
          const ids = userBranchesData?.map(ub => ub.branch_id) || [];
          if (ids.length > 0) setSelectedBranch(ids[0]);
        } else if (branchesData.length > 0) {
          setSelectedBranch(branchesData[0].id);
        }
      }

      setLoading(false);
    } catch {
      navigate('/admin');
    }
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      navigate('/admin');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const canAccessTab = (tab: string): boolean => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    if (tab === 'branches' || tab === 'users') return false;
    return true;
  };

  const getAvailableBranches = (): Branch[] => {
    if (!user) return [];
    if (user.role === 'admin') return branches;
    if (user.role === 'staff') {
      if (userBranchIds.length === 0) return branches;
      return branches.filter(b => userBranchIds.includes(b.id));
    }
    return [];
  };

  const handleTabClick = (key: string) => {
    setActiveTab(key);
    setSidebarOpen(false);
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${t('bg-[#0F0F12]', 'bg-gray-50')}`}>
        <div className="text-center">
          <div className={`inline-block animate-spin rounded-full h-10 w-10 border-2 ${t('border-zinc-700 border-t-red-500', 'border-gray-300 border-t-red-500')}`}></div>
          <p className={`mt-4 text-sm ${t('text-zinc-500', 'text-gray-500')}`}>Đang tải...</p>
        </div>
      </div>
    );
  }

  const availableBranches = getAvailableBranches();
  const selectedBranchName = branches.find(b => b.id === selectedBranch)?.name || '';

  return (
    <div className={`min-h-screen flex ${t('bg-[#0F0F12]', 'bg-gray-100')}`}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* ============ SIDEBAR ============ */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-[260px] border-r flex flex-col transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} ${t('bg-[#18181B] border-zinc-800', 'bg-white border-gray-200')}`}>
        {/* Logo */}
        <div className={`h-16 flex items-center gap-3 px-5 border-b flex-shrink-0 ${t('border-zinc-800', 'border-gray-200')}`}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center flex-shrink-0">
            <i className="ri-fire-fill text-white text-sm"></i>
          </div>
          <div className="min-w-0">
            <h1 className={`text-sm font-bold truncate ${t('text-zinc-100', 'text-gray-900')}`}>Yagami Admin</h1>
            <p className={`text-[11px] truncate ${t('text-zinc-500', 'text-gray-500')}`}>Quản lý hệ thống</p>
          </div>
        </div>

        {/* Branch Selector */}
        {availableBranches.length > 0 && (
          <div className={`px-3 py-3 border-b flex-shrink-0 ${t('border-zinc-800', 'border-gray-200')}`}>
            <label className={`block text-[11px] font-medium uppercase tracking-wider mb-1.5 px-1 ${t('text-zinc-500', 'text-gray-500')}`}>Chi nhánh</label>
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className={`w-full border rounded-lg px-3 py-2 text-sm font-medium cursor-pointer focus:outline-none focus:ring-2 focus:ring-red-500/40 transition-colors ${t('bg-zinc-900 border-zinc-700 text-zinc-200 [&>option]:bg-zinc-900 [&>option]:text-zinc-200', 'bg-gray-50 border-gray-300 text-gray-900 [&>option]:bg-white [&>option]:text-gray-900')}`}
            >
              {availableBranches.map((branch) => (
                <option key={branch.id} value={branch.id}>{branch.name}</option>
              ))}
            </select>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-3">
          {/* Main menu */}
          <div className="mb-2">
            <p className={`text-[11px] font-medium uppercase tracking-wider px-2 mb-2 ${t('text-zinc-600', 'text-gray-400')}`}>Nội dung</p>
            <div className="space-y-0.5">
              {menuItems.filter(item => canAccessTab(item.key)).map((item) => (
                <button
                  key={item.key}
                  onClick={() => handleTabClick(item.key)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer group border ${
                    activeTab === item.key
                      ? t('bg-red-500/10 text-red-400 border-red-500/20', 'bg-red-50 text-red-600 border-red-200')
                      : t('text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/70 border-transparent', 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 border-transparent')
                  }`}
                >
                  <i className={`${item.icon} text-base ${activeTab === item.key ? t('text-red-400', 'text-red-500') : t('text-zinc-500 group-hover:text-zinc-300', 'text-gray-400 group-hover:text-gray-600')}`}></i>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Admin menu */}
          <div className={`pt-3 border-t ${t('border-zinc-800', 'border-gray-200')}`}>
            <p className={`text-[11px] font-medium uppercase tracking-wider px-2 mb-2 ${t('text-zinc-600', 'text-gray-400')}`}>Quản trị</p>
            <div className="space-y-0.5">
              {adminMenuItems.filter(item => canAccessTab(item.key)).map((item) => (
                <button
                  key={item.key}
                  onClick={() => handleTabClick(item.key)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer group border ${
                    activeTab === item.key
                      ? t('bg-red-500/10 text-red-400 border-red-500/20', 'bg-red-50 text-red-600 border-red-200')
                      : t('text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/70 border-transparent', 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 border-transparent')
                  }`}
                >
                  <i className={`${item.icon} text-base ${activeTab === item.key ? t('text-red-400', 'text-red-500') : t('text-zinc-500 group-hover:text-zinc-300', 'text-gray-400 group-hover:text-gray-600')}`}></i>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </nav>

        {/* User info + Theme toggle + Logout */}
        <div className={`p-3 border-t flex-shrink-0 ${t('border-zinc-800', 'border-gray-200')}`}>
          <div className="flex items-center gap-3 px-2 py-2 mb-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${t('bg-zinc-700', 'bg-gray-200')}`}>
              <i className={`ri-user-3-line text-sm ${t('text-zinc-400', 'text-gray-500')}`}></i>
            </div>
            <div className="min-w-0 flex-1">
              <p className={`text-xs font-medium truncate ${t('text-zinc-300', 'text-gray-700')}`}>{user?.email}</p>
              <p className={`text-[11px] ${t('text-zinc-500', 'text-gray-500')}`}>{user?.role === 'admin' ? 'Quản trị viên' : 'Nhân viên'}</p>
            </div>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer border mb-2 ${
              t('bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 border-zinc-700', 'bg-gray-50 hover:bg-gray-100 text-gray-600 hover:text-gray-800 border-gray-200')
            }`}
          >
            <i className={isDark ? 'ri-sun-line text-base' : 'ri-moon-line text-base'}></i>
            <span>{isDark ? 'Giao diện sáng' : 'Giao diện tối'}</span>
          </button>

          <button
            onClick={handleLogout}
            className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer border ${
              t('bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 border-zinc-700', 'bg-gray-50 hover:bg-gray-100 text-gray-600 hover:text-gray-800 border-gray-200')
            }`}
          >
            <i className="ri-logout-box-r-line text-base"></i>
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* ============ MAIN CONTENT ============ */}
      <main className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className={`h-16 border-b flex items-center justify-between px-4 lg:px-6 flex-shrink-0 sticky top-0 z-30 ${t('bg-[#18181B] border-zinc-800', 'bg-white border-gray-200')}`}>
          <div className="flex items-center gap-4">
            {/* Hamburger - mobile */}
            <button
              onClick={() => setSidebarOpen(true)}
              className={`lg:hidden w-9 h-9 flex items-center justify-center rounded-lg transition-colors cursor-pointer ${t('bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200', 'bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-700')}`}
            >
              <i className="ri-menu-line text-lg"></i>
            </button>

            <div>
              <h2 className={`text-base font-semibold ${t('text-zinc-100', 'text-gray-900')}`}>
                {menuItems.find(m => m.key === activeTab)?.label || adminMenuItems.find(m => m.key === activeTab)?.label || 'Dashboard'}
              </h2>
              {selectedBranchName && (
                <p className={`text-xs ${t('text-zinc-500', 'text-gray-500')}`}>{selectedBranchName}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Preview link */}
            {selectedBranch && (
              <a
                href={`${__BASE_PATH__}${branches.find(b => b.id === selectedBranch)?.slug || ''}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${t('bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 border-zinc-700', 'bg-gray-50 hover:bg-gray-100 text-gray-600 hover:text-gray-800 border-gray-200')}`}
              >
                <i className="ri-external-link-line"></i>
                <span>Xem trang</span>
              </a>
            )}
          </div>
        </header>

        {/* Content area */}
        <div className={`flex-1 overflow-y-auto p-4 lg:p-6 ${t('', 'admin-light')}`}>
          <div className="max-w-5xl mx-auto">
            {activeTab === 'site-settings' && <SiteSettings branchId={selectedBranch} />}
            {activeTab === 'navigation' && <NavigationLinks branchId={selectedBranch} />}
            {activeTab === 'social' && <SocialLinks branchId={selectedBranch} />}
            {activeTab === 'menu' && <MenuImages branchId={selectedBranch} />}
            {activeTab === 'space' && <SpaceImages branchId={selectedBranch} />}
            {activeTab === 'wifi' && <WifiSettings branchId={selectedBranch} />}
            {activeTab === 'effects' && (
              <BranchEffects 
                branchId={selectedBranch} 
                selectedBranch={branches.find(b => b.id === selectedBranch) || null}
              />
            )}
            {activeTab === 'contact' && <ContactInfo branchId={selectedBranch} />}
            {activeTab === 'branches' && canAccessTab('branches') && <BranchManagement />}
            {activeTab === 'users' && canAccessTab('users') && <UserManagement />}
            {activeTab === 'expiration' && (
              <WebsiteExpiration 
                isAdmin={user?.role === 'admin'}
                currentBranchId={selectedBranch || undefined}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <AdminThemeProvider>
      <DashboardContent />
    </AdminThemeProvider>
  );
}
