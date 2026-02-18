import type { Metadata } from "next"
import { Inter, Space_Mono } from "next/font/google"
import { Toaster } from "sonner"
import "./globals.css"

const _inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const _spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
})

export const metadata: Metadata = {
  title: "Fairness Portal - Algorithmic Transparency",
  description:
    "View automated decisions, understand explanations, and submit appeals through the Algorithmic Fairness & Transparency Portal.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        {children}
        <Toaster position="bottom-right" richColors />
      </body>
    </html>
  )
}
