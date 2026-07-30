import { useState, useEffect } from 'react';
import { supabase } from '../../../../lib/supabase';

interface User {
  id: string;
  email: string;
  role: string;
  branch_id: string | null;
  branch_name?: string;
  created_at: string;
  branches?: Array<{ id: string; name: string }>;
  auth_user_id?: string;
}

interface Branch {
  id: string;
  name: string;
}

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [resettingPassword, setResettingPassword] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'staff' as 'admin' | 'staff',
    branch_ids: [] as string[]
  });

  useEffect(() => {
    fetchBranches();
    fetchUsers();
  }, []);

  const fetchBranches = async () => {
    try {
      const { data, error } = await supabase
        .from('branches')
        .select('id, name')
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      setBranches(data || []);
    } catch (error) {
      console.error('Error fetching branches:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      // Lấy danh sách users
      const { data: usersData, error: usersError } = await supabase
        .from('admin_users')
        .select('*')
        .order('created_at', { ascending: false });

      if (usersError) throw usersError;

      // Lấy danh sách chi nhánh cho từng user
      const usersWithBranches = await Promise.all(
        (usersData || []).map(async (user) => {
          const { data: userBranches, error: branchError } = await supabase
            .from('user_branches')
            .select(`
              branch_id,
              branches:branch_id (
                id,
                name
              )
            `)
            .eq('user_id', user.id);

          if (branchError) {
            console.error('Error fetching user branches:', branchError);
            return { ...user, branches: [] };
          }

          const branchList = (userBranches || [])
            .map(ub => ub.branches)
            .filter(b => b !== null);

          return {
            ...user,
            branches: branchList,
            branch_name: branchList.length > 0 
              ? branchList.map(b => b.name).join(', ')
              : 'Tất cả chi nhánh'
          };
        })
      );

      setUsers(usersWithBranches);
    } catch (error) {
      console.error('Error fetching users:', error);
      showMessage('error', 'Không thể tải danh sách người dùng');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const handleResetPassword = async (user: User) => {
    const newPassword = prompt(`Nhập mật khẩu mới cho ${user.email}:`);
    
    if (!newPassword || newPassword.trim() === '') {
      showMessage('error', 'Mật khẩu không được để trống');
      return;
    }

    if (newPassword.length < 6) {
      showMessage('error', 'Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }

    setResettingPassword(user.id);

    try {
      console.log('🔐 Bắt đầu reset mật khẩu cho:', user.email);
      console.log('🔐 Mật khẩu mới:', newPassword);

      // Cập nhật password trong Supabase Auth nếu có auth_user_id
      if (user.auth_user_id) {
        console.log('📝 Cập nhật Supabase Auth...');
        const { error: authError } = await supabase.auth.admin.updateUserById(
          user.auth_user_id,
          { password: newPassword }
        );

        if (authError) {
          console.error('❌ Auth update error:', authError);
          throw new Error('Không thể cập nhật mật khẩu trong Auth: ' + authError.message);
        }
        console.log('✅ Đã cập nhật Supabase Auth');
      }

      // Cập nhật password_hash trong database
      console.log('📝 Cập nhật password_hash trong database...');
      const { error: dbError } = await supabase
        .from('admin_users')
        .update({ password_hash: newPassword })
        .eq('id', user.id);

      if (dbError) {
        console.error('❌ Database update error:', dbError);
        throw dbError;
      }

      console.log('✅ Đã cập nhật database');
      console.log('✅ RESET MẬT KHẨU THÀNH CÔNG!');
      console.log('✅ Email:', user.email);
      console.log('✅ Mật khẩu mới:', newPassword);

      showMessage('success', `✅ Reset mật khẩu thành công!\n\nEmail: ${user.email}\nMật khẩu mới: ${newPassword}`);
    } catch (error: any) {
      console.error('❌ Error resetting password:', error);
      showMessage('error', error.message || 'Không thể reset mật khẩu');
    } finally {
      setResettingPassword(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Chuẩn bị dữ liệu cơ bản
      const baseData: any = {
        email: formData.email,
        role: formData.role,
        branch_id: null
      };

      let userId: string;
      let authUserId: string | null = null;

      if (editingUser) {
        // Cập nhật user
        if (formData.password && formData.password.trim() !== '') {
          console.log('🔐 Đang cập nhật mật khẩu cho:', formData.email);
          console.log('🔐 Mật khẩu mới:', formData.password);
          
          // Cập nhật password trong Auth nếu có auth_user_id
          if (editingUser.auth_user_id) {
            console.log('📝 Cập nhật Supabase Auth...');
            const { error: authError } = await supabase.auth.admin.updateUserById(
              editingUser.auth_user_id,
              { password: formData.password }
            );

            if (authError) {
              console.error('❌ Auth update error:', authError);
              throw new Error('Không thể cập nhật mật khẩu trong Auth: ' + authError.message);
            }
            console.log('✅ Đã cập nhật Supabase Auth');
          }

          // QUAN TRỌNG: Cập nhật password_hash trong database để đăng nhập
          baseData.password_hash = formData.password;
          console.log('📝 Sẽ cập nhật password_hash trong database:', formData.password);
        }

        console.log('📝 Dữ liệu cập nhật:', baseData);
        
        const { error, data: updatedUser } = await supabase
          .from('admin_users')
          .update(baseData)
          .eq('id', editingUser.id)
          .select()
          .single();

        if (error) {
          console.error('❌ Update error:', error);
          throw error;
        }
        
        console.log('✅ Đã cập nhật database:', updatedUser);
        userId = editingUser.id;
        authUserId = editingUser.auth_user_id || null;
        
        // Hiển thị thông báo rõ ràng hơn
        if (formData.password && formData.password.trim() !== '') {
          console.log('✅ ĐÃ CẬP NHẬT MẬT KHẨU MỚI THÀNH CÔNG!');
          console.log('✅ Email:', formData.email);
          console.log('✅ Mật khẩu mới:', formData.password);
          showMessage('success', `✅ Cập nhật mật khẩu thành công!\n\nEmail: ${formData.email}\nMật khẩu mới: ${formData.password}\n\nBạn có thể đăng nhập ngay bây giờ!`);
        } else {
          showMessage('success', 'Cập nhật người dùng thành công!');
        }
      } else {
        // Tạo mới user
        if (!formData.password || formData.password.trim() === '') {
          showMessage('error', 'Vui lòng nhập mật khẩu cho người dùng mới');
          setLoading(false);
          return;
        }

        // Tạo user trực tiếp trong database, không dùng Auth
        console.log('📝 Tạo user mới trong database...');
        baseData.password_hash = formData.password;

        const { data: newUser, error } = await supabase
          .from('admin_users')
          .insert([baseData])
          .select()
          .single();

        if (error) {
          console.error('Insert error:', error);
          throw error;
        }
        
        userId = newUser.id;
        console.log('✅ Đã tạo user mới:', newUser);
        showMessage('success', `✅ Thêm người dùng mới thành công!\n\nEmail: ${formData.email}\nMật khẩu: ${formData.password}`);
      }

      // Cập nhật chi nhánh
      await supabase
        .from('user_branches')
        .delete()
        .eq('user_id', userId);

      if (formData.branch_ids.length > 0) {
        const userBranchesData = formData.branch_ids.map(branchId => ({
          user_id: userId,
          branch_id: branchId
        }));

        const { error: branchError } = await supabase
          .from('user_branches')
          .insert(userBranchesData);

        if (branchError) {
          console.error('Branch assignment error:', branchError);
          throw branchError;
        }
      }

      resetForm();
      fetchUsers();
    } catch (error: any) {
      console.error('Error saving user:', error);
      showMessage('error', error.message || 'Có lỗi xảy ra khi lưu người dùng');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (user: User) => {
    setEditingUser(user);
    
    const { data: userBranches } = await supabase
      .from('user_branches')
      .select('branch_id')
      .eq('user_id', user.id);

    const branchIds = (userBranches || []).map(ub => ub.branch_id);

    setFormData({
      email: user.email,
      password: '',
      role: user.role as 'admin' | 'staff',
      branch_ids: branchIds
    });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa người dùng này?')) return;

    try {
      // Lấy thông tin user để xóa Auth
      const { data: user } = await supabase
        .from('admin_users')
        .select('auth_user_id')
        .eq('id', id)
        .single();

      // Xóa user trong Auth nếu có
      if (user?.auth_user_id) {
        const { error: authError } = await supabase.auth.admin.deleteUser(user.auth_user_id);
        if (authError) {
          console.error('Auth delete error:', authError);
        }
      }

      // Xóa user trong database
      const { error } = await supabase
        .from('admin_users')
        .delete()
        .eq('id', id);

      if (error) throw error;
      showMessage('success', 'Xóa người dùng thành công!');
      fetchUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
      showMessage('error', 'Không thể xóa người dùng');
    }
  };

  const resetForm = () => {
    setFormData({
      email: '',
      password: '',
      role: 'staff',
      branch_ids: []
    });
    setEditingUser(null);
    setShowForm(false);
  };

  const toggleBranch = (branchId: string) => {
    setFormData(prev => ({
      ...prev,
      branch_ids: prev.branch_ids.includes(branchId)
        ? prev.branch_ids.filter(id => id !== branchId)
        : [...prev.branch_ids, branchId]
    }));
  };

  const selectAllBranches = () => {
    setFormData(prev => ({
      ...prev,
      branch_ids: branches.map(b => b.id)
    }));
  };

  const clearAllBranches = () => {
    setFormData(prev => ({
      ...prev,
      branch_ids: []
    }));
  };

  if (loading && users.length === 0) {
    return <div className="text-center py-8 text-zinc-300 font-medium">Đang tải...</div>;
  }

  return (
    <div className="space-y-6">
      {message && (
        <div className={`p-4 rounded-lg font-semibold ${message.type === 'success' ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' : 'bg-red-500/100/10 border border-red-500/20 text-red-400'}`}>
          {message.text}
        </div>
      )}

      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-zinc-100">Quản lý Người dùng</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors whitespace-nowrap cursor-pointer"
        >
          {showForm ? 'Đóng' : '+ Thêm Người dùng'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-[#18181B] p-6 rounded-lg border border-zinc-800 space-y-4">
          <h3 className="text-lg font-bold text-zinc-100 mb-4">
            {editingUser ? 'Chỉnh sửa Người dùng' : 'Thêm Người dùng Mới'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-zinc-100 mb-2">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2 border border-zinc-700 rounded-lg focus:ring-2 focus:ring-red-500/40 focus:border-red-500/40 text-zinc-100 font-medium"
                required
                disabled={!!editingUser}
              />
              {editingUser && (
                <p className="text-xs text-zinc-400 mt-1 font-medium">Email không thể thay đổi</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-zinc-100 mb-2">
                Mật khẩu {!editingUser && <span className="text-red-500">*</span>}
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-4 py-2 border border-zinc-700 rounded-lg focus:ring-2 focus:ring-red-500/40 focus:border-red-500/40 text-zinc-100 font-medium"
                required={!editingUser}
                placeholder={editingUser ? 'Để trống nếu không đổi mật khẩu' : ''}
              />
              {editingUser && (
                <p className="text-xs text-zinc-400 mt-1 font-medium">Để trống nếu không muốn thay đổi mật khẩu</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-zinc-100 mb-2">
                Vai trò <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value as 'admin' | 'staff' })}
                className="w-full px-4 py-2 border border-zinc-700 rounded-lg focus:ring-2 focus:ring-red-500/40 focus:border-red-500/40 text-zinc-100 font-medium cursor-pointer"
                required
              >
                <option value="admin">Quản trị viên</option>
                <option value="staff">Nhân viên</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="block text-sm font-semibold text-zinc-100">
                Chi nhánh quản lý
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={selectAllBranches}
                  className="text-xs px-3 py-1 bg-red-500/100/10 text-red-400 font-semibold rounded hover:bg-teal-100 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Chọn tất cả
                </button>
                <button
                  type="button"
                  onClick={clearAllBranches}
                  className="text-xs px-3 py-1 bg-zinc-800 text-zinc-300 font-semibold rounded hover:bg-zinc-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Bỏ chọn
                </button>
              </div>
            </div>
            
            <div className="border border-zinc-700 rounded-lg p-4 max-h-60 overflow-y-auto">
              {branches.length === 0 ? (
                <p className="text-sm text-zinc-500 font-medium text-center py-4">Chưa có chi nhánh nào</p>
              ) : (
                <div className="space-y-2">
                  {branches.map((branch) => (
                    <label
                      key={branch.id}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-zinc-900 cursor-pointer transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={formData.branch_ids.includes(branch.id)}
                        onChange={() => toggleBranch(branch.id)}
                        className="w-4 h-4 text-red-400 border-zinc-700 rounded focus:ring-red-500/40 cursor-pointer"
                      />
                      <span className="text-sm font-semibold text-zinc-100">{branch.name}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
            
            <p className="text-xs text-zinc-400 mt-2 font-medium">
              {formData.branch_ids.length === 0 
                ? 'Không chọn chi nhánh = Quản lý tất cả chi nhánh (chỉ dành cho Admin)'
                : `Đã chọn ${formData.branch_ids.length} chi nhánh`
              }
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              {loading ? 'Đang lưu...' : editingUser ? 'Cập nhật' : 'Thêm mới'}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="px-6 py-2 bg-zinc-800 text-zinc-100 font-semibold rounded-lg hover:bg-zinc-700 transition-colors whitespace-nowrap cursor-pointer"
            >
              Hủy
            </button>
          </div>
        </form>
      )}

      <div className="bg-[#18181B] rounded-lg border border-zinc-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-zinc-900">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  Vai trò
                </th>
                <th className="px-6 py-3 text-left text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  Chi nhánh quản lý
                </th>
                <th className="px-6 py-3 text-right text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody className="bg-[#18181B] divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-zinc-900">
                  <td className="px-6 py-4">
                    <div className="text-sm font-semibold text-zinc-100">{user.email}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                      user.role === 'admin'
                        ? 'bg-purple-500/15 text-purple-400'
                        : 'bg-blue-100 text-sky-400'
                    }`}>
                      {user.role === 'admin' ? 'Quản trị viên' : 'Nhân viên'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-zinc-100 font-semibold">
                      {user.branches && user.branches.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {user.branches.map((branch, index) => (
                            <span key={branch.id} className="inline-flex items-center px-2 py-1 rounded bg-red-500/100/10 text-red-400 text-xs font-semibold">
                              {branch.name}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-500">Tất cả chi nhánh</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-semibold">
                    <button
                      onClick={() => handleResetPassword(user)}
                      disabled={resettingPassword === user.id}
                      className="text-amber-400 hover:text-orange-900 mr-4 whitespace-nowrap cursor-pointer disabled:opacity-50"
                    >
                      {resettingPassword === user.id ? 'Đang reset...' : 'Reset MK'}
                    </button>
                    <button
                      onClick={() => handleEdit(user)}
                      className="text-red-400 hover:text-teal-900 mr-4 whitespace-nowrap cursor-pointer"
                    >
                      Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(user.id)}
                      className="text-red-600 hover:text-red-900 whitespace-nowrap cursor-pointer"
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
