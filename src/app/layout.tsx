import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Business OS',
  description: 'One connected place to run the business.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body className="bg-bg text-text font-sans antialiased">{children}</body>
    </html>
  );
}
