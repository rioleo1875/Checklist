import type { Metadata } from "next";
import { Khand, Hind } from "next/font/google";
import "./globals.css";

const display = Khand({ subsets: ["latin"], weight: ["700"], variable: "--font-display" });
const body = Hind({ subsets: ["latin"], weight: ["400"], variable: "--font-body" });

export const metadata: Metadata = { title: "checklist", description: "Track every application in one place." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
