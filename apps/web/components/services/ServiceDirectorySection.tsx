import React from "react";
import Link from "next/link";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import BoltIcon from "@mui/icons-material/Bolt";

const TOP_SERVICES = [
  { href: "/services/appliances", label: "AC Service (1.5 Ton Split)" },
  { href: "/services/electrical", label: "Ceiling Fan Installation" },
  { href: "/services/plumbing", label: "Pipe Leakage Repair" },
  { href: "/services/cleaning", label: "Full Home Deep Clean" },
  { href: "/services/appliances", label: "RO Water Purifier Service" },
  { href: "/services/electrical", label: "Inverter & Battery Servicing" },
  { href: "/services/pest-control", label: "Cockroach & Ant Control" },
  { href: "/services/carpentry", label: "Door Repair & Adjustment" },
  { href: "/services/painting", label: "Single Room Painting" },
];

const PRAYAGRAJ_ZONES = [
  "Civil Lines (211001)",
  "Tagore Town (211002)",
  "Allahpur (211003)",
  "Katra (211002)",
  "George Town (211002)",
  "Naini (211008)",
  "Jhunsi (211019)",
  "Teliyarganj (211004)",
  "Phaphamau (211013)",
];

export function ServiceDirectorySection() {
  return (
    <section className="bg-white border-t border-fk-border py-6 px-4 sm:px-6 mt-6">
      <div className="max-w-7xl mx-auto space-y-5">
        <div>
          <div className="flex items-center gap-1.5 mb-2.5">
            <BoltIcon style={{ fontSize: 16 }} className="text-fk-blue" />
            <h3 className="text-xs font-black text-text-primary uppercase tracking-wider">
              Top Services
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {TOP_SERVICES.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="px-3 py-1.5 rounded-lg bg-fk-canvas border border-fk-border text-xs font-semibold text-text-secondary hover:text-fk-blue hover:border-fk-blue hover:bg-fk-blue-light/50 transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-1.5 mb-2.5">
            <LocationOnIcon style={{ fontSize: 16 }} className="text-fk-green" />
            <h3 className="text-xs font-black text-text-primary uppercase tracking-wider">
              Prayagraj Service Zones
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {PRAYAGRAJ_ZONES.map((area) => (
              <Link
                key={area}
                href="/booking"
                className="px-3 py-1.5 rounded-lg bg-fk-canvas border border-fk-border text-xs font-medium text-text-secondary hover:text-fk-green hover:border-fk-green hover:bg-fk-green-light/50 transition-colors"
              >
                {area}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
