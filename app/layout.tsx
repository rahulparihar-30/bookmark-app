import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
    default: "Smart Bookmark - Organize Your Web",
    template: "%s | Smart Bookmark",
  },
  description: "The secure, real-time bookmark manager for professionals. Save, organize, and access your links from any device with Google Authentication.",
  keywords: ["bookmark manager", "link organizer", "productivity tool", "save links", "real-time bookmarks", "google login"],
  authors: [{ name: "Smart Bookmark Team" }],
  creator: "Smart Bookmark",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://smart-bookmark.vercel.app",
    title: "Smart Bookmark - Organize Your Web",
    description: "The secure, real-time bookmark manager for professionals. Save, organize, and access your links from any device.",
    siteName: "Smart Bookmark",
  },
  twitter: {
    card: "summary_large_image",
    title: "Smart Bookmark - Organize Your Web",
    description: "The secure, real-time bookmark manager. Save and access links instantly.",
    creator: "@smartbookmark",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
