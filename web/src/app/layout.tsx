import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Infinity Gym — CRM & Member Portal',
  description: 'Manage gym memberships, UPI payments, trainers, leads, workout plans, and daily entries.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-white font-sans text-slate-900">
        {children}
      </body>
    </html>
  );
}
