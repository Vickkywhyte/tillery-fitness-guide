import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { BottomNav } from "@/components/bottom-nav";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Tillery Fitness Guide",
  description: "Your personal fitness companion — workouts, meals, and progress tracking.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Tillery Fit",
  },
  icons: {
    apple: "/icon-192.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#c95a3a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} font-[family-name:var(--font-geist-sans)] antialiased`}>
        <div className="flex min-h-screen flex-col">
          <header className="hidden sm:block">
            <BottomNav />
          </header>
          <main className="flex-1 sm:pb-0">
            <div className="mx-auto max-w-lg px-4 py-6 sm:max-w-2xl">
              {children}
            </div>
          </main>
          <div className="sm:hidden">
            <BottomNav />
          </div>
        </div>
      </body>
    </html>
  );
}
