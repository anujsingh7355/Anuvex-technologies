import { connectDB } from '../lib/db';
import { getConfiguredAdminEmail, getInitialAdminPassword } from '../lib/env';
import { hashPassword } from '../lib/auth';
import { AdminUser } from '../models/AdminUser';

async function main() {
  const email = getConfiguredAdminEmail();
  const initialPassword = getInitialAdminPassword();

  if (!initialPassword) {
    console.error(
      'ERROR: ADMIN_INITIAL_PASSWORD must be set (minimum 8 characters) in your environment (.env.local).'
    );
    process.exit(1);
  }

  await connectDB();

  const existing = await AdminUser.findOne({ email });
  if (existing) {
    console.log(`Admin account already initialized for ${email}. No changes made.`);
    process.exit(0);
  }

  const passwordHash = await hashPassword(initialPassword);
  await AdminUser.create({
    email,
    name: 'Anuj Singh',
    role: 'super_admin',
    passwordHash,
  });

  console.log(`Initialized admin account for ${email}.`);
  process.exit(0);
}

main().catch((err) => {
  console.error('Failed to initialize admin:', err);
  process.exit(1);
});
