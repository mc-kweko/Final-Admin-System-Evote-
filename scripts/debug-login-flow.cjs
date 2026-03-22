const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '..', '.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  envContent.split(/\r?\n/).forEach((line) => {
    const match = line.match(/^([^=:#]+)=(.*)$/);
    if (match) process.env[match[1].trim()] = match[2].trim();
  });
}
const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

async function main() {
  const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

  const { data: user, error: userErr } = await s
    .from('users')
    .select('id,email,role,school_id,password_hash')
    .eq('email', 'admin@testschool.edu')
    .single();

  console.log('userErr:', userErr);
  if (!user) {
    console.log('No user found');
    return;
  }

  console.log('user:', { id: user.id, role: user.role, school_id: user.school_id });
  console.log('passwordOK:', await bcrypt.compare('admin123', user.password_hash));

  const tokenHash = crypto.randomBytes(48).toString('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const { error: sessionErr } = await s.from('sessions').insert({
    user_id: user.id,
    token_hash: tokenHash,
    ip_address: '127.0.0.1',
    user_agent: 'debug-script',
    expires_at: expiresAt,
  });
  console.log('sessionErr:', sessionErr);

  const { error: auditErr } = await s.from('audit_logs').insert({
    user_id: user.id,
    school_id: user.school_id,
    action: 'LOGIN',
    ip_address: '127.0.0.1',
    details: { success: true, source: 'debug-script' },
  });
  console.log('auditErr:', auditErr);
}

main().catch((e) => {
  console.error('fatal:', e);
  process.exit(1);
});
