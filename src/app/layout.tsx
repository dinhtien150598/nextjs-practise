import type { Metadata, Viewport } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import { QueryProvider } from '@/components/providers/query-provider';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { Toaster } from '@/components/ui/sonner';
import { publicEnv } from '@/lib/env/public';

import './globals.css';

// next/font downloads + self-hosts at build time → zero layout shift,
// no external request to Google Fonts at runtime.
const fontSans = Inter({
  variable: '--font-sans',
  subsets: ['latin'],
});

const fontHeading = Playfair_Display({
  variable: '--font-heading',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.NEXT_PUBLIC_APP_URL),
  title: {
    default: 'NextJsPractise',
    template: '%s · NextJsPractise',
  },
  description:
    'Next.js 16 learning reference + production boilerplate — mọi feature có demo, docs tiếng Việt.',
  applicationName: 'NextJsPractise',
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    siteName: 'NextJsPractise',
  },
  robots: { index: true, follow: true },
};

/**
 * Viewport là export RIÊNG từ Next 14+ — gộp vào `metadata` sẽ bị type error.
 * themeColor theo scheme vì app có dark mode (next-themes class strategy).
 */
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
  colorScheme: 'light dark',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="vi"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${fontSans.variable} ${fontHeading.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <QueryProvider>
          <ThemeProvider>
            {children}
            <Toaster />
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
