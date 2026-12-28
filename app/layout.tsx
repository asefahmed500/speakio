import type { Metadata } from "next"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"

export const metadata: Metadata = {
  title: "Speakio — IELTS Prep & AI Band Scoring",
  description:
    "Practice with AI band scoring, a real exam-day engine and verifiable certificates.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth" className="scroll-smooth">
      <head>
        {/* esbuild's __name helper — harmless global for injected browser scripts. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "typeof window!=='undefined'&&(window.__name=window.__name||function(t,v){try{if(typeof t==='function'&&v){Object.defineProperty(t,'name',{value:v,configurable:true})}}catch(e){}return t});",
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-white font-sans text-foreground antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
