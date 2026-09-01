import type { Metadata } from "next";
import { HealthCardWizard } from "@/components/health-card/HealthCardWizard";
import HealthAndSafetyIcon from "@mui/icons-material/HealthAndSafety";
import ShieldIcon from "@mui/icons-material/Shield";
import SpeedIcon from "@mui/icons-material/Speed";
import VerifiedIcon from "@mui/icons-material/Verified";
import ElectricBoltIcon from "@mui/icons-material/ElectricBolt";
import WaterDropIcon from "@mui/icons-material/WaterDrop";
import KitchenIcon from "@mui/icons-material/Kitchen";

export const metadata: Metadata = {
  title: "Smart Home Health Card | Homies Safety Pass",
  description: "Generate your official Home Safety Pass in 2 minutes. Audit electrical, plumbing, and appliance risks for free.",
};

export default function HealthCardPage() {
  return (
    <div className="min-h-screen bg-brand-bg py-10 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-10">
        
        {/* ── Page Hero Header ── */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold shadow-sm">
            <VerifiedIcon style={{ fontSize: 16 }} className="text-emerald-600 animate-pulse" />
            <span>Prayagraj Official Home Safety Standard</span>
          </div>

          <h1 className="text-3xl md:text-4xl font-black text-text-primary tracking-tight">
            Smart Home <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-indigo via-purple-600 to-accent-emerald">Health Card & Safety Pass</span>
          </h1>

          <p className="text-text-secondary text-sm md:text-base max-w-xl mx-auto font-medium leading-relaxed">
            Instant 0–100 Safety Index calculation. Detect hidden electrical, plumbing, and appliance hazards before expensive breakdowns happen.
          </p>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto pt-2">
            {[
              { v: "100% Free", l: "No hidden cost", icon: <ShieldIcon fontSize="small" className="text-accent-emerald" /> },
              { v: "2 Mins", l: "Quick Assessment", icon: <SpeedIcon fontSize="small" className="text-accent-indigo" /> },
              { v: "Instant Pass", l: "Digital Certificate", icon: <VerifiedIcon fontSize="small" className="text-amber-500" /> },
            ].map((s) => (
              <div key={s.l} className="bg-white border border-brand-border rounded-2xl p-3 text-center shadow-sm">
                <div className="flex justify-center mb-1">{s.icon}</div>
                <p className="font-extrabold text-xs text-text-primary">{s.v}</p>
                <p className="text-[10px] text-text-muted">{s.l}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Key Audit Domain Badges ── */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white border border-amber-100 rounded-2xl p-3.5 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
              <ElectricBoltIcon fontSize="small" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-slate-900">Electrical</p>
              <p className="text-[10px] text-slate-500">Wiring & MCB check</p>
            </div>
          </div>

          <div className="bg-white border border-blue-100 rounded-2xl p-3.5 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
              <WaterDropIcon fontSize="small" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-slate-900">Plumbing</p>
              <p className="text-[10px] text-slate-500">Pipeline & Tank age</p>
            </div>
          </div>

          <div className="bg-white border border-indigo-100 rounded-2xl p-3.5 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
              <KitchenIcon fontSize="small" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-slate-900">Appliances</p>
              <p className="text-[10px] text-slate-500">Service due alerts</p>
            </div>
          </div>
        </div>

        {/* ── Interactive Health Card Wizard Component ── */}
        <HealthCardWizard />

      </div>
    </div>
  );
}
