import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AeroBot',
  description: 'Asistente T?cnico de Familiarizaci?n de Aeronaves',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
