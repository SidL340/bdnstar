import type { Metadata } from 'next';
import { Mukta, Noto_Sans_Devanagari } from 'next/font/google';
import './globals.css';

const mukta = Mukta({
  subsets: ['devanagari', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-mukta',
  display: 'swap',
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-noto-devanagari',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ब्राइट स्टार युवा क्लब | वृन्दावन नगरपालिका–१, रौतहट',
  description:
    'वृन्दावन नगरपालिका वडा नं. १, रौतहटमा स्थापित ब्राइट स्टार युवा क्लबको आधिकारिक वेब पोर्टल — सामाजिक सेवा, शिक्षा, स्वास्थ्य, खेलकुद र डिजिटल सदस्यता सेवा।',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ne"
      className={`${mukta.variable} ${notoDevanagari.variable}`}
    >
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
