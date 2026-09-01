import React from "react";
import Link from "next/link";
import ElectricalServicesIcon from "@mui/icons-material/ElectricalServices";
import PlumbingIcon from "@mui/icons-material/Plumbing";
import CleaningServicesIcon from "@mui/icons-material/CleaningServices";
import AcUnitIcon from "@mui/icons-material/AcUnit";
import HandymanIcon from "@mui/icons-material/Handyman";
import FormatPaintIcon from "@mui/icons-material/FormatPaint";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafety";
import SecurityIcon from "@mui/icons-material/Security";
import VerifiedIcon from "@mui/icons-material/Verified";

const FOOTER_SERVICES = [
  { href: "/services/electrical", label: "Electrician", icon: <ElectricalServicesIcon fontSize="small" /> },
  { href: "/services/plumbing",   label: "Plumbing",    icon: <PlumbingIcon fontSize="small" /> },
  { href: "/services/cleaning",   label: "Cleaning",    icon: <CleaningServicesIcon fontSize="small" /> },
  { href: "/services/appliances", label: "AC & Appliances", icon: <AcUnitIcon fontSize="small" /> },
  { href: "/services/carpentry",  label: "Carpentry",   icon: <HandymanIcon fontSize="small" /> },
  { href: "/services/painting",   label: "Painting",    icon: <FormatPaintIcon fontSize="small" /> },
];

const FOOTER_COMPANY = [
  { href: "/about",       label: "About Us" },
  { href: "/careers",     label: "Careers" },
  { href: "/blog",        label: "Blog" },
  { href: "/press",       label: "Press" },
  { href: "/contact",     label: "Contact" },
];

const FOOTER_LEGAL = [
  { href: "/privacy",     label: "Privacy Policy" },
  { href: "/terms",       label: "Terms of Service" },
  { href: "/refund",      label: "Refund Policy" },
  { href: "/safety",      label: "Safety Standards" },
];

export function Footer() {
  return (
    <footer className="bg-brand-black text-white">
      {/* Trust Strip */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: <VerifiedIcon className="text-accent-emerald" />, title: "Verified Professionals", sub: "100% background-checked" },
            { icon: <SecurityIcon className="text-accent-emerald" />, title: "Insured Work",           sub: "₹10L service guarantee" },
            { icon: <HealthAndSafetyIcon className="text-accent-emerald" />, title: "Safe Practices",  sub: "PPE & safety protocols" },
            { icon: <PhoneIcon className="text-accent-emerald" />,    title: "24/7 Support",           sub: "Dedicated helpline" },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3">
              <div className="flex-shrink-0">{item.icon}</div>
              <div>
                <p className="text-sm font-bold text-white">{item.title}</p>
                <p className="text-xs text-white/50">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-10">
        {/* Brand */}
        <div className="col-span-2 md:col-span-1">
          <Link href="/" className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <span className="text-brand-black font-black text-sm">H</span>
            </div>
            <span className="font-extrabold text-xl">
              Homies<span className="text-accent-emerald">App</span>
            </span>
          </Link>
          <p className="text-sm text-white/60 leading-relaxed mb-4">
            India&apos;s most trusted platform for verified home services. Electricians, plumbers, cleaners — at your doorstep.
          </p>
          <div className="space-y-2">
            <a href="tel:+918000000000" className="flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors">
              <PhoneIcon fontSize="small" /> +91 80000 00000
            </a>
            <a href="mailto:support@homiesapp.in" className="flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors">
              <EmailIcon fontSize="small" /> support@homiesapp.in
            </a>
          </div>
        </div>

        {/* Services */}
        <div>
          <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Services</h3>
          <ul className="space-y-3">
            {FOOTER_SERVICES.map((s) => (
              <li key={s.href}>
                <Link href={s.href} className="flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors">
                  <span className="opacity-70">{s.icon}</span>
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Company */}
        <div>
          <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Company</h3>
          <ul className="space-y-3">
            {FOOTER_COMPANY.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-sm text-white/60 hover:text-white transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Legal */}
        <div>
          <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Legal</h3>
          <ul className="space-y-3">
            {FOOTER_LEGAL.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-sm text-white/60 hover:text-white transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 p-3 bg-white/5 rounded-xl border border-white/10">
            <p className="text-xs text-white/50 font-medium mb-1">Partner with us</p>
            <Link href="/worker/register" className="text-sm font-bold text-accent-emerald hover:underline">
              Register as a Technician →
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-white/40">
            © {new Date().getFullYear()} HomiesApp Technologies Pvt. Ltd. All rights reserved.
          </p>
          <p className="text-xs text-white/40">
            CIN: U74999MH2024PTC123456 · GSTIN: 27AABCH1234A1Z5
          </p>
        </div>
      </div>
    </footer>
  );
}
