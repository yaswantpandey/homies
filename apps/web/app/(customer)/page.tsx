import React from "react";
import { HeroBanner } from "@/components/home/HeroBanner";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { HealthCardWidget } from "@/components/home/HealthCardWidget";
import { MostBookedCarousel } from "@/components/home/MostBookedCarousel";
import { TrustBar } from "@/components/home/TrustBar";
import { MembershipTeaser } from "@/components/home/MembershipTeaser";
import { ComplaintAssistant } from "@/components/ai/ComplaintAssistant";

export default function HomePage() {
  return (
    <>
      <HeroBanner />
      <CategoryGrid />
      <MostBookedCarousel />
      <HealthCardWidget />
      <TrustBar />
      <MembershipTeaser />
      {/* AI Complaint Assistant Section */}
      <section className="py-12 md:py-16 bg-brand-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-text-primary">
              Not sure what&apos;s broken?
            </h2>
            <p className="text-text-secondary text-sm mt-2">
              Describe or upload a photo of the issue — our AI will identify the problem, suggest the right service, and give you an instant price estimate.
            </p>
          </div>
          <div className="max-w-2xl mx-auto">
            <ComplaintAssistant />
          </div>
        </div>
      </section>
    </>
  );
}
