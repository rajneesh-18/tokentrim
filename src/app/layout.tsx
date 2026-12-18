import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import Link from "next/link";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const font = Hanken_Grotesk({ subsets: ["latin"], display: "swap", variable: "--font" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}: find the waste in your LLM bill`, template: `%s | ${SITE_NAME}` },
  description: "Describe your LLM workload and see which cheaper models, caching, and batch pricing would cut your bill. Free, no login.",
  openGraph: { siteName: SITE_NAME, type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={font.variable}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="site-header wrap">
          <Link href="/" className="logo">{SITE_NAME}</Link>
          <span className="muted">Free, by Meterline</span>
        </header>
        <main id="main">{children}</main>
        <footer className="wrap site-footer muted">
          <p>Meterline is a fictional company created for a hiring assignment.</p>
        </footer>
      </body>
    </html>
  );
}
