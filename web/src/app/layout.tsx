import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Infinity Gym — Strength, Conditioning & Member Portal',
  description:
    'Train hard at Infinity Gym. Modern equipment, professional coaching, flexible memberships, and smart QR check-in.',
  icons: {
    icon: '/infinity-logo.png',
    shortcut: '/infinity-logo.png',
    apple: '/infinity-logo.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Mulish:wght@400;500;600;700&family=Oswald:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-full flex flex-col bg-white font-sans text-slate-900">
        {children}
      </body>
    </html>
  );
}
