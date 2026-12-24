import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Hankan — Coursera HSK 1–6 ↔ JLPT N5–N4',
  description: 'Lộ trình Coursera HSK 1–6 đối chiếu JLPT N5–N4, thứ tự nét chữ Hán và ôn tập SRS.',
};

const themeInitScript = `try{var s=localStorage.getItem('color-scheme');if(s==='light'||s==='dark'){document.querySelector('meta[name="color-scheme"]').content=s;}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen">
        {children}
      </body>
    </html>
  );
}
