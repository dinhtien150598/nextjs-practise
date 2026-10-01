import type { Metadata } from 'next';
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
