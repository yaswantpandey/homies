import React from "react";
import { HeroBanner } from "@/components/home/HeroBanner";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { MostBookedCarousel } from "@/components/home/MostBookedCarousel";
import { HowHomiesWorks } from "@/components/home/HowHomiesWorks";
import { HomeShowcaseGrids } from "@/components/home/HomeShowcaseGrids";
import { HealthCardWidget } from "@/components/home/HealthCardWidget";
import { MembershipTeaser } from "@/components/home/MembershipTeaser";
import { TrustBar } from "@/components/home/TrustBar";
import { ComplaintAssistant } from "@/components/ai/ComplaintAssistant";

export default function HomePage() {
  return (
    <div className="bg-canvas text-ink pb-8">
      {/* 1. Calm Hero Banner ("Ghar ke kaam, ab aasaan.") */}
      <HeroBanner />

      {/* 2. Quick Categories (2-row x 4-col Grid) */}
      <CategoryGrid />

      {/* 3. Popular Services (Horizontal Scroll Mobile / 4-Col Desktop) */}
      <MostBookedCarousel />

      {/* 4. How Homies Works (3 Numbered Steps) */}
      <HowHomiesWorks />

      {/* 5. Dual Spotlight: Home Health Card + Homies Plus Membership */}
      <section className="max-w-7xl mx-auto px-3 sm:px-6 py-2 md:py-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          <HealthCardWidget />
          <MembershipTeaser />
        </div>
      </section>

      {/* 6. Recently Viewed & Curated Category Showcases */}
      <HomeShowcaseGrids />

      {/* 7. Honest Trust & Coverage Strip */}
      <TrustBar />

      {/* 8. AI Issue & Price Estimator */}
      <section id="ai-diagnosis" className="max-w-3xl mx-auto px-3 sm:px-6 py-6 md:py-8">
        <div className="text-center mb-4">
          <span className="inline-block px-3 py-1 rounded-full bg-primary-tint text-primary text-[11px] font-bold uppercase tracking-wider mb-1.5">
            AI Issue Helper
          </span>
          <h2 className="font-display text-lg sm:text-xl font-bold text-ink">
            Not sure what the fault is?
          </h2>
          <p className="text-xs sm:text-sm text-ink-secondary mt-0.5">
            Snap a photo or describe the symptom for an indicative estimate in seconds
          </p>
        </div>
        <ComplaintAssistant />
      </section>
    </div>
  );
}
