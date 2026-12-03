import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Raphadent - Dental Clinic Management',
  description: 'Modern dental clinic management system',
  icons: {
    icon: [{ url: '/images/logo.png', type: 'image/png' }],
    shortcut: '/images/logo.png',
    apple: '/images/logo.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50">
        {children}
      </body>
    </html>
  );
}