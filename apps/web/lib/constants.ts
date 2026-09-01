import type { ServiceCategory, Service } from "@/lib/types";

// ─── Category Metadata ─────────────────────────────────────────────────────

export const CATEGORIES: {
  id: ServiceCategory;
  label: string;
  color: string;
  bgColor: string;
  subcategories: string[];
}[] = [
  {
    id: "electrical",
    label: "Electrician",
    color: "#F59E0B",
    bgColor: "#FEF3C7",
    subcategories: [
      "Fan Installation",
      "Switch / Socket Repair",
      "Switchboard Installation",
      "Wiring & Conduit",
      "MCB / Fuse Box",
      "Inverter & Battery",
      "CCTV Installation",
    ],
  },
  {
    id: "plumbing",
    label: "Plumbing",
    color: "#3B82F6",
    bgColor: "#DBEAFE",
    subcategories: [
      "Pipe Leakage",
      "Tap / Faucet Repair",
      "Toilet Repair",
      "Geyser Installation",
      "Water Tank Cleaning",
      "Drainage Blockage",
      "Kitchen Sink",
    ],
  },
  {
    id: "cleaning",
    label: "Cleaning",
    color: "#10B981",
    bgColor: "#D1FAE5",
    subcategories: [
      "Full Home Deep Clean",
      "Kitchen Deep Clean",
      "Bathroom Sanitisation",
      "Sofa & Carpet Cleaning",
      "Water Tank Cleaning",
      "Post-Construction Clean",
    ],
  },
  {
    id: "appliances",
    label: "AC & Appliances",
    color: "#6366F1",
    bgColor: "#EEF2FF",
    subcategories: [
      "AC Service & Repair",
      "AC Installation",
      "RO Service",
      "Refrigerator Repair",
      "Washing Machine Repair",
      "Microwave Repair",
      "Geyser Repair",
    ],
  },
  {
    id: "carpentry",
    label: "Carpentry",
    color: "#92400E",
    bgColor: "#FEF3C7",
    subcategories: [
      "Door / Window Repair",
      "Furniture Assembly",
      "Wardrobe Installation",
      "Wall Shelving",
      "False Ceiling",
      "Bed Frame Repair",
    ],
  },
  {
    id: "painting",
    label: "Painting",
    color: "#EC4899",
    bgColor: "#FCE7F3",
    subcategories: [
      "Full Home Painting",
      "Single Room Painting",
      "Exterior Painting",
      "Texture Painting",
      "Waterproofing",
      "Touch-up Painting",
    ],
  },
  {
    id: "pest-control",
    label: "Pest Control",
    color: "#EF4444",
    bgColor: "#FEE2E2",
    subcategories: [
      "Cockroach Control",
      "Bed Bug Treatment",
      "Termite Treatment",
      "Mosquito Control",
      "Rodent Control",
      "General Pest Control",
    ],
  },
];

// ─── Service Catalog (Mock Data) ───────────────────────────────────────────

export const SERVICES: Service[] = [
  // Electrical
  { id: "s1", name: "Fan Installation", category: "electrical", subcategory: "Fan Installation", description: "Ceiling fan installation with balance testing and speed regulator fitting.", basePrice: 299, discountedPrice: 199, duration: 60, rating: 4.87, reviewCount: 12403, inclusions: ["Installation of 1 fan", "Balance testing", "Speed regulator fitting"], exclusions: ["Fan unit", "Electrical wiring changes"], imageUrl: "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=600&q=80", isMostBooked: true },
  { id: "s2", name: "Switchboard Installation", category: "electrical", subcategory: "Switch / Socket Repair", description: "New modular switchboard installation with safety-grade components.", basePrice: 199, discountedPrice: 149, duration: 45, rating: 4.82, reviewCount: 8901, inclusions: ["Modular switchboard", "Safety fuse", "Testing"], exclusions: ["Wiring beyond 3m"], imageUrl: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80" },
  { id: "s3", name: "MCB Installation & Repair", category: "electrical", subcategory: "MCB / Fuse Box", description: "Miniature Circuit Breaker installation or replacement with earthing check.", basePrice: 349, duration: 60, rating: 4.90, reviewCount: 5432, inclusions: ["MCB installation", "Earthing continuity check", "Load testing"], exclusions: ["Main panel upgrade"], imageUrl: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80", isMostBooked: true },
  { id: "s4", name: "CCTV Camera Installation", category: "electrical", subcategory: "CCTV Installation", description: "HD CCTV camera installation with DVR setup and mobile app configuration.", basePrice: 999, discountedPrice: 799, duration: 120, rating: 4.78, reviewCount: 3201, inclusions: ["Per camera installation", "DVR setup", "App config"], exclusions: ["Camera unit", "DVR unit"], imageUrl: "https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=600&q=80" },
  { id: "s17", name: "Inverter & Battery Servicing", category: "electrical", subcategory: "Inverter & Battery", description: "Full inverter testing, distilled water top-up, battery terminal cleaning, and load check.", basePrice: 349, discountedPrice: 249, duration: 45, rating: 4.89, reviewCount: 4120, inclusions: ["Battery water top-up", "Terminal cleaning", "Load check"], exclusions: ["New battery replacement"], imageUrl: "https://images.unsplash.com/photo-1590247813693-5541d1c609fd?auto=format&fit=crop&w=800&q=80", isMostBooked: true },

  // Plumbing
  { id: "s5", name: "Pipe Leakage Repair", category: "plumbing", subcategory: "Pipe Leakage", description: "Diagnose and fix pipe leaks including joint sealing and pressure testing.", basePrice: 349, discountedPrice: 249, duration: 60, rating: 4.85, reviewCount: 9823, inclusions: ["Leak diagnosis", "Joint sealing", "Pressure test"], exclusions: ["Pipe replacement beyond 1m"], imageUrl: "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=600&q=80", isMostBooked: true },
  { id: "s6", name: "Toilet Flush Repair", category: "plumbing", subcategory: "Toilet Repair", description: "Flush valve, fill valve, or seat replacement with water efficiency check.", basePrice: 249, duration: 45, rating: 4.80, reviewCount: 6102, inclusions: ["Valve inspection", "Flush repair", "Leak check"], exclusions: ["Ceramic tank replacement"], imageUrl: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80" },
  { id: "s7", name: "Geyser Installation", category: "plumbing", subcategory: "Geyser Installation", description: "Wall-mount geyser installation with safety valve and pipe connections.", basePrice: 499, discountedPrice: 399, duration: 90, rating: 4.88, reviewCount: 4521, inclusions: ["Mounting", "Pipe connections", "Safety valve", "Testing"], exclusions: ["Geyser unit"], imageUrl: "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=600&q=80" },
  { id: "s18", name: "Water Tank Cleaning (1000L)", category: "plumbing", subcategory: "Water Tank Cleaning", description: "4-stage overhead water tank cleaning using high-pressure washer and UV disinfectant.", basePrice: 799, discountedPrice: 599, duration: 90, rating: 4.93, reviewCount: 7890, inclusions: ["Sludge removal", "Pressure wash", "UV treatment", "Disinfection"], exclusions: ["Structural repairs"], imageUrl: "https://images.unsplash.com/photo-1542013936693-884638332954?auto=format&fit=crop&w=600&q=80" },

  // Cleaning
  { id: "s8", name: "Full Home Deep Clean", category: "cleaning", subcategory: "Full Home Deep Clean", description: "360° deep cleaning using industrial equipment. Includes kitchen, bathroom, floors, and walls.", basePrice: 2499, discountedPrice: 1999, duration: 300, rating: 4.92, reviewCount: 18201, inclusions: ["Kitchen degreasing", "Bathroom sanitising", "Floor scrubbing", "Fan & fixture wipe"], exclusions: ["Carpet shampooing", "Exterior windows"], imageUrl: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80", isMostBooked: true },
  { id: "s9", name: "Sofa Cleaning (3-Seater)", category: "cleaning", subcategory: "Sofa & Carpet Cleaning", description: "Steam cleaning + foam extraction for sofa upholstery. Removes stains, odours, and allergens.", basePrice: 799, discountedPrice: 649, duration: 90, rating: 4.83, reviewCount: 7342, inclusions: ["Steam clean", "Foam extraction", "Deodorisation"], exclusions: ["Leather conditioning"], imageUrl: "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=600&q=80" },
  { id: "s19", name: "Kitchen Deep Degreasing", category: "cleaning", subcategory: "Kitchen Deep Clean", description: "Oil & grease removal from tiles, cabinets, exhaust fan, gas stove, and sink.", basePrice: 1199, discountedPrice: 999, duration: 150, rating: 4.87, reviewCount: 5240, inclusions: ["Chimney exterior", "Tile degreasing", "Cabinet wiping"], exclusions: ["Chimney internal filter wash"], imageUrl: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80" },

  // Appliances
  { id: "s10", name: "AC Service (1.5 Ton Split)", category: "appliances", subcategory: "AC Service & Repair", description: "Full AC servicing: coil cleaning, gas top-up check, filter wash, and performance test.", basePrice: 699, discountedPrice: 499, duration: 90, rating: 4.91, reviewCount: 22043, inclusions: ["Coil cleaning", "Filter wash", "Gas level check", "Performance test"], exclusions: ["Gas refill (extra)", "Parts replacement"], imageUrl: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80", isMostBooked: true },
  { id: "s11", name: "RO Water Purifier Service", category: "appliances", subcategory: "RO Service", description: "Filter replacement, membrane check, and TDS calibration for RO purifiers.", basePrice: 499, discountedPrice: 399, duration: 60, rating: 4.86, reviewCount: 11302, inclusions: ["Filter cleaning", "TDS check", "Membrane inspection"], exclusions: ["Filter cartridge replacement"], imageUrl: "https://5.imimg.com/data5/SELLER/Default/2023/7/328314794/BB/ZZ/WU/5750967/water-purifier-repair-service.jpg", isMostBooked: true },
  { id: "s12", name: "Refrigerator Repair", category: "appliances", subcategory: "Refrigerator Repair", description: "Diagnose and fix cooling issues, gas leaks, thermostat faults, and compressor problems.", basePrice: 599, duration: 90, rating: 4.77, reviewCount: 5921, inclusions: ["Diagnosis", "Basic repairs", "Gas level check"], exclusions: ["Compressor replacement"], imageUrl: "https://mygate.com/wp-content/uploads/2024/03/117.jpg", isMostBooked: true },
  { id: "s20", name: "AC Gas Charging (R32 / R410A)", category: "appliances", subcategory: "AC Service & Repair", description: "Complete refrigerant gas leak testing, vacuuming, and 100% full gas refilling.", basePrice: 2499, discountedPrice: 1999, duration: 120, rating: 4.90, reviewCount: 8410, inclusions: ["Leakage test", "Vacuuming", "Full gas top-up", "Cooling test"], exclusions: ["Copper pipe replacement"], imageUrl: "https://5.imimg.com/data5/KG/AE/ZV/SELLER-80759023/hitachi-split-ac-gas-charging.jpg", isMostBooked: true },

  // Carpentry
  { id: "s13", name: "Door Repair & Adjustment", category: "carpentry", subcategory: "Door / Window Repair", description: "Door alignment, hinge replacement, lock fitting, and draught-proofing.", basePrice: 299, discountedPrice: 249, duration: 60, rating: 4.79, reviewCount: 4301, inclusions: ["Alignment", "Hinge tightening", "Lock check"], exclusions: ["Door frame replacement"], imageUrl: "https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=600&q=80" },
  { id: "s14", name: "Furniture Assembly", category: "carpentry", subcategory: "Furniture Assembly", description: "IKEA-style or flatpack furniture assembly with hardware tightening.", basePrice: 499, duration: 120, rating: 4.84, reviewCount: 8102, inclusions: ["Assembly per piece", "Hardware tightening", "Level check"], exclusions: ["Delivery of furniture"], imageUrl: "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=600&q=80" },

  // Painting
  { id: "s15", name: "Single Room Painting", category: "painting", subcategory: "Single Room Painting", description: "2-coat interior emulsion painting with putty and primer. Includes ceiling.", basePrice: 3499, discountedPrice: 2999, duration: 480, rating: 4.88, reviewCount: 6201, inclusions: ["Putty", "Primer", "2-coat paint", "Ceiling"], exclusions: ["Furniture shifting", "Exterior walls"], imageUrl: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=600&q=80" },
  { id: "s16", name: "Waterproofing Treatment", category: "painting", subcategory: "Waterproofing", description: "Crystalline waterproofing for terrace, bathroom, or kitchen slab.", basePrice: 5999, duration: 360, rating: 4.91, reviewCount: 2903, inclusions: ["Surface prep", "Crystalline coat", "Top coat"], exclusions: ["Tile removal"], imageUrl: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80" },

  // Pest Control
  { id: "s21", name: "Cockroach & Ant Control", category: "pest-control", subcategory: "Cockroach Control", description: "Odorless herbal gel application in kitchen, cabinets, and drain inlets. 100% safe for children.", basePrice: 899, discountedPrice: 699, duration: 60, rating: 4.89, reviewCount: 6150, inclusions: ["Odorless gel treatment", "Drain spray", "Cabinet baiting"], exclusions: ["Bed bug treatment"], imageUrl: "https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?auto=format&fit=crop&w=800&q=80", isMostBooked: true },
  { id: "s22", name: "Termite Control Treatment", category: "pest-control", subcategory: "Termite Treatment", description: "Chemical barrier drilling and injection treatment for doors, wooden furniture, and walls.", basePrice: 2499, discountedPrice: 1999, duration: 180, rating: 4.94, reviewCount: 3820, inclusions: ["Drill & fill treatment", "1-Year Warranty", "Wood spray"], exclusions: ["Furniture replacement"], imageUrl: "https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=600&q=80" },
];

// ─── Membership Plans ──────────────────────────────────────────────────────

export const MEMBERSHIP_PLANS = [
  {
    id: "FREE" as const,
    name: "Free",
    price: 0,
    period: null,
    color: "#6B7280",
    features: ["Standard service rates", "Basic customer support", "3-month service warranty"],
    cta: "Current Plan",
  },
  {
    id: "SMART_CARE" as const,
    name: "Smart Care",
    price: 999,
    period: "year",
    color: "#4F46E5",
    features: [
      "10% labor discount on all services",
      "1 free Home Safety Inspection/year",
      "2x warranty (6 months)",
      "Priority booking slots",
      "Dedicated support line",
    ],
    cta: "Get Smart Care",
    badge: "Popular",
  },
  {
    id: "FAMILY_CARE_PLUS" as const,
    name: "Family Care Plus",
    price: 2499,
    period: "year",
    color: "#059669",
    features: [
      "20% labor discount on all services",
      "2 free Home Safety Inspections/year",
      "1-year full warranty",
      "Emergency priority dispatch (<2h SLA)",
      "Family member sub-profiles",
      "Dedicated relationship manager",
    ],
    cta: "Get Family Care Plus",
    badge: "Best Value",
  },
];

// ─── Booking Status Steps ──────────────────────────────────────────────────

export const BOOKING_STEPS = [
  { status: "BOOKING_CONFIRMED",    label: "Booking Confirmed",    description: "Your booking has been placed successfully." },
  { status: "TECHNICIAN_ASSIGNED",  label: "Technician Assigned",  description: "A verified technician has been assigned." },
  { status: "ON_THE_WAY",           label: "On the Way",           description: "Your technician is heading to your location." },
  { status: "JOB_STARTED",          label: "Job Started",          description: "Work has begun after OTP verification." },
  { status: "JOB_COMPLETED",        label: "Job Completed",        description: "Work completed with photo verification." },
  { status: "PAYMENT_SETTLED",      label: "Payment Settled",      description: "Payment processed. Rate your experience." },
] as const;

// ─── Price Multipliers ─────────────────────────────────────────────────────

export const MEMBERSHIP_DISCOUNT: Record<string, number> = {
  FREE: 0,
  SMART_CARE: 0.10,
  FAMILY_CARE_PLUS: 0.20,
};

// ─── App City Config ───────────────────────────────────────────────────────
// HomiesApp currently serves Prayagraj, Uttar Pradesh only.

export const CITY_CONFIG = {
  city:  "Prayagraj",
  state: "Uttar Pradesh",
  defaultPincode: "211001",
  defaultLocality: "Civil Lines",
};

// ─── Prayagraj Service Areas ───────────────────────────────────────────────
// All active localities/areas where HomiesApp provides services in Prayagraj.

export const METRO_CITIES = [
  { city: "Civil Lines",       pincode: "211001" },
  { city: "Allahpur",          pincode: "211003" },
  { city: "Mumfordganj",       pincode: "211002" },
  { city: "George Town",       pincode: "211002" },
  { city: "Colonelganj",       pincode: "211002" },
  { city: "Lukergunj",         pincode: "211001" },
  { city: "Tagore Town",       pincode: "211002" },
  { city: "Katra",             pincode: "211002" },
  { city: "Thornhill Road",    pincode: "211001" },
  { city: "Stanley Road",      pincode: "211001" },
  { city: "Bahadurganj",       pincode: "211003" },
  { city: "Daraganj",          pincode: "211006" },
  { city: "Arail",             pincode: "211010" },
  { city: "Naini",             pincode: "211008" },
  { city: "Phaphamau",         pincode: "211013" },
  { city: "Jhunsi",            pincode: "211019" },
  { city: "Bamrauli",          pincode: "211012" },
  { city: "Karaili",           pincode: "211003" },
  { city: "Salori",            pincode: "211003" },
  { city: "Ashok Nagar",       pincode: "211001" },
  { city: "Khuldabad",         pincode: "211003" },
  { city: "Preetam Nagar",     pincode: "211010" },
  { city: "Teliyarganj",       pincode: "211004" },
  { city: "Muthiganj",         pincode: "211003" },
  { city: "Atala",             pincode: "211003" },
  { city: "Rasulabad",         pincode: "211004" },
  { city: "Chak",              pincode: "211007" },
  { city: "Kalyanpur",         pincode: "211011" },
  { city: "Soraon",            pincode: "212502" },
  { city: "Handia",            pincode: "221503" },
  { city: "Meja",              pincode: "212305" },
  { city: "Shankargarh",       pincode: "212108" },
  { city: "Koraon",            pincode: "212306" },
  { city: "Jasra",             pincode: "212107" },
  { city: "Pratappur",         pincode: "212111" },
  { city: "Bara",              pincode: "212109" },
  { city: "Karchhana",         pincode: "212302" },
  { city: "Sirsa",             pincode: "212301" },
];
