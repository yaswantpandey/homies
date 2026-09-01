import type { HealthCardData } from "@/lib/types";

// ─── Home Safety Score Algorithm ───────────────────────────────────────────
// Weights: Electrical (40%), Plumbing (30%), Appliances (20%), Structure (10%)

export interface ScoreBreakdown {
  electrical: number;  // 0–40
  plumbing: number;    // 0–30
  appliances: number;  // 0–20
  structure: number;   // 0–10
  total: number;       // 0–100
  grade: "A" | "B" | "C" | "D" | "F";
  alerts: string[];
  recommendations: string[];
}

export function calculateHealthScore(data: HealthCardData): ScoreBreakdown {
  const alerts: string[] = [];
  const recommendations: string[] = [];

  // ── Electrical Score (max 40) ──
  let electrical = 40;
  if (data.wiringCondition === "poor")    { electrical -= 20; alerts.push("⚠️ Wiring is in poor condition — risk of short circuit."); }
  if (data.wiringCondition === "average") { electrical -= 8;  recommendations.push("Schedule a wiring inspection within 3 months."); }
  if (data.mcbStatus === "absent")        { electrical -= 10; alerts.push("⚠️ No MCB detected — electrical safety is compromised."); }
  if (data.mcbStatus === "tripped")       { electrical -= 5;  alerts.push("MCB has tripped — may indicate overload."); }
  if (data.earthing === "absent")         { electrical -= 10; alerts.push("⚠️ Earthing not present — shock risk."); }
  if (data.earthing === "unknown")        { electrical -= 4;  recommendations.push("Verify earthing status with a licensed electrician."); }
  electrical = Math.max(0, electrical);

  // ── Plumbing Score (max 30) ──
  let plumbing = 30;
  if (data.pipelineAge > 25)             { plumbing -= 15; alerts.push("⚠️ Pipeline is over 25 years old — high risk of leaks."); }
  else if (data.pipelineAge > 15)        { plumbing -= 7;  recommendations.push("Pipeline inspection recommended — over 15 years old."); }
  if (data.waterTankCondition === "poor"){ plumbing -= 8;  alerts.push("Water tank is in poor condition — hygiene risk."); }
  if (data.waterTankCondition === "average") { plumbing -= 3; recommendations.push("Schedule water tank cleaning."); }
  if (data.waterPump && data.pipelineAge > 20) { plumbing -= 2; }
  plumbing = Math.max(0, plumbing);

  // ── Appliances Score (max 20) ──
  let appliances = 20;
  const currentYear = new Date().getFullYear();
  let overdueAppliances = 0;
  for (const appliance of data.appliances) {
    const age = currentYear - appliance.purchaseYear;
    const lastServiceYear = appliance.lastServiceDate
      ? new Date(appliance.lastServiceDate).getFullYear()
      : appliance.purchaseYear;
    const yearsSinceService = currentYear - lastServiceYear;

    if (appliance.type === "AC" && yearsSinceService > 1) {
      overdueAppliances++;
      recommendations.push(`${appliance.brand} AC: Last serviced ${yearsSinceService} year(s) ago. Schedule AC service.`);
    }
    if (appliance.type === "RO" && yearsSinceService > 1) {
      overdueAppliances++;
      recommendations.push(`RO Purifier: Filter change overdue by ${yearsSinceService} year(s).`);
    }
    if (age > 10) {
      recommendations.push(`${appliance.brand} ${appliance.type}: ${age} years old — consider replacement planning.`);
    }
  }
  appliances -= Math.min(20, overdueAppliances * 5);
  appliances = Math.max(0, appliances);

  // ── Structure Score (max 10) ──
  let structure = 10;
  if (data.propertyAge > 30)        { structure -= 5; recommendations.push("Property is over 30 years old — structural audit recommended."); }
  else if (data.propertyAge > 20)   { structure -= 2; }
  if (data.houseType === "independent" && data.propertyAge > 25) { structure -= 2; }
  structure = Math.max(0, structure);

  // ── Total ──
  const total = electrical + plumbing + appliances + structure;

  let grade: ScoreBreakdown["grade"];
  if (total >= 85) grade = "A";
  else if (total >= 70) grade = "B";
  else if (total >= 55) grade = "C";
  else if (total >= 40) grade = "D";
  else grade = "F";

  return { electrical, plumbing, appliances, structure, total, grade, alerts, recommendations };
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
