import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Join as a Technician",
  description:
    "Quick 2-step technician registration on Homies Prayagraj for electricians, plumbers, AC technicians, cleaners, carpenters, painters & pest control experts.",
};

export default function WorkerRegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
