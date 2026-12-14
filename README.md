# Anuvex Technologies

> **Building Digital Experiences That Grow Your Business.**

Full-stack agency website and secure MongoDB-backed admin panel for **Anuvex Technologies**, founded by **Anuj Singh**.

## Technology Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript
- **Styling & UI:** Tailwind CSS, Radix UI primitives (`shadcn/ui` style), Lucide Icons, Light & Dark theme support
- **Forms & Validation:** React Hook Form + Zod (client & server validation)
- **Backend & Database:** Next.js Route Handlers + MongoDB Atlas (Mongoose)
- **Authentication:** `bcryptjs` password hashing + `jose` signed HTTP-only `SameSite=Lax` cookies + rate limiting + persistent lockout
- **Deployment:** Vercel

## Key Features

### Public Website
- **Home (`/`):** Animated grid hero, services overview, featured portfolio showcases (clearly labelled Demo Projects), development process, why choose us, student services overview, FAQ accordion, and CTA.
- **About Us (`/about`):** Company introduction, mission, vision, founder profile featuring Anuj Singh, core values, and engineering approach.
- **Services (`/services`):** 10 business and student services with transparent deliverables and built-in per-service inquiry forms.
- **Portfolio (`/portfolio` & `/portfolio/[slug]`):** Category filtering, project detail pages, tech stack tags, optional Live & GitHub links, and clearly labelled demo showcases.
- **Student Services (`/student-services`):** Dedicated sections and request forms for mini-projects, documentation/reports, PowerPoint presentations, CV formatting, and learning web apps.
- **Contact (`/contact`):** Validated inquiry form stored in MongoDB with duplicate-submission protection, honeypot/timing anti-spam, and configurable WhatsApp contact button.
- **Legal & Support:** `/faq`, `/privacy-policy`, `/terms`, `/refund-policy`, custom 404, `sitemap.xml`, and `robots.txt`.

### Secure Admin Panel (`/admin`)
- **Authentication (`/admin/login`, `/admin/forgot-password`, `/admin/reset-password`):**
  - Credentials verified against MongoDB (`AdminUser`) with `bcryptjs` hashes.
  - Initial admin email configured via `ADMIN_EMAIL` (default `anujs58341@gmail.com`) and password read from `ADMIN_INITIAL_PASSWORD` (never hardcoded).
  - Rate limiting and account lockout after repeated failed attempts.
- **Dashboard Overview (`/admin`):** Real-time inquiry metrics, portfolio counts, service request breakdown, and recent activity.
- **Manage Inquiries (`/admin/inquiries`):** Search, filter by status/service, inspect full details, update statuses (`New`, `Contacted`, `In Discussion`, `Quoted`, `Converted`, `Closed`), add internal notes, open customer WhatsApp links, export CSV, and delete with confirmation.
- **Manage Portfolio (`/admin/portfolio`):** Full CRUD, direct image upload (stored in MongoDB `MediaAsset` for serverless compatibility) or preset/URL selection, publish/unpublish, featured & demo toggles.
- **Manage Services (`/admin/services`):** Full CRUD, enable/disable, starting price labels, homepage featured toggles.
- **Manage Website Content (`/admin/content`):** Edit homepage headings, About Us copy, FAQs CRUD, footer/social links, and SEO metadata.
- **Admin Settings (`/admin/settings`):** Change password, update permitted contact details & WhatsApp number, and view admin activity logs.

---

## Local Development Setup

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/<your-username>/anuvex-technologies.git
cd anuvex-technologies
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your private credentials:

```bash
cp .env.example .env.local
```

Required variables in `.env.local`:

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` locally, or your production Vercel URL |
| `MONGODB_URI` | MongoDB Atlas connection string (`mongodb+srv://...`) |
| `AUTH_SECRET` | Random 32+ character string (`openssl rand -base64 32`) |
| `ADMIN_EMAIL` | `anujs58341@gmail.com` |
| `ADMIN_INITIAL_PASSWORD` | Strong initial password (min 8 chars) for first-time admin setup |
| `ADMIN_RECOVERY_KEY` | Optional strong secret key for password recovery without SMTP |
| `WHATSAPP_NUMBER` | Optional business WhatsApp digits with country code (e.g. `91XXXXXXXXXX`) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Optional fallback WhatsApp number for unconfigured DB state |

> **Security Note:** Never commit `.env` or `.env.local` to GitHub.

### 3. MongoDB Atlas Setup

1. Create a free or dedicated cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write access to your database (e.g., `anuvex_technologies`).
3. Under **Network Access**, allow your local IP for development and `0.0.0.0/0` (or Vercel IP ranges) for serverless Vercel deployments.
4. Copy the Node.js connection string into `MONGODB_URI` in `.env.local`.

### 4. Initialize Admin Account & Seed Default Content

```bash
npm run seed
```

Or initialize only the admin account:

```bash
npm run init-admin
```

If you ever need to reset the admin password from the server CLI:

```bash
# Update ADMIN_INITIAL_PASSWORD in .env.local first, then run:
npm run reset-admin
```

### 5. Run Locally

```bash
npm run dev
```

Visit `http://localhost:3000` for the public website and `http://localhost:3000/admin/login` for the admin dashboard.

---

## Build & Quality Checks

```bash
npm run typecheck
npm run lint
npm run build
```

---

## GitHub Setup

```bash
git init
git add .
git commit -m "feat: initial Anuvex Technologies website and admin panel"
git branch -M main
git remote add origin https://github.com/<your-username>/anuvex-technologies.git
git push -u origin main
```

---

## Vercel Deployment

1. Push the `anuvex-technologies` repository to GitHub.
2. Import the repository in the [Vercel Dashboard](https://vercel.com/new).
3. Configure **Environment Variables** in Vercel Project Settings -> Environment Variables:
   - `NEXT_PUBLIC_SITE_URL` = `https://your-domain.vercel.app`
   - `MONGODB_URI` = your MongoDB Atlas SRV URI
   - `AUTH_SECRET` = strong random secret (`openssl rand -base64 32`)
   - `ADMIN_EMAIL` = `anujs58341@gmail.com`
   - `ADMIN_INITIAL_PASSWORD` = strong initial password
   - `ADMIN_RECOVERY_KEY` = strong recovery secret
   - Optional: `WHATSAPP_NUMBER`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
4. Deploy with default Next.js build settings (`npm run build`).
5. After deployment, navigate to `https://your-domain.vercel.app/admin/login` and sign in with `anujs58341@gmail.com` and your `ADMIN_INITIAL_PASSWORD` (the app initializes the admin account on first login if no admin exists yet, or run `npm run seed` against your production URI once).
6. Change your initial password inside `/admin/settings` or rotate `ADMIN_INITIAL_PASSWORD` afterward.
