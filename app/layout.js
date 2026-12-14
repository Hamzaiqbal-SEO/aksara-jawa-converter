import './globals.css';
export const metadata = {
  title: 'Aksara Jawa Translate Online — Translate Latin ke Aksara Jawa (Hanacaraka)',
  description: 'Konverter aksara Jawa online gratis: ubah tulisan Latin menjadi aksara Jawa (Hanacaraka) dan sebaliknya, lengkap dengan pasangan, sandhangan, aksara murda, angka Jawa, keyboard virtual, salin teks, dan unduh PNG.',
  keywords: ['aksara jawa','translate aksara jawa','aksara jawa translate','konverter aksara jawa','hanacaraka','latin ke aksara jawa'],
  openGraph: { title: 'Translate Aksara Jawa Online', description: 'Konverter Latin ke aksara Jawa (Hanacaraka) dan sebaliknya, gratis dan real-time.', type: 'website', locale: 'id_ID' },
};
export default function RootLayout({ children }) {
  return (<html lang="id"><head>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
    <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Javanese:wght@400;600&family=Noto+Sans+Sundanese:wght@400;600&family=Noto+Sans+Balinese:wght@400;600&family=Plus+Jakarta+Sans:wght@400;600;800&display=swap" rel="stylesheet" />
  </head><body>{children}</body></html>);
}
