import Link from "next/link";
import HomeIcon from "@mui/icons-material/Home";
import SearchIcon from "@mui/icons-material/Search";
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafety";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import { HomiesLogo } from "@/components/ui/HomiesLogo";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-canvas text-ink flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg bg-surface border border-line rounded-3xl p-6 sm:p-10 shadow-card text-center space-y-6">
        <div className="flex justify-center">
          <Link href="/" aria-label="Homies Home">
            <HomiesLogo size="md" darkText subtitle="Full Home" subtitleAccent="Services" />
          </Link>
        </div>

        <div className="space-y-2">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold tracking-wide bg-primary-tint text-primary border border-primary/25">
            404 · Page Not Found
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink">
            Yeh page available nahi hai
          </h1>
          <p className="text-xs sm:text-sm text-ink-secondary max-w-md mx-auto leading-relaxed">
            The page you requested may have moved or the link might be mistyped. Continue browsing verified home services in Prayagraj below.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <Link
            href="/"
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-sm font-bold transition-colors"
          >
            <HomeIcon style={{ fontSize: 18 }} />
            Back to Home
          </Link>
          <Link
            href="/services"
            className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-elevated hover:border-primary/40 border border-line text-ink text-sm font-bold transition-colors"
          >
            <SearchIcon style={{ fontSize: 18 }} className="text-primary" />
            Browse Services
          </Link>
        </div>

        <div className="pt-4 border-t border-line flex flex-wrap items-center justify-center gap-4 text-xs font-semibold">
          <Link
            href="/health-card"
            className="inline-flex items-center gap-1.5 text-primary hover:underline"
          >
            <HealthAndSafetyIcon style={{ fontSize: 15 }} />
            AI Home Health Card
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 text-ink-secondary hover:text-primary hover:underline"
          >
            <SupportAgentIcon style={{ fontSize: 15 }} />
            Help &amp; Support
          </Link>
        </div>
      </div>
    </main>
  );
}
