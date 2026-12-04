import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz", "SOFT", "WONK"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Isaiah Ball: Fashion Creator & Model, Nashville TN",
  description:
    "Isaiah Ball is a Nashville based fashion creator, model, and creative partner, available for brand partnerships, modeling, and creative collaborations.",
  openGraph: {
    title: "Isaiah Ball: Fashion Creator & Model, Nashville TN",
    description:
      "Nashville based fashion creator, model, and creative partner.",
    url: SITE_URL,
    siteName: "Isaiah Ball",
    // Share image: src/app/opengraph-image.jpg (1200×630, picked up by Next).
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Isaiah Ball",
  url: SITE_URL,
  jobTitle: ["Fashion Creator", "Model", "Creative Partner"],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Nashville",
    addressRegion: "TN",
    addressCountry: "US",
  },
  sameAs: [
    "https://www.instagram.com/_.isaiahball/",
    "https://www.tiktok.com/@_isaiahball",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} h-full`}>
      <body className="bg-ink text-paper flex min-h-full flex-col font-sans antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
