import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { Header } from "@/components/Header";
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
  title: "Idea Melting Pot",
  description: "No idea is too crazy.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-orange-50 text-gray-900">
        {/* Header + pages read the session (cookies), so they stream in Suspense. */}
        <Suspense fallback={<div className="h-14 border-b border-orange-200 bg-white" />}>
          <Header />
        </Suspense>
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
          <Suspense fallback={<p className="text-center text-gray-500">Loading…</p>}>
            {children}
          </Suspense>
        </main>
      </body>
    </html>
  );
}
