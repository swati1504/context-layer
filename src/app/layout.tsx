import type { Metadata } from "next";
import { Instrument_Sans, Newsreader } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Tracker from "@/components/Tracker";

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-sans" });
const serif = Newsreader({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-serif" });

export const metadata: Metadata = {
  metadataBase: new URL("https://context-layer-flame.vercel.app"),
  title: "Context Layer: understand the story, not just the headline",
  description: "Tech news, explained in plain words. Every claim is checked against the article.",
  openGraph: { title: "Context Layer: understand the story, not just the headline", description: "Tech news, explained in plain words. Every claim links to the passage it came from.", siteName: "Context Layer", type: "website", images: [{ url: "/api/og", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title: "Context Layer: understand the story, not just the headline", description: "Tech news, explained in plain words. Every claim links to the passage it came from.", images: ["/api/og"] },
};

const themeScript = `try{var t=localStorage.getItem('cl_theme');if(t!=='dark'&&t!=='light'){t='light'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='light'}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <Header />
        <Tracker />
        {children}
      </body>
    </html>
  );
}
