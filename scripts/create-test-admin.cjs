const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');

const supabaseUrl = 'https://wfzwcndsmnwjzqjtckma.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndmendjbmRzbW53anpxanRja21hIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NDE2NjA2NywiZXhwIjoyMDg5NzQyMDY3fQ.AJaidBzjVEuDgXLu-VRkuoOZqMAsv27WysXKCLT2nTU';

const supabase = createClient(supabaseUrl, supabaseKey);

async function createTestAdmin() {
  try {
    console.log('Creating test school and admin account...\n');

    // Create test school
    const { data: school, error: schoolError } = await supabase
      .from('schools')
      .insert({
        name: 'Test School',
        school_email: 'admin@testschool.edu',
        slug: 'test-school-' + Date.now(),
        portal_live: false,
      })
      .select('id, name, slug')
      .single();

    if (schoolError) {
      console.error('Error creating school:', schoolError.message);
      return;
    }

    console.log('✓ School created:', school.name);
    console.log('  Slug:', school.slug);

    // Create admin user
    const passwordHash = await bcrypt.hash('admin123', 10);
    
    const { data: user, error: userError } = await supabase
      .from('users')
      .insert({
        email: 'admin@testschool.edu',
        password_hash: passwordHash,
        role: 'school_admin',
        school_id: school.id,
      })
      .select('id, email, role')
      .single();

    if (userError) {
      console.error('Error creating admin user:', userError.message);
      return;
    }

    console.log('\n✓ Admin account created!\n');
    console.log('Login credentials:');
    console.log('  Email:', user.email);
    console.log('  Password: admin123');
    console.log('\nYou can now login to the admin system!');

  } catch (error) {
    console.error('Setup error:', error.message);
  }
}

createTestAdmin();
