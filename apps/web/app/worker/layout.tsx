import type { Metadata } from "next";
import { AuthProvider } from "@/components/auth/AuthProvider";

export const metadata: Metadata = {
  title: "Homies Partner — Technician Portal & Onboarding",
  description:
    "Homies verified technician partner portal and onboarding for electricians, plumbers, AC technicians, carpenters, painters, cleaners & pest control experts in Prayagraj.",
};

export default function WorkerLayout({ children }: { children: React.ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}
