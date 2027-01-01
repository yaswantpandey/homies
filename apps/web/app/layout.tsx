import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Inter, Manrope } from "next/font/google";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0F766E" },
    { media: "(prefers-color-scheme: dark)", color: "#101A20" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Homies — Full Home Services in Prayagraj",
    template: "%s | Homies Prayagraj",
  },
  description:
    "Book verified electricians, plumbers, AC repair, cleaning, carpentry, painting, and pest control services across Prayagraj.",
  keywords: [
    "home services Prayagraj",
    "electrician Prayagraj",
    "plumber Prayagraj",
    "AC repair Prayagraj",
    "home cleaning Prayagraj",
    "Homies",
    "Homies Full Home Services",
  ],
  authors: [{ name: "Homies" }],
  icons: {
    icon: "/icon.png",
    apple: "/icon-512.png",
  },
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    siteName: "Homies",
    title: "Homies — Full Home Services in Prayagraj",
    description: "Trusted home care by verified local professionals across Prayagraj.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        <Script src="/theme-init.js" strategy="beforeInteractive" />
      </head>
      <body
        className="min-h-screen bg-canvas text-ink antialiased selection:bg-primary selection:text-white"
        suppressHydrationWarning
      >
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
