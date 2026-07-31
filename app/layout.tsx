import type { Metadata } from 'next';
import './globals.css';
import './(public)/careconnect.css';
import PageLoader from '@/components/PageLoader';

export const metadata: Metadata = {
  title: 'CareConnect — Clinic Appointment System',
  description: 'Modern clinic appointment management for patients and healthcare professionals.',
  icons: {
    icon: '/careconnect.png',
    shortcut: '/careconnect.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Newsreader:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full">
        <PageLoader />
        {children}
      </body>
    </html>
  );
}
