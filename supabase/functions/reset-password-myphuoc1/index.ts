import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Max-Age': '86400',
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { 
      status: 200,
      headers: corsHeaders 
    });
  }

  try {
    console.log('=== RESET PASSWORD FOR MYPHUOC1 START ===');

    const email = 'myphuoc1@gmail.com';
    const newPassword = '123456';

    // Get Supabase credentials
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing Supabase credentials');
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    // Step 1: Get user by email
    console.log('Step 1: Getting user by email...');
    const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();
    
    if (listError) {
      console.error('Error listing users:', listError);
      throw listError;
    }

    const user = users.find(u => u.email === email);
    
    if (!user) {
      throw new Error(`User ${email} not found in Auth`);
    }

    console.log('✅ User found:', user.id);

    // Step 2: Update password in Supabase Auth
    console.log('Step 2: Updating password in Supabase Auth...');
    const { data: updateData, error: updateError } = await supabase.auth.admin.updateUserById(
      user.id,
      { password: newPassword }
    );

    if (updateError) {
      console.error('Error updating Auth password:', updateError);
      throw updateError;
    }

    console.log('✅ Auth password updated successfully');

    // Step 3: Update password_hash in database
    console.log('Step 3: Updating password_hash in database...');
    const { error: dbError } = await supabase
      .from('admin_users')
      .update({ password_hash: newPassword })
      .eq('email', email);

    if (dbError) {
      console.error('Error updating database:', dbError);
      throw dbError;
    }

    console.log('✅ Database password_hash updated successfully');

    // Step 4: Verify the update
    console.log('Step 4: Verifying update...');
    const { data: verifyData, error: verifyError } = await supabase
      .from('admin_users')
      .select('email, password_hash')
      .eq('email', email)
      .single();

    if (verifyError) {
      console.error('Error verifying:', verifyError);
    } else {
      console.log('✅ Verification result:', verifyData);
    }

    console.log('=== RESET PASSWORD COMPLETED ===');

    return new Response(
      JSON.stringify({ 
        success: true,
        message: `Đã reset mật khẩu thành công cho ${email}`,
        newPassword: newPassword,
        details: {
          authUpdated: true,
          databaseUpdated: true,
          verifiedPasswordHash: verifyData?.password_hash
        }
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('=== ERROR ===');
    console.error('Error:', error);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error?.message || 'Unknown error',
        details: error
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});