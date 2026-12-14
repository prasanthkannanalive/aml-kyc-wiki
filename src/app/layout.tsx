import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import AnnouncementBar from "@/components/AnnouncementBar";
import Footer from "@/components/Footer";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import PageViewBeacon from "@/components/PageViewBeacon";
import RefCapture from "@/components/RefCapture";

import AuthNudgeGate from "@/components/AuthNudgeGate";
import FeedbackWidget from "@/components/FeedbackWidget";
import PageNotes from "@/components/PageNotes";
import ProExpiryBanner from "@/components/ProExpiryBanner";
import ChapterAudio from "@/components/ChapterAudio";
import { jsonLdScript } from "@/lib/jsonld";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://amlkyc.wiki";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "AML/KYC Wiki — Financial Crime Operations Knowledge Base",
    template: "%s | AML/KYC Wiki",
  },
  description:
    "The knowledge base for AML, KYC and financial-crime operations: courses on fraud prevention, sanctions screening, counter-terrorist financing and financial intelligence.",
  openGraph: {
    title: "AML/KYC Wiki — Financial Crime Operations Knowledge Base",
    description:
      "Courses, frameworks and field guides for AML, KYC and financial-crime operations analysts.",
    type: "website",
    siteName: "AML/KYC Wiki",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "AML/KYC Wiki — Financial Crime Operations Knowledge Base",
    description:
      "Courses, frameworks and field guides for AML, KYC and financial-crime operations analysts.",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "AML/KYC Wiki",
  },
  icons: {
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0c0c0e" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col bg-background text-ink">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdScript({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": `${siteUrl}/#org`,
                  name: "AML/KYC Wiki",
                  url: siteUrl,
                  logo: `${siteUrl}/icons/icon-512.png`,
                },
                {
                  "@type": "WebSite",
                  "@id": `${siteUrl}/#website`,
                  url: siteUrl,
                  name: "AML/KYC Wiki",
                  publisher: { "@id": `${siteUrl}/#org` },
                  potentialAction: {
                    "@type": "SearchAction",
                    target: {
                      "@type": "EntryPoint",
                      urlTemplate: `${siteUrl}/search?q={search_term_string}`,
                    },
                    "query-input": "required name=search_term_string",
                  },
                },
                {
                  "@type": "SiteNavigationElement",
                  "@id": `${siteUrl}/#nav`,
                  name: "Main navigation",
                  hasPart: [
                    { "@type": "SiteNavigationElement", name: "Courses", url: `${siteUrl}/courses` },
                    { "@type": "SiteNavigationElement", name: "Certification tracks", url: `${siteUrl}/paths` },
                    { "@type": "SiteNavigationElement", name: "Practice labs", url: `${siteUrl}/labs` },
                    { "@type": "SiteNavigationElement", name: "Cert mocks", url: `${siteUrl}/cert-mocks` },
                    { "@type": "SiteNavigationElement", name: "Careers", url: `${siteUrl}/careers` },
                    { "@type": "SiteNavigationElement", name: "Pricing", url: `${siteUrl}/pricing` },
                  ],
                },
              ],
            }),
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('theme');document.documentElement.classList.toggle('dark',t?t==='dark':true)}catch(e){}",
          }}
        />
        <div data-chrome="top">
          <Header />
          <AnnouncementBar />
          <ProExpiryBanner />
        </div>
        <main className="flex-1">{children}</main>
        <div data-chrome="bottom">
          <Footer />
          <AuthNudgeGate />
          <PageNotes />
          <FeedbackWidget />
        </div>
        <ServiceWorkerRegister />
        <PageViewBeacon />
        <RefCapture />
        <ChapterAudio />
      </body>
    </html>
  );
}
