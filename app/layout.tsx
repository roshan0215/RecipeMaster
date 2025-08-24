import './globals.css'
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'RecipeMaster MVP',
  description: 'AI-powered recipe discovery and cooking assistant',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} text-gray-900 bg-white`}>
        {children}
      </body>
    </html>
  )
}
