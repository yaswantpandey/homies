import type { Metadata } from "next";
import { AuthProvider } from "@/components/auth/AuthProvider";

export const metadata: Metadata = {
  title: "Partner Portal",
  description:
    "Homies Partner Portal for verified Prayagraj technicians to manage availability, job dispatch, customer map pins, and OTP check-ins.",
};

export default function PartnerPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthProvider>{children}</AuthProvider>;
}
