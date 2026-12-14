import { getConfiguredAdminEmail, getInitialAdminPassword, isDatabaseConfigured } from '../lib/env';
import { hashPassword } from '../lib/auth';
import { findAdminByEmailRepo, updateAdminUserRepo } from '../lib/repo';

async function main() {
  if (!isDatabaseConfigured()) {
    console.error('ERROR: Set MONGODB_URI or DATABASE_URL in .env.local.');
    process.exit(1);
  }

  const email = getConfiguredAdminEmail();
  const newPassword = getInitialAdminPassword();

  if (!newPassword) {
    console.error(
      'ERROR: Set ADMIN_INITIAL_PASSWORD (min 8 chars) in .env.local before running reset-admin.'
    );
    process.exit(1);
  }

  const admin = await findAdminByEmailRepo(email);
  if (!admin) {
    console.error(`No admin user found for ${email}. Run npm run init-admin first.`);
    process.exit(1);
  }

  await updateAdminUserRepo(admin._id, {
    passwordHash: await hashPassword(newPassword),
    failedLoginAttempts: 0,
    lockUntil: null,
    passwordResetTokenHash: null,
    passwordResetExpires: null,
  });

  console.log(`Password reset successfully for ${email}.`);
  process.exit(0);
}

main().catch((err) => {
  console.error('Failed to reset admin password:', err);
  process.exit(1);
});
