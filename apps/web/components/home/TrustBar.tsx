import React from "react";
import VerifiedIcon from "@mui/icons-material/Verified";
import SecurityIcon from "@mui/icons-material/Security";
import StarIcon from "@mui/icons-material/Star";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import ReplayIcon from "@mui/icons-material/Replay";

const TRUST_POINTS = [
  {
    icon: <VerifiedIcon style={{ fontSize: 28 }} className="text-accent-emerald" />,
    title: "Verified Professionals",
    desc: "Government ID + skill test + background check mandatory",
  },
  {
    icon: <CurrencyRupeeIcon style={{ fontSize: 28 }} className="text-accent-indigo" />,
    title: "Transparent Pricing",
    desc: "Fixed prices shown upfront — zero hidden charges",
  },
  {
    icon: <SecurityIcon style={{ fontSize: 28 }} className="text-yellow-500" />,
    title: "₹10L Service Guarantee",
    desc: "Damage protection on every job we send a technician for",
  },
  {
    icon: <ReplayIcon style={{ fontSize: 28 }} className="text-blue-500" />,
    title: "Free Re-visit",
    desc: "Issues within warranty period fixed at zero cost",
  },
  {
    icon: <StarIcon style={{ fontSize: 28 }} className="text-accent-amber" />,
    title: "4.8★ Average Rating",
    desc: "Rated by 2M+ verified customers across India",
  },
  {
    icon: <SupportAgentIcon style={{ fontSize: 28 }} className="text-purple-500" />,
    title: "24/7 Support",
    desc: "Phone, chat, and in-app SOS — always available",
  },
];

export function TrustBar() {
  return (
    <section className="py-12 md:py-16 bg-brand-bg border-y border-brand-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-extrabold text-text-primary">
            Why 2 million+ customers trust HomiesApp
          </h2>
          <p className="text-text-secondary text-sm mt-2">
            Built on safety, transparency, and quality — every single time
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {TRUST_POINTS.map((point) => (
            <div
              key={point.title}
              className="flex flex-col items-center text-center p-4 rounded-2xl bg-white border border-brand-border hover:shadow-card transition-all duration-200 hover:-translate-y-0.5"
            >
              <div className="mb-3">{point.icon}</div>
              <h3 className="text-xs font-bold text-text-primary mb-1 leading-tight">{point.title}</h3>
              <p className="text-[11px] text-text-muted leading-snug">{point.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
