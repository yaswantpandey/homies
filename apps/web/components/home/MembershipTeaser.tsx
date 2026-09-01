import React from "react";
import Link from "next/link";
import CheckIcon from "@mui/icons-material/Check";
import StarIcon from "@mui/icons-material/Star";
import VerifiedIcon from "@mui/icons-material/Verified";
import { MEMBERSHIP_PLANS } from "@/lib/constants";

export function MembershipTeaser() {
  return (
    <section className="py-12 md:py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-accent-indigo-light text-accent-indigo rounded-full text-sm font-semibold mb-3">
            <StarIcon style={{ fontSize: 14 }} />
            Membership Plans
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-text-primary">
            Save more, worry less
          </h2>
          <p className="text-text-secondary text-sm mt-2 max-w-md mx-auto">
            Upgrade to a HomiesApp membership and get exclusive discounts, free inspections, and priority dispatch.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {MEMBERSHIP_PLANS.map((plan) => {
            const isPopular = plan.badge === "Popular";
            const isBest = plan.badge === "Best Value";
            const isHighlighted = isPopular || isBest;

            return (
              <div
                key={plan.id}
                className={`relative rounded-2xl border-2 p-6 flex flex-col transition-all hover:shadow-card-hover ${
                  isHighlighted
                    ? "border-accent-indigo shadow-lg shadow-indigo-100"
                    : "border-brand-border"
                }`}
              >
                {plan.badge && (
                  <div
                    className="absolute -top-3 left-6 px-3 py-1 rounded-full text-white text-xs font-bold"
                    style={{ backgroundColor: plan.color }}
                  >
                    {plan.badge}
                  </div>
                )}

                {/* Plan Header */}
                <div className="mb-5">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                    style={{ backgroundColor: `${plan.color}18`, color: plan.color }}
                  >
                    <VerifiedIcon />
                  </div>
                  <h3 className="text-lg font-extrabold text-text-primary">{plan.name}</h3>
                  <div className="flex items-baseline gap-1 mt-1">
                    {plan.price === 0 ? (
                      <span className="text-2xl font-black text-text-primary">Free</span>
                    ) : (
                      <>
                        <span className="text-2xl font-black text-text-primary">
                          ₹{plan.price.toLocaleString("en-IN")}
                        </span>
                        <span className="text-sm text-text-muted">/{plan.period}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Features */}
                <ul className="space-y-2.5 mb-6 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm text-text-secondary">
                      <CheckIcon
                        style={{ fontSize: 16, color: plan.color }}
                        className="flex-shrink-0 mt-0.5"
                      />
                      {f}
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <Link
                  href={plan.price === 0 ? "/services" : `/profile#membership`}
                  className={`block w-full py-3 text-center rounded-xl text-sm font-bold transition-all active:scale-95 ${
                    isHighlighted
                      ? "text-white hover:opacity-90"
                      : "border-2 border-brand-border text-text-primary hover:border-brand-black hover:bg-gray-50"
                  }`}
                  style={isHighlighted ? { backgroundColor: plan.color } : {}}
                >
                  {plan.cta}
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
