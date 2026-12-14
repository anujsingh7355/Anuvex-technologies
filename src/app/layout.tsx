import type { Metadata } from 'next';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/600.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import './globals.css';
import { ThemeProvider } from '@/components/layout/ThemeProvider';
import { ToastProvider } from '@/components/ui/toast';
import { getSiteUrl } from '@/lib/env';

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Anuvex Technologies | Building Digital Experiences That Grow Your Business',
    template: '%s | Anuvex Technologies',
  },
  description:
    'Anuvex Technologies builds modern business websites, e-commerce platforms, custom web applications, and structured student project documentation.',
  keywords: [
    'Anuvex Technologies',
    'Website Development',
    'E-commerce Website Development',
    'Custom Web Design',
    'Web Application Development',
    'Digital Solutions',
    'Student Mini Projects',
    'Anuj Singh',
  ],
  authors: [{ name: 'Anuj Singh' }],
  creator: 'Anuvex Technologies',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: siteUrl,
    siteName: 'Anuvex Technologies',
    title: 'Anuvex Technologies | Website Development & Digital Solutions',
    description:
      'Building Digital Experiences That Grow Your Business. Custom websites, e-commerce, web apps, and student project documentation.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Anuvex Technologies',
    description: 'Building Digital Experiences That Grow Your Business.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen font-sans">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <ToastProvider>{children}</ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
