const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');

const supabaseUrl = 'https://wfzwcndsmnwjzqjtckma.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndmendjbmRzbW53anpxanRja21hIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NDE2NjA2NywiZXhwIjoyMDg5NzQyMDY3fQ.AJaidBzjVEuDgXLu-VRkuoOZqMAsv27WysXKCLT2nTU';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testLogin() {
  try {
    console.log('Testing login with admin@testschool.edu / admin123\n');

    // Try to get the user
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id, email, role, school_id, password_hash')
      .eq('email', 'admin@testschool.edu')
      .single();

    if (userError) {
      console.error('Error fetching user:', userError);
      return;
    }

    if (!user) {
      console.error('User not found!');
      return;
    }

    console.log('✓ User found:');
    console.log('  ID:', user.id);
    console.log('  Email:', user.email);
    console.log('  Role:', user.role);
    console.log('  School ID:', user.school_id);

    // Test password verification
    const isValidPassword = await bcrypt.compare('admin123', user.password_hash);
    console.log('\n✓ Password verification:', isValidPassword ? 'VALID' : 'INVALID');

    if (isValidPassword) {
      // Try to create a session
      const crypto = require('crypto');
      const tokenHash = crypto.randomBytes(48).toString('hex');
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

      const { error: sessionError } = await supabase
        .from('sessions')
        .insert({
          user_id: user.id,
          token_hash: tokenHash,
          ip_address: 'test',
          user_agent: 'test',
          expires_at: expiresAt,
        });

      if (sessionError) {
        console.error('\n✗ Session creation error:', sessionError);
      } else {
        console.log('\n✓ Session created successfully');
      }
    }

  } catch (error) {
    console.error('Test error:', error.message);
  }
}

testLogin();
