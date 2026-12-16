import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { Navbar } from "@/components/navbar";
import { ThemeProvider } from "@/components/theme-provider";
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
  title: {
    default: "Azizul Hoque",
    template: "%s · Azizul Hoque",
  },
  description:
    "Software Development Engineer (SDE-1) at InMobi and IIT Madras graduate. Building scalable backend systems, full-stack platforms, and applied AI.",
  openGraph: {
    title: "Azizul Hoque",
    description:
      "SDE-1 at InMobi · System architecture, engineering writing, and live engineering log.",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--bg)] text-[var(--fg)]">
        <ThemeProvider>
          <Suspense fallback={<div className="h-14 border-b border-[var(--border)]" />}>
            <Navbar />
          </Suspense>
          <main className="flex-1">{children}</main>
        </ThemeProvider>
      </body>
    </html>
  );
}
