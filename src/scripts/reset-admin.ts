import { connectDB } from '../lib/db';
import { getConfiguredAdminEmail, getInitialAdminPassword } from '../lib/env';
import { hashPassword } from '../lib/auth';
import { AdminUser } from '../models/AdminUser';

/**
 * CLI emergency admin password reset:
 * Resets the configured admin account password to ADMIN_INITIAL_PASSWORD.
 */
async function main() {
  const email = getConfiguredAdminEmail();
  const newPassword = getInitialAdminPassword();

  if (!newPassword) {
    console.error(
      'ERROR: Set ADMIN_INITIAL_PASSWORD (min 8 chars) in .env.local before running reset-admin.'
    );
    process.exit(1);
  }

  await connectDB();

  const admin = await AdminUser.findOne({ email });
  if (!admin) {
    console.error(`No admin user found for ${email}. Run npm run init-admin first.`);
    process.exit(1);
  }

  admin.passwordHash = await hashPassword(newPassword);
  admin.failedLoginAttempts = 0;
  admin.lockUntil = null;
  admin.passwordResetTokenHash = null;
  admin.passwordResetExpires = null;
  await admin.save();

  console.log(`Password reset successfully for ${email}.`);
  process.exit(0);
}

main().catch((err) => {
  console.error('Failed to reset admin password:', err);
  process.exit(1);
});
