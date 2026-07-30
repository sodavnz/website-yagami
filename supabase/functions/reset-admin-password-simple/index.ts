import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const email = 'myphuoc1@gmail.com';
    const newPassword = '123456';

    console.log('🔐 Bắt đầu reset mật khẩu cho:', email);

    // Bước 1: Lấy thông tin user từ database
    const { data: dbUser, error: dbError } = await supabase
      .from('admin_users')
      .select('*')
      .eq('email', email)
      .single();

    if (dbError || !dbUser) {
      throw new Error('Không tìm thấy user trong database');
    }

    console.log('✅ Tìm thấy user trong database:', dbUser.id);

    // Bước 2: Lấy auth_user_id từ Supabase Auth
    const { data: authUsers, error: authListError } = await supabase.auth.admin.listUsers();
    
    if (authListError) {
      throw new Error('Không thể lấy danh sách Auth users: ' + authListError.message);
    }

    const authUser = authUsers.users.find(u => u.email === email);
    
    if (!authUser) {
      throw new Error('Không tìm thấy user trong Supabase Auth');
    }

    console.log('✅ Tìm thấy user trong Auth:', authUser.id);

    // Bước 3: Cập nhật mật khẩu trong Supabase Auth
    const { error: updateAuthError } = await supabase.auth.admin.updateUserById(
      authUser.id,
      { password: newPassword }
    );

    if (updateAuthError) {
      throw new Error('Không thể cập nhật Auth password: ' + updateAuthError.message);
    }

    console.log('✅ Đã cập nhật mật khẩu trong Supabase Auth');

    // Bước 4: Cập nhật password_hash và auth_user_id trong database
    const { error: updateDbError } = await supabase
      .from('admin_users')
      .update({ 
        password_hash: newPassword,
        auth_user_id: authUser.id
      })
      .eq('email', email);

    if (updateDbError) {
      throw new Error('Không thể cập nhật database: ' + updateDbError.message);
    }

    console.log('✅ Đã cập nhật password_hash trong database');

    // Bước 5: Xác minh lại
    const { data: verifyUser } = await supabase
      .from('admin_users')
      .select('*')
      .eq('email', email)
      .single();

    console.log('✅ Xác minh user sau khi cập nhật:', verifyUser);

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Reset mật khẩu thành công!',
        email: email,
        newPassword: newPassword,
        userId: dbUser.id,
        authUserId: authUser.id,
        verification: {
          password_hash: verifyUser?.password_hash,
          auth_user_id: verifyUser?.auth_user_id
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error: any) {
    console.error('❌ Lỗi:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
