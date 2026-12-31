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
  title: "AI Home Health Card | Homies Safety Pass",
  description:
    "Generate your AI Home Safety Pass in 2 minutes. Audit electrical, plumbing, and appliance risks with live Prayagraj technician matching.",
};

export default function HealthCardPage() {
  return (
    <div className="min-h-screen bg-brand-bg py-10 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-10">
        
        {/* ── Page Hero Header ── */}
        <div className="bg-gradient-to-br from-[#F0F5F3] via-[#E6F0EC] to-[#DCEAE5] dark:from-[#16232B] dark:via-[#14292F] dark:to-[#134E4A] text-ink border border-line rounded-2xl p-6 sm:p-8 text-center space-y-4 shadow-card">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-surface/85 border border-line text-primary text-xs font-bold shadow-xs">
            <HealthAndSafetyIcon style={{ fontSize: 16 }} />
            <span>AI Home Safety Pass · Prayagraj</span>
          </div>

          <h1 className="font-display text-2xl md:text-4xl font-extrabold text-ink tracking-tight">
            AI Home <span className="text-primary">Health Card &amp; Safety Pass</span>
          </h1>

          <p className="text-ink-secondary text-sm md:text-base max-w-xl mx-auto leading-relaxed">
            Instant 0–100 AI safety index across wiring, plumbing, and appliances — attach an
            optional photo and get matched Prayagraj services in 2 minutes.
          </p>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 gap-3 max-w-md mx-auto pt-2">
            {[
              { v: "100% Free", l: "No hidden cost", icon: <ShieldIcon fontSize="small" className="text-primary" /> },
              { v: "2 Mins", l: "Quick Questionnaire", icon: <SpeedIcon fontSize="small" className="text-primary" /> },
              { v: "Instant Pass", l: "Preventive Checklist", icon: <VerifiedIcon fontSize="small" className="text-[#D99B26]" /> },
            ].map((s) => (
              <div key={s.l} className="bg-surface border border-line rounded-xl p-3 text-center shadow-card text-ink">
                <div className="flex justify-center mb-1">{s.icon}</div>
                <p className="font-bold text-xs text-ink">{s.v}</p>
                <p className="text-[10px] text-ink-secondary">{s.l}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Key Audit Domain Badges ── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-surface border border-line rounded-2xl p-3.5 flex items-center gap-3 shadow-card">
            <div className="p-2.5 rounded-xl bg-accent-amber-light text-[#D99B26]">
              <ElectricBoltIcon fontSize="small" />
            </div>
            <div>
              <p className="text-xs font-bold text-ink">Electrical</p>
              <p className="text-[10px] text-ink-secondary">Wiring &amp; MCB check</p>
            </div>
          </div>

          <div className="bg-surface border border-line rounded-2xl p-3.5 flex items-center gap-3 shadow-card">
            <div className="p-2.5 rounded-xl bg-primary-tint text-primary">
              <WaterDropIcon fontSize="small" />
            </div>
            <div>
              <p className="text-xs font-bold text-ink">Plumbing</p>
              <p className="text-[10px] text-ink-secondary">Pipeline &amp; Tank age</p>
            </div>
          </div>

          <div className="bg-surface border border-line rounded-2xl p-3.5 flex items-center gap-3 shadow-card">
            <div className="p-2.5 rounded-xl bg-primary-tint text-primary">
              <KitchenIcon fontSize="small" />
            </div>
            <div>
              <p className="text-xs font-bold text-ink">Appliances</p>
              <p className="text-[10px] text-ink-secondary">Service due alerts</p>
            </div>
          </div>
        </div>

        {/* ── Interactive Health Card Wizard Component ── */}
        <HealthCardWizard />

      </div>
    </div>
  );
}
