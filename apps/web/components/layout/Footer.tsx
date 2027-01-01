"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { HomiesLogo } from "@/components/ui/HomiesLogo";
import WorkOutlineIcon from "@mui/icons-material/WorkOutline";
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafety";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import SecurityIcon from "@mui/icons-material/Security";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PaymentsIcon from "@mui/icons-material/Payments";

const FOOTER_ABOUT = [
  { href: "/contact", label: "Contact & Help" },
  { href: "/about", label: "About Homies" },
  { href: "/careers", label: "Careers" },
  { href: "/blog", label: "Home Care Guides" },
  { href: "/press", label: "Press" },
  { href: "/services", label: "Service Catalog" },
];

const FOOTER_CATEGORIES = [
  { href: "/services/electrical", label: "Electrician Services" },
  { href: "/services/plumbing", label: "Plumbing & Water Tank" },
  { href: "/services/appliances", label: "AC & Appliance Repair" },
  { href: "/services/cleaning", label: "Full Home & Sofa Cleaning" },
  { href: "/services/carpentry", label: "Carpentry & Furniture" },
  { href: "/services/painting", label: "Home Painting & Waterproofing" },
  { href: "/services/pest-control", label: "Pest Control" },
];

const FOOTER_HELP = [
  { href: "/orders", label: "My Bookings & Tracking" },
  { href: "/profile", label: "My Profile & Addresses" },
  { href: "/profile#wishlist", label: "Saved Wishlist" },
  { href: "/health-card", label: "Home Health Card" },
  { href: "/booking", label: "Checkout & Slot Booking" },
];

const FOOTER_POLICY = [
  { href: "/refund", label: "Cancellation & Refunds" },
  { href: "/terms", label: "Terms Of Service" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/safety", label: "Safety & Hygiene Standards" },
];

export function Footer({ className = "" }: { className?: string }) {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer
      className={`mt-0 bg-[#101A20] text-[#F2F6F7] border-t border-[#22323B] ${className}`.trim()}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-2 md:grid-cols-6 gap-8">
        <div>
          <h3 className="text-[11px] font-bold text-[#A9BAC3] uppercase tracking-wider mb-3.5">
            About
          </h3>
          <ul className="space-y-2">
            {FOOTER_ABOUT.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-xs font-medium text-[#F2F6F7]/90 hover:text-[#2DD4BF] transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-[11px] font-bold text-[#A9BAC3] uppercase tracking-wider mb-3.5">
            Categories
          </h3>
          <ul className="space-y-2">
            {FOOTER_CATEGORIES.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-xs font-medium text-[#F2F6F7]/90 hover:text-[#2DD4BF] transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-[11px] font-bold text-[#A9BAC3] uppercase tracking-wider mb-3.5">
            Help &amp; Account
          </h3>
          <ul className="space-y-2">
            {FOOTER_HELP.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-xs font-medium text-[#F2F6F7]/90 hover:text-[#2DD4BF] transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-[11px] font-bold text-[#A9BAC3] uppercase tracking-wider mb-3.5">
            Consumer Policy
          </h3>
          <ul className="space-y-2">
            {FOOTER_POLICY.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-xs font-medium text-[#F2F6F7]/90 hover:text-[#2DD4BF] transition-colors"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-2 md:col-span-1 md:border-l md:border-[#31434C] md:pl-6 space-y-3">
          <h3 className="text-[11px] font-bold text-[#A9BAC3] uppercase tracking-wider">
            Customer Support
          </h3>
          <p className="text-xs text-[#A9BAC3] leading-relaxed">
            Homies Customer Desk, Civil Lines Dispatch Hub, Prayagraj, Uttar Pradesh - 211001.
          </p>
          <div className="space-y-1.5 pt-1">
            <a
              href="tel:+919198065478"
              className="flex items-center gap-1.5 text-xs font-semibold text-[#2DD4BF] hover:underline"
            >
              <PhoneIcon style={{ fontSize: 14 }} />
              <span>+91 91980 65478</span>
            </a>
            <a
              href="mailto:rayaraservices@gmail.com"
              className="flex items-center gap-1.5 text-xs font-medium text-[#F2F6F7]/90 hover:text-[#2DD4BF] hover:underline"
            >
              <EmailIcon style={{ fontSize: 14 }} />
              <span>rayaraservices@gmail.com</span>
            </a>
          </div>
        </div>

        <div className="col-span-2 md:col-span-1 space-y-3">
          <h3 className="text-[11px] font-bold text-[#A9BAC3] uppercase tracking-wider">
            Service Hub
          </h3>
          <HomiesLogo size="sm" subtitle="Full Home Services · Prayagraj" />
          <p className="text-[11px] text-[#A9BAC3] leading-relaxed flex items-start gap-1.5">
            <LocationOnIcon style={{ fontSize: 14 }} className="text-[#F4B544] mt-0.5 flex-shrink-0" />
            <span>Prayagraj locality coverage · OTP-verified visits · Published rework &amp; policy terms.</span>
          </p>
        </div>
      </div>

      <div className="border-t border-[#22323B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-16 md:pb-5 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <Link
              href="/worker/register"
              className="flex items-center gap-1.5 font-semibold text-[#F2F6F7]/90 hover:text-[#2DD4BF] transition-colors"
            >
              <WorkOutlineIcon style={{ fontSize: 16 }} className="text-[#F4B544]" />
              <span>Become a Technician</span>
            </Link>
            <Link
              href="/health-card"
              className="flex items-center gap-1.5 font-semibold text-[#F2F6F7]/90 hover:text-[#2DD4BF] transition-colors"
            >
              <HealthAndSafetyIcon style={{ fontSize: 16 }} className="text-[#2DD4BF]" />
              <span>Home Health Card</span>
            </Link>
            <Link
              href="/profile#wishlist"
              className="flex items-center gap-1.5 font-semibold text-[#F2F6F7]/90 hover:text-[#2DD4BF] transition-colors"
            >
              <FavoriteBorderIcon style={{ fontSize: 16 }} className="text-[#F4B544]" />
              <span>Wishlist</span>
            </Link>
            <Link
              href="/contact"
              className="flex items-center gap-1.5 font-semibold text-[#F2F6F7]/90 hover:text-[#2DD4BF] transition-colors"
            >
              <HelpOutlineIcon style={{ fontSize: 16 }} className="text-[#2DD4BF]" />
              <span>Help Center</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#A9BAC3]">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#19262E] font-medium text-[#F2F6F7]">
              <VerifiedUserIcon style={{ fontSize: 13 }} className="text-[#2DD4BF]" /> KYC Checked Pros
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#19262E] font-medium text-[#F2F6F7]">
              <SecurityIcon style={{ fontSize: 13 }} className="text-[#F4B544]" /> Transparent Scope
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#19262E] font-medium text-[#F2F6F7]">
              <PaymentsIcon style={{ fontSize: 13 }} className="text-[#2DD4BF]" /> Pay After Service
            </span>
            <span>© {year ? `${year} ` : ""}Homies · Prayagraj</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
