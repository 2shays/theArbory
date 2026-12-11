import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'The Arborly',
  description: 'High-Level Market Intelligence from Reddit',
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" style={{ colorScheme: 'dark' }} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased" suppressHydrationWarning>
          <div
            role="status"
            className="sticky top-0 z-50 w-full border-b border-red-300 bg-red-700 px-4 py-3 text-center text-sm font-medium text-white shadow-sm md:px-8 md:text-base"
          >
            <span className="font-bold">Data updates have stopped:</span> Reddit ended access to its RSS feed on November 17, 2026. This tool’s data is a frozen snapshot from before that date and can no longer be updated.
          </div>
          <main>{children}</main>
        <Toaster />
      </body>
    </html>
  );
}
