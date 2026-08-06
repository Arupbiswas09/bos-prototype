import type { Metadata } from 'next';

import { fontVariables } from '@/lib/fonts';
import './globals.css';

export const metadata: Metadata = {
  title: 'Business OS',
  description: 'One connected place to run the business.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={fontVariables} style={{ colorScheme: 'light' }}>
      <body>{children}</body>
    </html>
  );
}
