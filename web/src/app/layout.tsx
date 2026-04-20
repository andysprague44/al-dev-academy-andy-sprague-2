import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { BottomNav } from "@/components/BottomNav";
import { TopBar } from "@/components/TopBar";
import { meApi } from "@/lib/api";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Neighborly Kids",
  description: "A local marketplace for buying and selling gently-used kids gear.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Neighborly Kids" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1f6f43",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const currentUser = await meApi();

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background text-foreground">
        <div className="mx-auto flex min-h-[100dvh] w-full max-w-3xl flex-col">
          <TopBar currentUser={currentUser} />
          <main className="flex-1 px-4 pb-24 pt-4 sm:px-6 md:pb-8">{children}</main>
          <BottomNav currentUser={currentUser} />
        </div>
      </body>
    </html>
  );
}
