import Link from 'next/link';
import { Mail, MapPin, Clock, Github, Linkedin, Instagram, Twitter } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { WebsiteSettingsDTO } from '@/lib/defaults';

export function Footer({ settings }: { settings: WebsiteSettingsDTO }) {
  const year = new Date().getFullYear();

  const socialItems = [
    { href: settings.socialLinks.github, label: 'GitHub', icon: Github },
    { href: settings.socialLinks.linkedin, label: 'LinkedIn', icon: Linkedin },
    { href: settings.socialLinks.instagram, label: 'Instagram', icon: Instagram },
    { href: settings.socialLinks.twitter, label: 'Twitter / X', icon: Twitter },
  ].filter((item) => item.href && item.href.trim().length > 0);

  return (
    <footer className="border-t border-border/80 bg-card/40">
      <div className="container py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Logo companyName={settings.companyName} showTagline />
            <p className="text-sm leading-relaxed text-muted-foreground">
              {settings.footer.description || settings.tagline}
            </p>
            {socialItems.length > 0 && (
              <div className="flex items-center gap-2 pt-1">
                {socialItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.label}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-secondary/40 text-muted-foreground transition hover:border-blue-500/40 hover:text-foreground"
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-foreground">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/" className="hover:text-foreground transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-foreground transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-foreground transition-colors">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/portfolio" className="hover:text-foreground transition-colors">
                  Portfolio
                </Link>
              </li>
              <li>
                <Link href="/student-services" className="hover:text-foreground transition-colors">
                  Student Services
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-foreground transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-foreground">
              Legal & Support
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/faq" className="hover:text-foreground transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-foreground transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-foreground transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-foreground transition-colors">
                  Refund &amp; Cancellation Policy
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-foreground transition-colors">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-foreground">
              Contact Details
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" aria-hidden="true" />
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="break-all hover:text-foreground transition-colors"
                >
                  {settings.contactEmail}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" aria-hidden="true" />
                <span>{settings.location}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" aria-hidden="true" />
                <span>{settings.businessHours}</span>
              </li>
            </ul>
          </div>
        </div>

        {settings.footer.disclaimerText && (
          <div className="mt-10 rounded-xl border border-border/70 bg-secondary/30 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
            {settings.footer.disclaimerText}
          </div>
        )}

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-border/60 pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>
            &copy; {year} {settings.footer.copyrightText || `${settings.companyName}. All rights reserved.`}
          </p>
          <p>
            Founded by {settings.founderName} &middot; {settings.tagline}
          </p>
        </div>
      </div>
    </footer>
  );
}
