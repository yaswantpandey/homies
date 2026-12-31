import type { ApplianceRecord, HealthCardData, ServiceCategory } from "@/lib/types";

// ─── Home Safety Score Algorithm ───────────────────────────────────────────
// Weights: Electrical (40%), Plumbing (30%), Appliances (20%), Structure (10%)

export interface HealthFinding {
  text: string;
  category: ServiceCategory;
  severity: "alert" | "recommendation";
  keyword: string;
}

export interface ScoreBreakdown {
  electrical: number;  // 0–40
  plumbing: number;    // 0–30
  appliances: number;  // 0–20
  structure: number;   // 0–10
  total: number;       // 0–100
  grade: "A" | "B" | "C" | "D" | "F";
  alerts: string[];
  recommendations: string[];
  findings: HealthFinding[];
}

const APPLIANCE_MAX_SERVICE_AGE_YRS: Record<ApplianceRecord["type"], number> = {
  AC: 1,
  RO: 1,
  Geyser: 2,
  Refrigerator: 3,
  "Washing Machine": 2,
};

function resolveYearsSinceService(appliance: ApplianceRecord, currentYear: number): number {
  const safePurchaseYear = Number.isFinite(appliance.purchaseYear)
    ? Math.max(1970, Math.min(currentYear, Math.round(appliance.purchaseYear)))
    : currentYear;

  if (appliance.lastServiceDate) {
    const parsedMs = Date.parse(appliance.lastServiceDate);
    if (!Number.isNaN(parsedMs)) {
      const serviceYear = new Date(parsedMs).getUTCFullYear();
      if (serviceYear >= 1970 && serviceYear <= currentYear + 1) {
        return Math.max(0, currentYear - serviceYear);
      }
    }
  }
  return Math.max(0, currentYear - safePurchaseYear);
}

export function calculateHealthScore(data: HealthCardData): ScoreBreakdown {
  const alerts: string[] = [];
  const recommendations: string[] = [];
  const findings: HealthFinding[] = [];

  const pushAlert = (text: string, category: ServiceCategory, keyword: string) => {
    alerts.push(text);
    findings.push({ text, category, severity: "alert", keyword });
  };
  const pushRec = (text: string, category: ServiceCategory, keyword: string) => {
    recommendations.push(text);
    findings.push({ text, category, severity: "recommendation", keyword });
  };

  // ── Electrical Score (max 40) ──
  let electrical = 40;
  if (data.wiringCondition === "poor") {
    electrical -= 20;
    pushAlert("Wiring is in poor condition — high risk of short circuit.", "electrical", "wiring");
  } else if (data.wiringCondition === "average") {
    electrical -= 8;
    pushRec("Schedule a preventive wiring & switchboard inspection within 3 months.", "electrical", "switchboard");
  }
  if (data.mcbStatus === "absent") {
    electrical -= 10;
    pushAlert("No MCB detected — electrical overload protection is missing.", "electrical", "mcb");
  } else if (data.mcbStatus === "tripped") {
    electrical -= 5;
    pushAlert("MCB has been tripping — indicates circuit overload or fault.", "electrical", "mcb");
  }
  if (data.earthing === "absent") {
    electrical -= 10;
    pushAlert("Earthing not present — appliance leakage & shock risk.", "electrical", "earthing");
  } else if (data.earthing === "unknown") {
    electrical -= 4;
    pushRec("Verify home earthing status with a licensed electrician.", "electrical", "earthing");
  }
  electrical = Math.max(0, electrical);

  // ── Plumbing Score (max 30) ──
  let plumbing = 30;
  if (data.pipelineAge > 25) {
    plumbing -= 15;
    pushAlert("Pipeline is over 25 years old — high risk of concealed leaks or burst joints.", "plumbing", "pipe");
  } else if (data.pipelineAge > 15) {
    plumbing -= 7;
    pushRec("Pipeline inspection recommended — fittings over 15 years old.", "plumbing", "pipe");
  }
  if (data.waterTankCondition === "poor") {
    plumbing -= 8;
    pushAlert("Overhead water tank needs urgent sanitization or crack repair.", "plumbing", "tank");
  } else if (data.waterTankCondition === "average") {
    plumbing -= 3;
    pushRec("Schedule 1000L overhead water tank cleaning.", "plumbing", "tank");
  }
  if (data.waterPump && data.pipelineAge > 20) {
    plumbing -= 2;
  }
  plumbing = Math.max(0, plumbing);

  // ── Appliances Score (max 20) ──
  let appliances = 20;
  const currentYear = new Date().getFullYear();
  let overdueAppliances = 0;

  for (const appliance of data.appliances) {
    const safePurchaseYear = Number.isFinite(appliance.purchaseYear)
      ? Math.max(1970, Math.min(currentYear, Math.round(appliance.purchaseYear)))
      : currentYear;
    const age = Math.max(0, currentYear - safePurchaseYear);
    const yearsSinceService = resolveYearsSinceService(appliance, currentYear);
    const threshold = APPLIANCE_MAX_SERVICE_AGE_YRS[appliance.type] ?? 2;
    const label = appliance.brand.trim() ? `${appliance.brand.trim()} ${appliance.type}` : appliance.type;

    if (yearsSinceService > threshold) {
      overdueAppliances++;
      const serviceKeyword =
        appliance.type === "AC"
          ? "ac"
          : appliance.type === "RO"
          ? "ro"
          : appliance.type === "Geyser"
          ? "geyser"
          : "refrigerator";
      const svcCat: ServiceCategory = appliance.type === "Geyser" ? "plumbing" : "appliances";
      if (appliance.type === "AC" || appliance.type === "RO") {
        pushAlert(
          `${label}: Last serviced ${yearsSinceService} year(s) ago — ${appliance.type} service overdue.`,
          svcCat,
          serviceKeyword
        );
      } else {
        pushRec(
          `${label}: Last serviced ${yearsSinceService} year(s) ago — schedule preventive checkup.`,
          svcCat,
          serviceKeyword
        );
      }
    }
    if (age > 10) {
      pushRec(
        `${label}: ${age} years old — check efficiency and safety wear.`,
        appliance.type === "Geyser" ? "plumbing" : "appliances",
        appliance.type.toLowerCase()
      );
    }
  }
  appliances -= Math.min(20, overdueAppliances * 5);
  appliances = Math.max(0, appliances);

  // ── Structure Score (max 10) ──
  let structure = 10;
  if (data.propertyAge > 30) {
    structure -= 5;
    pushRec("Property is over 30 years old — wall waterproofing & damp inspection recommended.", "painting", "waterproofing");
  } else if (data.propertyAge > 20) {
    structure -= 2;
  }
  if (data.houseType === "independent" && data.propertyAge > 25) {
    structure -= 2;
  }
  structure = Math.max(0, structure);

  // ── Total ──
  const total = electrical + plumbing + appliances + structure;

  let grade: ScoreBreakdown["grade"];
  if (total >= 85) grade = "A";
  else if (total >= 70) grade = "B";
  else if (total >= 55) grade = "C";
  else if (total >= 40) grade = "D";
  else grade = "F";

  return {
    electrical,
    plumbing,
    appliances,
    structure,
    total,
    grade,
    alerts,
    recommendations,
    findings,
  };
}

export function getScoreColor(score: number): string {
  if (score >= 85) return "#059669"; // Emerald
  if (score >= 70) return "#3B82F6"; // Blue
  if (score >= 55) return "#F59E0B"; // Amber
  if (score >= 40) return "#F97316"; // Orange
  return "#EF4444"; // Red
}

export function getScoreLabel(score: number): string {
  if (score >= 85) return "Excellent";
  if (score >= 70) return "Good";
  if (score >= 55) return "Fair";
  if (score >= 40) return "Poor";
  return "Critical";
}
