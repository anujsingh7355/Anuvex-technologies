import { getConfiguredAdminEmail, getInitialAdminPassword, isDatabaseConfigured } from '../lib/env';
import { ensureInitialAdmin } from '../lib/auth';

async function main() {
  if (!isDatabaseConfigured()) {
    console.error('ERROR: Set MONGODB_URI or DATABASE_URL in .env.local.');
    process.exit(1);
  }

  const email = getConfiguredAdminEmail();
  const initialPassword = getInitialAdminPassword();

  if (!initialPassword) {
    console.error(
      'ERROR: ADMIN_INITIAL_PASSWORD (or ADMIN_PASSWORD) must be set (min 8 chars) in .env.local.'
    );
    process.exit(1);
  }

  const admin = await ensureInitialAdmin();
  console.log(`Admin account ready for ${admin?.email || email}.`);
  process.exit(0);
}

main().catch((err) => {
  console.error('Failed to initialize admin:', err);
  process.exit(1);
});
