import { useState, useEffect } from 'react';
import { supabase } from '../../../lib/supabase';
import { useNavigate } from 'react-router-dom';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Đăng Nhập Admin - Yagami Rạch Sỏi';
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setLoading(true);

    try {
      console.log('=== BẮT ĐẦU ĐĂNG NHẬP ===');
      console.log('Email:', email);

      // Đăng nhập bằng Supabase Authentication
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      });

      console.log('Kết quả đăng nhập:', { data, error: signInError });

      if (signInError) {
        console.error('Lỗi đăng nhập:', signInError);
        throw signInError;
      }

      if (!data.user) {
        throw new Error('Không tìm thấy thông tin người dùng');
      }

      console.log('✅ Đăng nhập Supabase Auth thành công!');
      console.log('User ID:', data.user.id);
      console.log('Email:', data.user.email);

      // Kiểm tra user có trong bảng admin_users không
      const { data: adminUser, error: adminError } = await supabase
        .from('admin_users')
        .select('*')
        .eq('email', email.trim())
        .maybeSingle();

      console.log('Kiểm tra admin_users:', { adminUser, adminError });

      if (adminError) {
        console.error('Lỗi kiểm tra admin:', adminError);
        throw new Error('Lỗi kiểm tra quyền admin');
      }

      if (!adminUser) {
        console.error('User không có trong admin_users');
        // Đăng xuất khỏi Auth
        await supabase.auth.signOut();
        throw new Error('Tài khoản không có quyền truy cập Admin');
      }

      console.log('✅ Xác nhận quyền admin thành công!');

      // Cập nhật auth_user_id nếu chưa có
      if (!adminUser.auth_user_id || adminUser.auth_user_id !== data.user.id) {
        console.log('Đang cập nhật auth_user_id...');
        const { error: updateError } = await supabase
          .from('admin_users')
          .update({ auth_user_id: data.user.id })
          .eq('id', adminUser.id);

        if (updateError) {
          console.error('Lỗi cập nhật auth_user_id:', updateError);
        } else {
          console.log('✅ Đã cập nhật auth_user_id');
        }
      }

      // Chuyển hướng đến dashboard
      navigate('/admin/dashboard');
      
    } catch (err: unknown) {
      console.error('=== LỖI ĐĂNG NHẬP ===');
      console.error('Chi tiết lỗi:', err);
      
      let errorMessage = 'Đăng nhập thất bại';
      
      if (err && typeof err === 'object' && 'message' in err) {
        const errorObj = err as { message: string };
        if (errorObj.message.includes('Invalid login credentials')) {
          errorMessage = 'Email hoặc mật khẩu không đúng. Vui lòng kiểm tra lại.';
        } else if (errorObj.message.includes('Email not confirmed')) {
          errorMessage = 'Email chưa được xác nhận. Vui lòng xác nhận email trong Supabase Dashboard.';
        } else {
          errorMessage = errorObj.message;
        }
      }
      
      setMessage({ type: 'error', text: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F0F12] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-zinc-900/80 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-zinc-800">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-red-600 to-red-700 rounded-xl flex items-center justify-center mx-auto mb-4">
              <i className="ri-fire-fill text-3xl text-white"></i>
            </div>
            <h1 className="text-2xl font-bold text-zinc-100 mb-2">Yagami Admin</h1>
            <p className="text-zinc-500 text-sm">Đăng nhập để quản lý nội dung</p>
          </div>

          {message.text && (
            <div className={`mb-6 p-4 rounded-lg text-sm font-medium ${
              message.type === 'success' 
                ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' 
                : 'bg-red-500/10 border border-red-500/20 text-red-400'
            }`}>
              {message.text}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-zinc-400 text-sm font-medium mb-2">
                Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <i className="ri-mail-line text-zinc-600"></i>
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg pl-12 pr-4 py-3 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500/40 transition-colors"
                  placeholder="admin@example.com"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label className="block text-zinc-400 text-sm font-medium mb-2">
                Mật khẩu
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <i className="ri-lock-line text-zinc-600"></i>
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg pl-12 pr-4 py-3 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-500/40 transition-colors"
                  placeholder="••••••••"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <i className="ri-loader-4-line animate-spin mr-2"></i>
                  Đang đăng nhập...
                </span>
              ) : (
                <span className="flex items-center justify-center">
                  <i className="ri-login-box-line mr-2"></i>
                  Đăng nhập
                </span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
