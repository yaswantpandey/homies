import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0F172A",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  title: {
    default: "HomiesApp — Professional Home Services in Prayagraj",
    template: "%s | HomiesApp Prayagraj",
  },
  description:
    "Book expert electricians, plumbers, AC repair, cleaning, and home maintenance services in Prayagraj, Uttar Pradesh. Verified professionals, transparent pricing — Civil Lines, Naini, Allahpur, George Town & all areas.",
  keywords: [
    "home services Prayagraj", "electrician Prayagraj", "plumber Prayagraj",
    "AC repair Prayagraj", "home cleaning Prayagraj", "HomiesApp", "Allahabad home services",
    "Civil Lines electrician", "Naini plumber", "Prayagraj home repair",
  ],
  authors: [{ name: "HomiesApp" }],
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    siteName: "HomiesApp",
    title: "HomiesApp — Professional Home Services in Prayagraj",
    description: "Verified technicians for all your home service needs across Prayagraj.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${inter.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-white antialiased selection:bg-emerald-500 selection:text-white" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
