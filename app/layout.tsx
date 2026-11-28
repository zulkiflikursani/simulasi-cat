import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'CAT CPNS — Simulasi Ujian CPNS',
  description: 'Aplikasi latihan ujian CPNS dengan bank soal, simulasi, dan penilaian otomatis.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id" className="h-full">
      <body className={`${inter.variable} font-sans antialiased text-stone-800 bg-stone-50 min-h-full`}>
        {children}
      </body>
    </html>
  )
}