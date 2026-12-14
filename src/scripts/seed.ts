import { connectDB } from '../lib/db';
import { ensureDefaultContentSeeded } from '../lib/data';
import { ensureInitialAdmin } from '../lib/auth';

async function main() {
  await connectDB();
  await ensureDefaultContentSeeded();
  const admin = await ensureInitialAdmin();

  console.log('Seed completed: Services, Demo Portfolio Projects, FAQs, and Website Settings.');
  if (admin) {
    console.log(`Admin user verified: ${admin.email}`);
  } else {
    console.log(
      'Note: Admin user was not created because ADMIN_INITIAL_PASSWORD is not set or an admin already exists.'
    );
  }
  process.exit(0);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
