// 📁 app/layout.tsx
import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import './globals.css'

export const metadata: Metadata = {
  title: 'Juguetería Feliz 🎈 | Juguetes mágicos y divertidos',
  description: 'Los mejores juguetes para llenar de sonrisas, magia y diversión las aventuras de tus pequeños.',
  keywords: ['juguetes', 'niños', 'niñas', 'juguetería', 'compras', 'diversión', 'facturas'],
  icons: {
    icon: '/favicon.ico',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body suppressHydrationWarning className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-1 bg-gray-50">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  )
}