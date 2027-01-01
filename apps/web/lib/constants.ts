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
    "id": "electrical",
    "label": "Electrician",
    "color": "#F59E0B",
    "bgColor": "#FEF3C7",
    "subcategories": [
      "Fan Installation",
      "Switch / Socket Repair",
      "Switchboard Installation",
      "Wiring & Conduit",
      "MCB / Fuse Box",
      "Inverter & Battery",
      "CCTV Installation",
      "Appliance & TV Fitting"
    ]
  },
  {
    "id": "plumbing",
    "label": "Plumbing",
    "color": "#3B82F6",
    "bgColor": "#DBEAFE",
    "subcategories": [
      "Pipe Leakage",
      "Tap / Faucet Repair",
      "Toilet Repair",
      "Geyser Installation",
      "Water Tank Cleaning",
      "Drainage Blockage",
      "Kitchen Sink",
      "Water Motor & Pump"
    ]
  },
  {
    "id": "cleaning",
    "label": "Cleaning",
    "color": "#10B981",
    "bgColor": "#D1FAE5",
    "subcategories": [
      "Full Home Deep Clean",
      "Kitchen Deep Clean",
      "Bathroom Sanitisation",
      "Sofa & Carpet Cleaning",
      "Water Tank Cleaning",
      "Post-Construction Clean",
      "Appliance & Add-On Cleaning"
    ]
  },
  {
    "id": "appliances",
    "label": "AC & Appliances",
    "color": "#6366F1",
    "bgColor": "#EEF2FF",
    "subcategories": [
      "AC Service & Repair",
      "AC Installation",
      "RO Service",
      "Refrigerator Repair",
      "Washing Machine Repair",
      "Microwave Repair",
      "Geyser Repair",
      "Chimney & Kitchen Appliances"
    ]
  },
  {
    "id": "carpentry",
    "label": "Carpentry",
    "color": "#92400E",
    "bgColor": "#FEF3C7",
    "subcategories": [
      "Door / Window Repair",
      "Furniture Assembly",
      "Wardrobe Installation",
      "Wall Shelving",
      "False Ceiling",
      "Bed Frame Repair",
      "Cupboard & Wardrobe"
    ]
  },
  {
    "id": "painting",
    "label": "Painting",
    "color": "#EC4899",
    "bgColor": "#FCE7F3",
    "subcategories": [
      "Full Home Painting",
      "Single Room Painting",
      "Exterior Painting",
      "Texture Painting",
      "Waterproofing",
      "Touch-up Painting"
    ]
  },
  {
    "id": "pest-control",
    "label": "Pest Control",
    "color": "#EF4444",
    "bgColor": "#FEE2E2",
    "subcategories": [
      "Cockroach Control",
      "Bed Bug Treatment",
      "Termite Treatment",
      "Mosquito Control",
      "Rodent Control",
      "General Pest Control"
    ]
  }
];

// ─── Service Catalog (153 Verified Rate-Card SKUs) ──────────────────────────

export const SERVICES: Service[] = [
  {
    "id": "s1",
    "name": "Fan Installation",
    "category": "electrical",
    "subcategory": "Fan Installation",
    "description": "Basic ceiling fan installation with standard mounting. Balancing or regulator extras disclosed upfront.",
    "basePrice": 75,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Basic installation of 1 fan",
      "Standard safety mounting",
      "Operational test"
    ],
    "exclusions": [
      "Fan unit & downrod",
      "Balancing or regulator work extra",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=600&q=80",
    "isMostBooked": true
  },
  {
    "id": "s3",
    "name": "MCB Installation & Repair",
    "category": "electrical",
    "subcategory": "MCB / Fuse Box",
    "description": "Basic single-pole MCB installation and fault check. Replacement MCB parts and main panel work quoted extra.",
    "basePrice": 85,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Basic single-pole MCB install",
      "Earthing & continuity check",
      "Load check"
    ],
    "exclusions": [
      "Replacement MCB & panel parts",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80",
    "isMostBooked": true
  },
  {
    "id": "s17",
    "name": "Inverter & Battery Servicing",
    "category": "electrical",
    "subcategory": "Inverter & Battery",
    "description": "Basic battery terminal cleaning and distilled water top-up check. Advanced full load test at ₹199.",
    "basePrice": 115,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Terminal cleaning",
      "Distilled water top-up check",
      "Voltage check"
    ],
    "exclusions": [
      "Distilled water bottle & replacement battery",
      "Full load diagnostic extra",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1590247813693-5541d1c609fd?auto=format&fit=crop&w=800&q=80",
    "isMostBooked": true
  },
  {
    "id": "s2",
    "name": "Switchboard Installation",
    "category": "electrical",
    "subcategory": "Switch / Socket Repair",
    "description": "Listed switchboard installation at existing wiring point. Board and cable materials excluded unless supplied.",
    "basePrice": 140,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Standard switchboard mounting",
      "Point connection & safety check"
    ],
    "exclusions": [
      "Switchboard unit, wiring & masonry cutting",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "s4",
    "name": "CCTV Camera Installation",
    "category": "electrical",
    "subcategory": "CCTV Installation",
    "description": "CCTV camera installation package with DVR setup and mobile app configuration. Multi-camera DVR extensions quoted separately.",
    "basePrice": 999,
    "discountedPrice": 799,
    "duration": 120,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Camera mounting & wiring",
      "DVR setup & mobile app check"
    ],
    "exclusions": [
      "Camera, DVR & storage drive",
      "Extra cable length beyond package",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "el-006",
    "name": "Switch/socket replacement",
    "category": "electrical",
    "subcategory": "Switch / Socket Repair",
    "description": "Like-for-like replacement of one damaged modular or regular switch/socket. Spare part extra.",
    "basePrice": 40,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Removal of faulty unit",
      "Like-for-like replacement",
      "Load check"
    ],
    "exclusions": [
      "Switch/socket part",
      "Concealed box rework",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "el-007",
    "name": "Switchboard/switchbox repair",
    "category": "electrical",
    "subcategory": "Switch / Socket Repair",
    "description": "Minor switchboard alignment, loose wire tightening, or faceplate repair. New board/material extra.",
    "basePrice": 65,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Loose connection check",
      "Minor board & box repair",
      "Safety test"
    ],
    "exclusions": [
      "New switchboard or wall cutting",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "el-008",
    "name": "Fan uninstallation",
    "category": "electrical",
    "subcategory": "Fan Installation",
    "description": "Safe removal of one accessible ceiling or wall fan with wire capping.",
    "basePrice": 55,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Safe dismantling of 1 fan",
      "Wire insulation & capping"
    ],
    "exclusions": [
      "Reinstallation at another spot",
      "High-ceiling scaffolding",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "el-009",
    "name": "Fan repair",
    "category": "electrical",
    "subcategory": "Fan Installation",
    "description": "Inspection and basic repair for slow speed, noise, or wiring faults. Capacitor/motor parts extra.",
    "basePrice": 90,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Motor & wiring check",
      "Basic fault repair",
      "Speed test"
    ],
    "exclusions": [
      "Capacitor, bearing & coil rewinding parts",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "el-010",
    "name": "Fan regulator repair/replacement",
    "category": "electrical",
    "subcategory": "Fan Installation",
    "description": "Repair or replacement of one fan speed regulator in an existing switchboard. Regulator part extra.",
    "basePrice": 40,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Faulty regulator check",
      "Replacement & speed verification"
    ],
    "exclusions": [
      "Regulator unit",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "el-011",
    "name": "Bulb/tubelight holder installation",
    "category": "electrical",
    "subcategory": "Wiring & Conduit",
    "description": "Installation of one bulb holder or batten tubelight holder at an existing electrical point.",
    "basePrice": 55,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Mounting 1 holder/fitting",
      "Point connection & test"
    ],
    "exclusions": [
      "Bulb, tubelight or holder material",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "el-012",
    "name": "New external wiring (per 5m)",
    "category": "electrical",
    "subcategory": "Wiring & Conduit",
    "description": "Surface conduit/casing external wiring installation per 5-meter span. Cable/conduit material separate.",
    "basePrice": 75,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Routing up to 5m external wiring",
      "Termination & continuity check"
    ],
    "exclusions": [
      "Cable, casing & clips material",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "el-013",
    "name": "New internal wiring (per 5m)",
    "category": "electrical",
    "subcategory": "Wiring & Conduit",
    "description": "Concealed/internal wire pulling per 5-meter span through existing conduit. Wall cutting/finishing extra.",
    "basePrice": 135,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Concealed wire drawing (up to 5m)",
      "Continuity & polarity test"
    ],
    "exclusions": [
      "Wire material",
      "Wall chasing/plaster finishing",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "el-014",
    "name": "Doorbell installation",
    "category": "electrical",
    "subcategory": "Wiring & Conduit",
    "description": "Standard wired or wireless doorbell installation and ring testing. Doorbell unit extra.",
    "basePrice": 50,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Doorbell & push-button mount",
      "Point test"
    ],
    "exclusions": [
      "Doorbell unit & extra wire beyond point",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "el-015",
    "name": "Single-pole MCB installation",
    "category": "electrical",
    "subcategory": "MCB / Fuse Box",
    "description": "Installation of one single-pole MCB inside an accessible distribution board. MCB material extra.",
    "basePrice": 80,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Single-pole MCB mounting",
      "Circuit load check"
    ],
    "exclusions": [
      "MCB unit & busbar parts",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "el-016",
    "name": "Double-pole MCB installation",
    "category": "electrical",
    "subcategory": "MCB / Fuse Box",
    "description": "Installation of one double-pole main isolator MCB inside an accessible box. MCB material extra.",
    "basePrice": 125,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Double-pole MCB installation",
      "Phase/neutral polarity check"
    ],
    "exclusions": [
      "MCB unit & enclosure box",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "el-017",
    "name": "MCB/fuse replacement",
    "category": "electrical",
    "subcategory": "MCB / Fuse Box",
    "description": "Replacement of one tripped or burnt MCB/fuse with load verification. Replacement component extra.",
    "basePrice": 65,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Faulty fuse/MCB removal",
      "Replacement & power restoration"
    ],
    "exclusions": [
      "Replacement MCB/fuse unit",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "el-018",
    "name": "Submeter installation",
    "category": "electrical",
    "subcategory": "MCB / Fuse Box",
    "description": "Single-phase submeter mounting and incoming/outgoing load connection. Meter & wiring extra.",
    "basePrice": 185,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Submeter wall mounting",
      "Input/output wiring connection"
    ],
    "exclusions": [
      "Submeter device & extra cables",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "el-019",
    "name": "Inverter installation",
    "category": "electrical",
    "subcategory": "Inverter & Battery",
    "description": "Standard single-battery inverter connection to existing inverter wiring line. Batteries/cables extra.",
    "basePrice": 310,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Inverter & battery terminal hookup",
      "Backup changeover test"
    ],
    "exclusions": [
      "Inverter, battery & new backup wiring",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1590247813693-5541d1c609fd?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "el-020",
    "name": "Stabiliser installation",
    "category": "electrical",
    "subcategory": "Inverter & Battery",
    "description": "Wall mounting and input/output connection of one voltage stabiliser. Stabiliser & new wiring extra.",
    "basePrice": 100,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Wall mount / placement",
      "Voltage output check"
    ],
    "exclusions": [
      "Stabiliser unit & extra cable",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1590247813693-5541d1c609fd?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "el-021",
    "name": "Geyser installation (electrician category)",
    "category": "electrical",
    "subcategory": "Appliance & TV Fitting",
    "description": "Electrical power point & accessible geyser mounting support. Coordinate plumbing scope to avoid duplicate booking.",
    "basePrice": 335,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Geyser electrical connection",
      "MCB/plug safety check"
    ],
    "exclusions": [
      "Plumbing pipe alterations & spare parts",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "el-022",
    "name": "TV installation",
    "category": "electrical",
    "subcategory": "Appliance & TV Fitting",
    "description": "Basic wall-mount LED TV installation on brick/concrete wall. Bracket & special wall types may change scope.",
    "basePrice": 320,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Wall-mount bracket drilling",
      "TV hanging & level alignment"
    ],
    "exclusions": [
      "Wall-mount bracket & HDMI cables",
      "Tile/marble/gypsum special anchors",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "el-023",
    "name": "TV uninstallation",
    "category": "electrical",
    "subcategory": "Appliance & TV Fitting",
    "description": "Safe removal of one wall-mounted TV and bracket dismantling.",
    "basePrice": 115,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Safe TV & bracket removal",
      "Cable disconnection"
    ],
    "exclusions": [
      "Re-installation & packaging boxes",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "el-024",
    "name": "Wi-Fi CCTV single-camera installation",
    "category": "electrical",
    "subcategory": "CCTV Installation",
    "description": "Mounting and mobile app pairing for one standalone Wi-Fi smart camera (not multi-camera DVR setup).",
    "basePrice": 190,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "1 Wi-Fi camera wall mounting",
      "Power & app Wi-Fi setup"
    ],
    "exclusions": [
      "Camera, SD card & power extension",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "s5",
    "name": "Pipe Leakage Repair",
    "category": "plumbing",
    "subcategory": "Pipe Leakage",
    "description": "Starting labour rate for visible pipe leakage repair and joint sealing (up to 60 mins). Concealed leaks quoted post-inspection.",
    "basePrice": 349,
    "discountedPrice": 249,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Visible leak diagnosis",
      "Joint sealing (up to 60 mins)",
      "Pressure test"
    ],
    "exclusions": [
      "Concealed wall-breaking leaks",
      "Pipe & fitting materials",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=600&q=80",
    "isMostBooked": true
  },
  {
    "id": "s6",
    "name": "Toilet Flush Repair",
    "category": "plumbing",
    "subcategory": "Toilet Repair",
    "description": "Basic flush valve adjustment and minor cistern repair. Full mechanism replacement & spare parts extra.",
    "basePrice": 105,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Flush mechanism check",
      "Basic valve/float adjustment",
      "Leak check"
    ],
    "exclusions": [
      "New flush kit, syphon or ceramic work",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "s7",
    "name": "Geyser Installation",
    "category": "plumbing",
    "subcategory": "Geyser Installation",
    "description": "Standard accessible wall-mount geyser installation with existing inlet/outlet connections.",
    "basePrice": 335,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Standard wall mounting",
      "Inlet/outlet pipe connection",
      "Safety valve check"
    ],
    "exclusions": [
      "Geyser unit & connection pipes",
      "Plumbing/electrical alterations",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "s18",
    "name": "Water Tank Cleaning (1000L)",
    "category": "plumbing",
    "subcategory": "Water Tank Cleaning",
    "description": "Cleaning and disinfection for one accessible 1000L overhead/loft water tank with draining & scrubbing.",
    "basePrice": 799,
    "discountedPrice": 599,
    "duration": 90,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Sludge draining",
      "Manual/pressure wall scrub",
      "Disinfection rinse"
    ],
    "exclusions": [
      "Broken tank lid/pipe repairs",
      "High-elevation scaffolding",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1542013936693-884638332954?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "pl-005",
    "name": "Tap repair",
    "category": "plumbing",
    "subcategory": "Tap / Faucet Repair",
    "description": "Basic dripping tap washer/spindle repair for one accessible tap. Replacement cartridge/tap extra.",
    "basePrice": 40,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Washer/spindle check",
      "Basic leak repair",
      "Flow test"
    ],
    "exclusions": [
      "Tap unit or ceramic cartridge",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "pl-006",
    "name": "Flush tank repair",
    "category": "plumbing",
    "subcategory": "Toilet Repair",
    "description": "Basic flush tank lever, washer, or fill-valve adjustment. Replacement spare parts billed extra.",
    "basePrice": 105,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Cistern inspection",
      "Basic lever/valve adjustment",
      "Refill check"
    ],
    "exclusions": [
      "Flush valve/ballcock spare parts",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "pl-007",
    "name": "Toilet seat cover installation",
    "category": "plumbing",
    "subcategory": "Toilet Repair",
    "description": "Installation of one western commode seat cover with hinge alignment. Seat cover material extra.",
    "basePrice": 80,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Old seat removal",
      "New seat cover alignment & fitting"
    ],
    "exclusions": [
      "Toilet seat cover & special hinges",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "pl-008",
    "name": "Tap installation/replacement",
    "category": "plumbing",
    "subcategory": "Tap / Faucet Repair",
    "description": "Installation or replacement of one wall/sink bib tap or angle cock. Tap and Teflon/connector extra.",
    "basePrice": 99,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Old tap removal",
      "New tap sealing & fitting",
      "Leak check"
    ],
    "exclusions": [
      "Tap unit & extension nipples",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "pl-009",
    "name": "Washbasin installation",
    "category": "plumbing",
    "subcategory": "Kitchen Sink",
    "description": "Wall-mounted washbasin installation including waste coupling setup. Basin, brackets & trap extra.",
    "basePrice": 299,
    "duration": 90,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Washbasin bracket & wall mount",
      "Waste pipe connection & leak test"
    ],
    "exclusions": [
      "Washbasin, bottle trap, brackets & silicone",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "pl-010",
    "name": "Shower installation",
    "category": "plumbing",
    "subcategory": "Tap / Faucet Repair",
    "description": "Installation of one overhead shower arm and shower head at an existing concealed point. Hardware extra.",
    "basePrice": 149,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Shower arm & rose fitting",
      "Seal check & spray test"
    ],
    "exclusions": [
      "Shower set & concealed diverter rework",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "pl-011",
    "name": "Drain / washbasin blockage clearing",
    "category": "plumbing",
    "subcategory": "Drainage Blockage",
    "description": "Clearing standard trap or sink/bathroom drain clog. Severe main-line blockage quoted post-inspection.",
    "basePrice": 199,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Trap & drain line clearing",
      "Water flow verification"
    ],
    "exclusions": [
      "Main sewer line excavation/hydro-jetting",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "pl-012",
    "name": "Water tank cleaning 500L",
    "category": "plumbing",
    "subcategory": "Water Tank Cleaning",
    "description": "Defined scrubbing, sludge removal, and disinfection for one accessible 500L storage tank.",
    "basePrice": 449,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Sludge drainage",
      "Interior scrub & disinfection",
      "Final clean rinse"
    ],
    "exclusions": [
      "Plumbing valve replacement & repairs",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1542013936693-884638332954?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "pl-013",
    "name": "Water tank cleaning 1500L",
    "category": "plumbing",
    "subcategory": "Water Tank Cleaning",
    "description": "Multi-step sediment cleaning and disinfection for one accessible 1500L overhead water tank.",
    "basePrice": 799,
    "duration": 120,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Sludge & algae scrub",
      "Sanitisation rinse",
      "Final flow check"
    ],
    "exclusions": [
      "Tank lid/crack structural repair",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1542013936693-884638332954?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "pl-014",
    "name": "Water tank cleaning 2000L",
    "category": "plumbing",
    "subcategory": "Water Tank Cleaning",
    "description": "Heavy-capacity cleaning and disinfection for one accessible 2000L tank with verified safe access.",
    "basePrice": 999,
    "duration": 150,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Complete sludge removal",
      "Interior scrubbing & disinfection",
      "Final rinse"
    ],
    "exclusions": [
      "Ladder/scaffolding beyond standard roof access",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1542013936693-884638332954?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "pl-015",
    "name": "Water motor/pump inspection",
    "category": "plumbing",
    "subcategory": "Water Motor & Pump",
    "description": "Diagnosis of pressure loss, air lock, or capacitor/wiring symptoms on domestic water pump. Repair extra.",
    "basePrice": 199,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Suction & pressure diagnosis",
      "Air-lock & motor check"
    ],
    "exclusions": [
      "Motor rewinding, seal kit & parts",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "pl-016",
    "name": "Water motor installation",
    "category": "plumbing",
    "subcategory": "Water Motor & Pump",
    "description": "Installation of one domestic booster/monoblock water pump at prepared base. Pump, wiring & pipes extra.",
    "basePrice": 499,
    "duration": 90,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Pump placement & inlet/outlet union fit",
      "Priming & flow test"
    ],
    "exclusions": [
      "Water motor, non-return valve, wiring & pipes",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "pl-017",
    "name": "Overhead tank float valve replacement",
    "category": "plumbing",
    "subcategory": "Water Tank Cleaning",
    "description": "Replacement of one overflow float/ballcock valve inside overhead water tank. Valve material extra.",
    "basePrice": 249,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Old float valve removal",
      "New float valve level adjustment"
    ],
    "exclusions": [
      "Float valve unit",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1542013936693-884638332954?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "pl-018",
    "name": "Water pipeline leak detection",
    "category": "plumbing",
    "subcategory": "Pipe Leakage",
    "description": "Diagnostic pressure & isolation testing to pinpoint hidden dampness or leak source. Concealed repair extra.",
    "basePrice": 299,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Line pressure isolation check",
      "Source identification report"
    ],
    "exclusions": [
      "Tile breaking & concealed repair",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "s8",
    "name": "Full Home Deep Clean",
    "category": "cleaning",
    "subcategory": "Full Home Deep Clean",
    "description": "Full home deep cleaning pilot for standard furnished/occupied flat (floor scrub, bathrooms, kitchen, dusting).",
    "basePrice": 2499,
    "discountedPrice": 1999,
    "duration": 300,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Floor scrubbing & mopping",
      "Bathroom descaling",
      "Kitchen surface degreasing",
      "Dusting of fans & fixtures"
    ],
    "exclusions": [
      "Carpet extraction & terrace washing",
      "Hard cement/paint stain removal",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80",
    "isMostBooked": true
  },
  {
    "id": "s9",
    "name": "Sofa Cleaning (3-Seater)",
    "category": "cleaning",
    "subcategory": "Sofa & Carpet Cleaning",
    "description": "Vacuuming and foam/wet extraction for 1 standard 3-seater fabric sofa. Natural drying 3–4 hrs; old dye stains excluded.",
    "basePrice": 799,
    "discountedPrice": 649,
    "duration": 90,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Dry vacuuming",
      "Shampoo foam scrub",
      "Wet vacuum extraction"
    ],
    "exclusions": [
      "Leather conditioning",
      "Permanent ink/bleach stains",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "s19",
    "name": "Kitchen Deep Clean",
    "category": "cleaning",
    "subcategory": "Kitchen Deep Clean",
    "description": "Narrow-scope kitchen deep clean covering tiles, slab, exterior cabinets, sink, and gas stove degreasing.",
    "basePrice": 1199,
    "discountedPrice": 999,
    "duration": 150,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Wall tile & slab degreasing",
      "Exterior cabinet wipe",
      "Sink & stove cleaning"
    ],
    "exclusions": [
      "Inside-cabinet unloading & chimney dismantling",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-004",
    "name": "Classic bathroom cleaning",
    "category": "cleaning",
    "subcategory": "Bathroom Sanitisation",
    "description": "Hand scrubbing, descaling, and sanitisation for 1 standard bathroom. Heavy acid/hard-water pitting excluded.",
    "basePrice": 365,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Tiles, floor & WC scrub",
      "Basin & mirror wipe",
      "Tap descaling"
    ],
    "exclusions": [
      "Concealed drain repair & heavy lime restoration",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-005",
    "name": "Intense bathroom cleaning",
    "category": "cleaning",
    "subcategory": "Bathroom Sanitisation",
    "description": "Machine-assisted floor scrubbing and deep descaling for 1 standard bathroom. Heavy permanent stain exclusions apply.",
    "basePrice": 440,
    "duration": 75,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Machine floor scrubbing",
      "Wall tile & exhaust wipe",
      "Fixture & WC sanitisation"
    ],
    "exclusions": [
      "Epoxy grouting & plumbing repair",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-006",
    "name": "Move-in bathroom cleaning",
    "category": "cleaning",
    "subcategory": "Bathroom Sanitisation",
    "description": "Deep sanitisation for 1 empty/unused standard bathroom prior to move-in.",
    "basePrice": 490,
    "duration": 90,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Full floor, wall & shelf scrub",
      "Cabinet exterior/interior wipe",
      "Fixture shine"
    ],
    "exclusions": [
      "Post-renovation paint/cement scraping",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-007",
    "name": "2-bathroom classic combo",
    "category": "cleaning",
    "subcategory": "Bathroom Sanitisation",
    "description": "Classic cleaning and sanitisation for 2 standard residential bathrooms in one visit.",
    "basePrice": 675,
    "duration": 105,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "2 standard bathrooms manual scrub",
      "WC, basin & tile sanitisation"
    ],
    "exclusions": [
      "Extra balconies & heavy scale restoration",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-008",
    "name": "3-bathroom classic combo",
    "category": "cleaning",
    "subcategory": "Bathroom Sanitisation",
    "description": "Classic cleaning and sanitisation for 3 standard residential bathrooms in one visit.",
    "basePrice": 985,
    "duration": 150,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "3 standard bathrooms manual scrub",
      "WC, sink & fixture polish"
    ],
    "exclusions": [
      "Acid-damaged marble/stone",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-009",
    "name": "2-bathroom intense combo",
    "category": "cleaning",
    "subcategory": "Bathroom Sanitisation",
    "description": "Machine-scrubbed intense cleaning for 2 standard bathrooms in one visit.",
    "basePrice": 815,
    "duration": 135,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Machine scrubbing (2 bathrooms)",
      "Deep descaling & mirror shine"
    ],
    "exclusions": [
      "Structural leaks & permanent stain removal",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-010",
    "name": "3-bathroom intense combo",
    "category": "cleaning",
    "subcategory": "Bathroom Sanitisation",
    "description": "Machine-scrubbed intense cleaning for 3 standard bathrooms in one visit.",
    "basePrice": 1190,
    "duration": 180,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Machine scrubbing (3 bathrooms)",
      "Full tile & sanitaryware clean"
    ],
    "exclusions": [
      "Post-construction cement scraping",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-011",
    "name": "Complete kitchen cleaning",
    "category": "cleaning",
    "subcategory": "Kitchen Deep Clean",
    "description": "Complete kitchen cleaning for standard modular kitchens including interior cabinet wipe (empty cabinets) and floor.",
    "basePrice": 1780,
    "duration": 180,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Cabinet interior/exterior wipe",
      "Slab, backsplash & floor scrub",
      "Exhaust & stove degrease"
    ],
    "exclusions": [
      "Chimney motor overhaul & fridge interior",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-012",
    "name": "Chimney cleaning",
    "category": "cleaning",
    "subcategory": "Kitchen Deep Clean",
    "description": "Exterior body and mesh/baffle filter degreasing for 1 kitchen chimney (motor disassembly excluded unless stated).",
    "basePrice": 505,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Mesh/baffle filter degrease",
      "Outer hood wipe & oil cup clean"
    ],
    "exclusions": [
      "Electrical PCB/motor repair",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-013",
    "name": "Fridge cleaning",
    "category": "cleaning",
    "subcategory": "Appliance & Add-On Cleaning",
    "description": "Interior shelf/gasket wet wipe and exterior cleaning for 1 emptied fridge. Defrosting & repair excluded.",
    "basePrice": 335,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Removable tray & shelf wash",
      "Door gasket & exterior wipe"
    ],
    "exclusions": [
      "Gas refill, defrost repair & food emptying",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-014",
    "name": "Ceiling fan cleaning",
    "category": "cleaning",
    "subcategory": "Appliance & Add-On Cleaning",
    "description": "Blade and canopy wet/dry cleaning for 1 ceiling fan within standard ladder reach.",
    "basePrice": 80,
    "duration": 20,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Blade & motor housing wipe",
      "Cobweb clear around canopy"
    ],
    "exclusions": [
      "Double-height ceilings without access",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-015",
    "name": "Kitchen sink cleaning",
    "category": "cleaning",
    "subcategory": "Kitchen Deep Clean",
    "description": "Descaling and degreasing of 1 kitchen sink and faucet exterior. Plumbing repair excluded.",
    "basePrice": 80,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Sink basin scrub",
      "Stain & grease removal"
    ],
    "exclusions": [
      "Drain pipe unclogging",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-016",
    "name": "Gas stove cleaning",
    "category": "cleaning",
    "subcategory": "Kitchen Deep Clean",
    "description": "Surface and burner drip-tray degreasing for 1 domestic gas stove. Burner jet repair excluded.",
    "basePrice": 80,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Top glass/steel degrease",
      "Burner ring wipe"
    ],
    "exclusions": [
      "Gas leak or ignition repair",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-017",
    "name": "Microwave cleaning",
    "category": "cleaning",
    "subcategory": "Appliance & Add-On Cleaning",
    "description": "Food-safe degreasing of microwave cavity, glass turntable, and door exterior. Repair excluded.",
    "basePrice": 165,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Interior steam/wipe",
      "Turntable & outer panel clean"
    ],
    "exclusions": [
      "Magnetron/touchpad repair",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-018",
    "name": "Cobweb dusting up to 1 room",
    "category": "cleaning",
    "subcategory": "Appliance & Add-On Cleaning",
    "description": "Wall corner, ceiling molding, and cornice cobweb removal for 1 standard height room.",
    "basePrice": 165,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Full ceiling corner sweep",
      "Wall edge & window grill dust"
    ],
    "exclusions": [
      "Double-height staircases",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-019",
    "name": "Washbasin cleaning add-on",
    "category": "cleaning",
    "subcategory": "Bathroom Sanitisation",
    "description": "Add-on descaling and mirror/pedestal clean for 1 extra washbasin.",
    "basePrice": 75,
    "duration": 20,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Basin scrub & chrome shine"
    ],
    "exclusions": [
      "Standalone visit without primary booking",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-020",
    "name": "Mirror cleaning add-on",
    "category": "cleaning",
    "subcategory": "Bathroom Sanitisation",
    "description": "Streak-free cleaning for 1 additional vanity or dressing mirror.",
    "basePrice": 50,
    "duration": 15,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Glass polish & frame wipe"
    ],
    "exclusions": [
      "Mirror mounting or glass polishing of scratches",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-021",
    "name": "Glass partition cleaning",
    "category": "cleaning",
    "subcategory": "Appliance & Add-On Cleaning",
    "description": "Water-spot scrub and squeegee clean for 1 bathroom glass partition panel.",
    "basePrice": 55,
    "duration": 25,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Hard-water spray & wipe",
      "Frame edge clean"
    ],
    "exclusions": [
      "Etched/permanently frosted scale",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-022",
    "name": "Door cleaning add-on",
    "category": "cleaning",
    "subcategory": "Appliance & Add-On Cleaning",
    "description": "Wet/dry wipe and handle sanitisation for 1 wooden or flush door (paint stains excluded).",
    "basePrice": 75,
    "duration": 20,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Both sides wipe",
      "Hinge edge & handle clean"
    ],
    "exclusions": [
      "Polishing & permanent adhesive removal",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-023",
    "name": "Appliance cleaning package",
    "category": "cleaning",
    "subcategory": "Kitchen Deep Clean",
    "description": "Combo exterior/interior cleaning for chimney, fridge, gas stove, and microwave in one visit.",
    "basePrice": 930,
    "duration": 120,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Chimney exterior/filter clean",
      "Fridge, microwave & gas stove clean"
    ],
    "exclusions": [
      "Appliance repairs & spare parts",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-024",
    "name": "OTG cleaning",
    "category": "cleaning",
    "subcategory": "Appliance & Add-On Cleaning",
    "description": "Baked-on grease degreasing for OTG tray, rack, interior walls, and door glass.",
    "basePrice": 335,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Rack & tray soak scrub",
      "Cavity & glass degreasing"
    ],
    "exclusions": [
      "Heating element replacement",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-025",
    "name": "Air fryer cleaning",
    "category": "cleaning",
    "subcategory": "Appliance & Add-On Cleaning",
    "description": "Basket, crisper plate, and accessible upper-cavity degreasing for 1 air fryer.",
    "basePrice": 165,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Basket & tray degrease",
      "Accessible body wipe"
    ],
    "exclusions": [
      "Internal coil disassembly",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-026",
    "name": "Sofa cleaning 5-seater",
    "category": "cleaning",
    "subcategory": "Sofa & Carpet Cleaning",
    "description": "Deep dry vacuuming, foam scrub, and extraction for 1 standard 5-seater fabric sofa set (up to 5 cushions).",
    "basePrice": 999,
    "duration": 120,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Vacuuming & foam shampoo",
      "Wet extraction & deodorise"
    ],
    "exclusions": [
      "Leather/suede treatment & dye stains",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-027",
    "name": "Mattress cleaning single",
    "category": "cleaning",
    "subcategory": "Sofa & Carpet Cleaning",
    "description": "Single mattress both-side dry vacuuming and dry-foam sanitisation.",
    "basePrice": 399,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Both-side dust/mite vacuum",
      "Surface spot clean"
    ],
    "exclusions": [
      "Deep blood/urine stain bleach guarantee",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-028",
    "name": "Mattress cleaning double",
    "category": "cleaning",
    "subcategory": "Sofa & Carpet Cleaning",
    "description": "Double/king mattress both-side vacuuming and surface sanitisation.",
    "basePrice": 599,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Both-side high-suction vacuum",
      "Foam spot clean & deodorise"
    ],
    "exclusions": [
      "Liquid spill deep saturation",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-029",
    "name": "Carpet cleaning (per sq ft)",
    "category": "cleaning",
    "subcategory": "Sofa & Carpet Cleaning",
    "description": "Vacuuming and shampoo extraction priced per sq ft (minimum visit thresholds apply; delicate silk excluded).",
    "basePrice": 12,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Deep vacuum extraction",
      "Foam scrub per sq ft"
    ],
    "exclusions": [
      "Hand-knotted silk/antique rugs",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-030",
    "name": "Balcony cleaning",
    "category": "cleaning",
    "subcategory": "Appliance & Add-On Cleaning",
    "description": "Dry sweep, wet floor scrub, and railing/glass wipe for 1 standard residential balcony.",
    "basePrice": 299,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Floor wash & drain clear",
      "Railing & glass wipe"
    ],
    "exclusions": [
      "Exterior parapet outside building line",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-031",
    "name": "Full home bathroom add-on",
    "category": "cleaning",
    "subcategory": "Bathroom Sanitisation",
    "description": "Additional standard bathroom scrub when booked alongside a larger home cleaning package.",
    "basePrice": 299,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Extra bathroom full scrub"
    ],
    "exclusions": [
      "Standalone booking without full-home package",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-032",
    "name": "Water purifier exterior cleaning",
    "category": "cleaning",
    "subcategory": "Appliance & Add-On Cleaning",
    "description": "Body, drip tray, and faucet exterior sanitisation for 1 RO/UV unit (filter service not included).",
    "basePrice": 99,
    "duration": 20,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Outer body & dispenser clean"
    ],
    "exclusions": [
      "Internal candle/membrane servicing",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://5.imimg.com/data5/SELLER/Default/2023/7/328314794/BB/ZZ/WU/5750967/water-purifier-repair-service.jpg"
  },
  {
    "id": "cl-033",
    "name": "Kitchen chimney deep cleaning",
    "category": "cleaning",
    "subcategory": "Kitchen Deep Clean",
    "description": "Heavy-grease soaking and deep cleaning of chimney blower wheel/duct opening, mesh/baffle, and hood.",
    "basePrice": 799,
    "duration": 90,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Baffle & hood deep degreasing",
      "Accessible blower clean",
      "Oil collector clean"
    ],
    "exclusions": [
      "Motor/PCB repair & duct replacement",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-034",
    "name": "Move-in/move-out cleaning 1BHK",
    "category": "cleaning",
    "subcategory": "Full Home Deep Clean",
    "description": "Empty 1BHK deep clean before shifting in or handover (floor machine/manual scrub, 1 kitchen, 1 bath, windows).",
    "basePrice": 1499,
    "duration": 240,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "All rooms & windows scrub",
      "1 bathroom & empty kitchen",
      "Balcony wash"
    ],
    "exclusions": [
      "Post-construction paint/cement chiseling",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-035",
    "name": "Move-in/move-out cleaning 2BHK",
    "category": "cleaning",
    "subcategory": "Full Home Deep Clean",
    "description": "Empty 2BHK complete pre-move sanitisation covering bedrooms, hall, kitchen, up to 2 bathrooms, and glass.",
    "basePrice": 2199,
    "duration": 300,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "2 bedrooms & living area",
      "1 kitchen & up to 2 bathrooms",
      "Windows & floor scrub"
    ],
    "exclusions": [
      "Furniture unpacking & terrace waterproofing",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "cl-036",
    "name": "Move-in/move-out cleaning 3BHK",
    "category": "cleaning",
    "subcategory": "Full Home Deep Clean",
    "description": "Empty 3BHK comprehensive cleaning covering 3 rooms, living/dining, 1 kitchen, and up to 3 bathrooms.",
    "basePrice": 2999,
    "duration": 360,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "3 bedrooms & hall clean",
      "Kitchen & up to 3 bathrooms",
      "Window tracks & floors"
    ],
    "exclusions": [
      "Paint/putty removal from renovation",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "s10",
    "name": "AC Service (1.5 Ton Split)",
    "category": "appliances",
    "subcategory": "AC Service & Repair",
    "description": "Basic wet coil cleaning, filter wash, and drain line flush for 1 split AC (foam-jet SKU sold separately).",
    "basePrice": 449,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Evaporator & condenser coil wash",
      "Filter wash & drain clean",
      "Cooling & airflow check"
    ],
    "exclusions": [
      "Foam-jet sleeve wash & gas refill",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80",
    "isMostBooked": true
  },
  {
    "id": "s11",
    "name": "RO Water Purifier Service",
    "category": "appliances",
    "subcategory": "RO Service",
    "description": "RO purifier inspection and service labour including sediment wash and TDS check. Cartridges/membrane itemized extra.",
    "basePrice": 499,
    "discountedPrice": 399,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "System inspection",
      "Pre-filter housing wash",
      "TDS output check"
    ],
    "exclusions": [
      "Sediment, carbon & RO membrane parts",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://5.imimg.com/data5/SELLER/Default/2023/7/328314794/BB/ZZ/WU/5750967/water-purifier-repair-service.jpg",
    "isMostBooked": true
  },
  {
    "id": "s12",
    "name": "Refrigerator Repair",
    "category": "appliances",
    "subcategory": "Refrigerator Repair",
    "description": "Inspection and fault diagnosis for single/double-door refrigerator. Spare parts and repair work quoted for approval.",
    "basePrice": 599,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Compressor & relay check",
      "Thermostat & cooling diagnosis"
    ],
    "exclusions": [
      "Compressor, thermostat & gas refill parts",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://mygate.com/wp-content/uploads/2024/03/117.jpg",
    "isMostBooked": true
  },
  {
    "id": "s20",
    "name": "AC Gas Charging (R32/R410A)",
    "category": "appliances",
    "subcategory": "AC Service & Repair",
    "description": "Starting package for refrigerant leak check, nitrogen/vacuum test, and R32/R410A refill (full refill ₹2,550 if needed).",
    "basePrice": 2499,
    "discountedPrice": 1999,
    "duration": 120,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Leakage test",
      "Vacuuming",
      "Refrigerant refill & pressure check"
    ],
    "exclusions": [
      "Flare/brazing leak repair & copper pipe replacement",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://5.imimg.com/data5/KG/AE/ZV/SELLER-80759023/hitachi-split-ac-gas-charging.jpg",
    "isMostBooked": true
  },
  {
    "id": "ac-005",
    "name": "AC basic wet service (split)",
    "category": "appliances",
    "subcategory": "AC Service & Repair",
    "description": "Standard wet cleaning of indoor cooling coil, blower, filters, outdoor unit, and drain pipe.",
    "basePrice": 449,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Wet indoor & outdoor coil wash",
      "Filter & drain line clear"
    ],
    "exclusions": [
      "Foam-jet jacket service & spare parts",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ac-006",
    "name": "AC foam-jet service (split)",
    "category": "appliances",
    "subcategory": "AC Service & Repair",
    "description": "Anti-splash jacket foam-jet wash for deep coil, blower wheel, and outdoor condenser cleaning.",
    "basePrice": 530,
    "duration": 75,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Foam-jet jacket indoor wash",
      "High-pressure condenser wash",
      "Cooling check"
    ],
    "exclusions": [
      "Gas refill & PCB/capacitor repair",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ac-007",
    "name": "AC wet service (window)",
    "category": "appliances",
    "subcategory": "AC Service & Repair",
    "description": "Full pull-out wet wash (if accessible) for 1 window AC unit including fins, blower, and tray.",
    "basePrice": 399,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Body & coil wash",
      "Drain tray clear",
      "Airflow check"
    ],
    "exclusions": [
      "Cabinet carpentry & spare parts",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ac-008",
    "name": "AC installation (split)",
    "category": "appliances",
    "subcategory": "AC Installation",
    "description": "Starting labour charge for indoor/outdoor split AC mounting and standard flare connection. Piping/stand extra.",
    "basePrice": 680,
    "duration": 90,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Indoor plate & outdoor mounting",
      "Flare connection & vacuum/leak check"
    ],
    "exclusions": [
      "Copper pipe, drain hose, wall stand & core cutting",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ac-009",
    "name": "AC uninstallation",
    "category": "appliances",
    "subcategory": "AC Installation",
    "description": "Gas pump-down (when unit runs) and safe dismantling of indoor and outdoor split AC units.",
    "basePrice": 550,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Refrigerant lock-in",
      "Indoor/outdoor dismantling & port capping"
    ],
    "exclusions": [
      "Transport packaging & reinstallation",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ac-010",
    "name": "AC repair inspection",
    "category": "appliances",
    "subcategory": "AC Service & Repair",
    "description": "Technician visit for AC cooling, water-leak, or error-code diagnosis; repair quote provided upfront.",
    "basePrice": 199,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Error-code & gas pressure check",
      "Repair estimate"
    ],
    "exclusions": [
      "Parts & repair labour",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ac-011",
    "name": "Washing machine jet service",
    "category": "appliances",
    "subcategory": "Washing Machine Repair",
    "description": "Deep drum descaling, inlet mesh wash, and outer tub jet rinse for accessible front/top-load machines.",
    "basePrice": 975,
    "duration": 75,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Drum descaling & detergent box clean",
      "Inlet valve filter & drain pump check"
    ],
    "exclusions": [
      "Spider/bearing replacement",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://mygate.com/wp-content/uploads/2024/03/117.jpg"
  },
  {
    "id": "ac-012",
    "name": "Washing machine repair inspection",
    "category": "appliances",
    "subcategory": "Washing Machine Repair",
    "description": "Diagnostic check for spin, drainage, vibration, or power error on top/front/semi-auto washers.",
    "basePrice": 199,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Motor, drain pump & PCB check",
      "Transparent repair quote"
    ],
    "exclusions": [
      "Spare parts & major overhaul",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://mygate.com/wp-content/uploads/2024/03/117.jpg"
  },
  {
    "id": "ac-013",
    "name": "Refrigerator inspection",
    "category": "appliances",
    "subcategory": "Refrigerator Repair",
    "description": "Inspection visit for cooling drop, frost buildup, or compressor trip. Repair quoted separately.",
    "basePrice": 199,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Cooling & relay diagnostic",
      "Upfront repair estimate"
    ],
    "exclusions": [
      "Replacement parts & gas charging",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://mygate.com/wp-content/uploads/2024/03/117.jpg"
  },
  {
    "id": "ac-014",
    "name": "Microwave repair inspection",
    "category": "appliances",
    "subcategory": "Microwave Repair",
    "description": "Inspection for no-heating, sparking, turntable, or keypad issues in solo/grill/convection microwaves.",
    "basePrice": 199,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Magnetron/capacitor/door switch test",
      "Upfront repair quote"
    ],
    "exclusions": [
      "Magnetron, mica sheet & touch panel",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://mygate.com/wp-content/uploads/2024/03/117.jpg"
  },
  {
    "id": "ac-015",
    "name": "Geyser repair inspection",
    "category": "appliances",
    "subcategory": "Geyser Repair",
    "description": "Inspection for no-heating, thermostat trip, or tank valve leakage on storage/instant geysers.",
    "basePrice": 199,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Element & thermostat testing",
      "Fault diagnosis report"
    ],
    "exclusions": [
      "Heating coil, thermostat & anode rod",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ac-016",
    "name": "RO installation",
    "category": "appliances",
    "subcategory": "RO Service",
    "description": "Standard wall-mount RO purifier installation at prepared water/power point. Pipe/fittings extra.",
    "basePrice": 399,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Unit wall mounting",
      "Inlet diverter & reject line setup",
      "TDS test"
    ],
    "exclusions": [
      "Plumbing/electrical point creation & tubing",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://5.imimg.com/data5/SELLER/Default/2023/7/328314794/BB/ZZ/WU/5750967/water-purifier-repair-service.jpg"
  },
  {
    "id": "ac-017",
    "name": "RO uninstallation",
    "category": "appliances",
    "subcategory": "RO Service",
    "description": "Safe water isolation and removal of one wall-mounted water purifier.",
    "basePrice": 249,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Water inlet closure",
      "Unit removal & tube disconnection"
    ],
    "exclusions": [
      "Reinstallation & new filters",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://5.imimg.com/data5/SELLER/Default/2023/7/328314794/BB/ZZ/WU/5750967/water-purifier-repair-service.jpg"
  },
  {
    "id": "ac-018",
    "name": "Mixer grinder repair inspection",
    "category": "appliances",
    "subcategory": "Chimney & Kitchen Appliances",
    "description": "Diagnostic check for motor jam, coupler wear, or overload trip on domestic mixer-grinders.",
    "basePrice": 179,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Armature, brush & coupler inspection"
    ],
    "exclusions": [
      "Motor, jar bush & coupler parts",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://mygate.com/wp-content/uploads/2024/03/117.jpg"
  },
  {
    "id": "ac-019",
    "name": "Chimney repair inspection",
    "category": "appliances",
    "subcategory": "Chimney & Kitchen Appliances",
    "description": "Inspection for low suction, touch-switch fault, or motor noise (cleaning sold separately).",
    "basePrice": 199,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Motor/PCB & suction check"
    ],
    "exclusions": [
      "Chimney deep cleaning & spare parts",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "s13",
    "name": "Door Repair & Adjustment",
    "category": "carpentry",
    "subcategory": "Door / Window Repair",
    "description": "Minor wooden door alignment or hinge tightening (₹170 major trimming / ₹249 multi-issue available via inspection).",
    "basePrice": 110,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Hinge screw tightening",
      "Minor door alignment & latch check"
    ],
    "exclusions": [
      "Heavy wood planing, frame work & hardware parts",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "s14",
    "name": "Furniture Assembly",
    "category": "carpentry",
    "subcategory": "Furniture Assembly",
    "description": "Flat-pack/modular standard single-item furniture assembly (beds/large sliding wardrobes quoted post-inspection).",
    "basePrice": 499,
    "duration": 90,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Standard single unit assembly",
      "Fastener tightening & level check"
    ],
    "exclusions": [
      "Wall anchoring on concrete/tile & delivery",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-003",
    "name": "Wall/door hanger installation",
    "category": "carpentry",
    "subcategory": "Wall Shelving",
    "description": "Drilling and secure mounting of 1 cloth hook strip or hanger. Hardware/hanger extra.",
    "basePrice": 115,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "1 hanger/hook strip installation"
    ],
    "exclusions": [
      "Hanger hardware & special tile drill bits",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-004",
    "name": "Bed support repair",
    "category": "carpentry",
    "subcategory": "Bed Frame Repair",
    "description": "Repairing sagging bed ply support/battons on 1 double or single bed. New timber/ply extra.",
    "basePrice": 270,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Support frame alignment",
      "Bracket/screw reinforcement"
    ],
    "exclusions": [
      "New plywood/wooden plank material",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-005",
    "name": "Bed leg/headboard repair",
    "category": "carpentry",
    "subcategory": "Bed Frame Repair",
    "description": "Minor tightening or re-fixing of loose wooden bed legs or headboard joints. Fabrication excluded.",
    "basePrice": 165,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Joint fastening & bracket tightening"
    ],
    "exclusions": [
      "Full headboard replacement/upholstery",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-006",
    "name": "Cupboard hinge installation (up to 2)",
    "category": "carpentry",
    "subcategory": "Cupboard & Wardrobe",
    "description": "Installation of up to 2 hydraulic/standard cupboard hinges on one shutter. Hinges extra.",
    "basePrice": 105,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Up to 2 hinges alignment & fixing"
    ],
    "exclusions": [
      "Hinge hardware & shutter replacement",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-007",
    "name": "Drawer channel repair (one set)",
    "category": "carpentry",
    "subcategory": "Cupboard & Wardrobe",
    "description": "Alignment and screw tightening for 1 drawer telescopic/roller channel pair. Replacement extra.",
    "basePrice": 90,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "1 drawer channel alignment & lubrication"
    ],
    "exclusions": [
      "New telescopic channel set",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-008",
    "name": "Drawer channel replacement (one set)",
    "category": "carpentry",
    "subcategory": "Cupboard & Wardrobe",
    "description": "Removal of damaged channels and fitting 1 new drawer slider pair. Channel material extra.",
    "basePrice": 125,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "1 pair channel replacement",
      "Smooth glide check"
    ],
    "exclusions": [
      "Drawer channel hardware",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-009",
    "name": "Cupboard handle installation/replacement",
    "category": "carpentry",
    "subcategory": "Cupboard & Wardrobe",
    "description": "Fitting or replacing 1 cupboard knob/handle on wood or laminate. Handle material extra.",
    "basePrice": 40,
    "duration": 25,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "1 knob/handle installation"
    ],
    "exclusions": [
      "Handle/knob hardware",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-010",
    "name": "Cupboard lock installation",
    "category": "carpentry",
    "subcategory": "Cupboard & Wardrobe",
    "description": "New hole cutting and installation of 1 cupboard/almirah lock on wooden shutter. Lock extra.",
    "basePrice": 210,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Lock slot cut & fitting",
      "Key alignment check"
    ],
    "exclusions": [
      "Lock hardware",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-011",
    "name": "Cupboard lock replacement",
    "category": "carpentry",
    "subcategory": "Cupboard & Wardrobe",
    "description": "Like-for-like replacement of 1 damaged cupboard lock. Lock material extra.",
    "basePrice": 75,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Old lock removal",
      "New lock fitting"
    ],
    "exclusions": [
      "Lock hardware",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-012",
    "name": "Cupboard lock repair",
    "category": "carpentry",
    "subcategory": "Cupboard & Wardrobe",
    "description": "Minor strike-plate adjustment or cylinder alignment on 1 cupboard lock. Replacement lock extra.",
    "basePrice": 115,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Minor lock mechanism alignment"
    ],
    "exclusions": [
      "New lock cylinder",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-013",
    "name": "Door accessory installation",
    "category": "carpentry",
    "subcategory": "Door / Window Repair",
    "description": "Fitting 1 standard door latch, aldrop bolt, security chain, or magnetic stopper. Hardware extra.",
    "basePrice": 65,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "1 door accessory drill & fix"
    ],
    "exclusions": [
      "Latch/chain/bolt hardware",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-014",
    "name": "Peephole installation",
    "category": "carpentry",
    "subcategory": "Door / Window Repair",
    "description": "Drilling and installation of 1 main wooden door peephole viewer. Peephole unit extra.",
    "basePrice": 80,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Bore hole & viewer fitting"
    ],
    "exclusions": [
      "Peephole viewer & metal door drilling",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-015",
    "name": "Minor wooden door repair",
    "category": "carpentry",
    "subcategory": "Door / Window Repair",
    "description": "Fixing minor sticking, loose hinges, or latch misalignment on 1 wooden door.",
    "basePrice": 105,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Minor alignment & hinge tighten"
    ],
    "exclusions": [
      "Major planing & frame repairs",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-016",
    "name": "Major wooden door repair",
    "category": "carpentry",
    "subcategory": "Door / Window Repair",
    "description": "Planing, trimming, or re-hanging 1 swollen/jammed wooden door within defined scope.",
    "basePrice": 165,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Door unhanging, edge trimming & re-fit"
    ],
    "exclusions": [
      "Frame carpentry & new door laminate",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-017",
    "name": "Door hinge installation (up to 4)",
    "category": "carpentry",
    "subcategory": "Door / Window Repair",
    "description": "Mortising and fitting up to 4 hinges on 1 standard wooden door. Hinges extra.",
    "basePrice": 165,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Up to 4 door hinges installation",
      "Smooth swing test"
    ],
    "exclusions": [
      "Hinges & heavy metal/safety doors",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-018",
    "name": "Door lock installation",
    "category": "carpentry",
    "subcategory": "Door / Window Repair",
    "description": "New mortise/cylindrical/night-latch lock cutting and installation on 1 wooden door. Lock extra.",
    "basePrice": 335,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Mortise pocket cutting",
      "Handle & lock body fitting"
    ],
    "exclusions": [
      "Door lock kit & metal doors",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-019",
    "name": "Door lock replacement",
    "category": "carpentry",
    "subcategory": "Door / Window Repair",
    "description": "Removal of existing lockset and fitting of compatible replacement door lock. Lock material extra.",
    "basePrice": 270,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Old lock removal",
      "New lock fitting & key check"
    ],
    "exclusions": [
      "Door lock set",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-020",
    "name": "Door lock repair",
    "category": "carpentry",
    "subcategory": "Door / Window Repair",
    "description": "Minor latch, handle spindle, or strike-plate repair on 1 main/bedroom door lock.",
    "basePrice": 125,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Latch & handle adjustment"
    ],
    "exclusions": [
      "Complete new lock replacement",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-021",
    "name": "Drill & hang wall decor",
    "category": "carpentry",
    "subcategory": "Wall Shelving",
    "description": "Single standard wall drill point and anchor fitting for clock/decor. Wall type assessed on site.",
    "basePrice": 40,
    "duration": 20,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "1 wall drill & rawl plug fit"
    ],
    "exclusions": [
      "Special marble/tile anchors & frames",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-022",
    "name": "Bathroom holder/hanger installation",
    "category": "carpentry",
    "subcategory": "Wall Shelving",
    "description": "Mounting 1 towel ring, soap dish, or robe hook cleanly. Hardware extra.",
    "basePrice": 55,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Precision marking & wall mount"
    ],
    "exclusions": [
      "Bathroom accessory hardware",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-023",
    "name": "Bathroom mirror installation",
    "category": "carpentry",
    "subcategory": "Wall Shelving",
    "description": "Mounting 1 standard wall mirror cleanly using clamps/screws. Mirror & special anchors extra.",
    "basePrice": 65,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Level alignment & wall mount"
    ],
    "exclusions": [
      "Mirror & glass adhesive/anchors",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-024",
    "name": "Glass shelf installation",
    "category": "carpentry",
    "subcategory": "Wall Shelving",
    "description": "Bracket drilling and mounting 1 wall glass shelf. Shelf & brackets extra.",
    "basePrice": 75,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Bracket drill & glass shelf mount"
    ],
    "exclusions": [
      "Glass shelf & SS brackets",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-025",
    "name": "Wooden shelf installation",
    "category": "carpentry",
    "subcategory": "Wall Shelving",
    "description": "Wall mounting 1 floating or bracket-supported wooden shelf. Shelf & hardware extra.",
    "basePrice": 150,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Level check & sturdy wall anchor mount"
    ],
    "exclusions": [
      "Shelf & concealed rods/brackets",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-026",
    "name": "Curtain rod installation (2 brackets)",
    "category": "carpentry",
    "subcategory": "Wall Shelving",
    "description": "Drilling and mounting 2 brackets for 1 standard window/door curtain rod. Rod/brackets extra.",
    "basePrice": 105,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "2-bracket alignment & rod fit"
    ],
    "exclusions": [
      "Curtain rod, rings & brackets",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-027",
    "name": "Shower curtain rod installation",
    "category": "carpentry",
    "subcategory": "Wall Shelving",
    "description": "Mounting 1 bathroom tension or bracket-mounted shower curtain rod cleanly. Rod extra.",
    "basePrice": 115,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Level fixing in bathroom zone"
    ],
    "exclusions": [
      "Shower rod & curtain",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-028",
    "name": "Non-motorised blinds fitting",
    "category": "carpentry",
    "subcategory": "Wall Shelving",
    "description": "Installation of 1 manual roller/zebra blind up to 5 ft width. Blinds material extra.",
    "basePrice": 135,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Window top/wall bracket fit (up to 5 ft)"
    ],
    "exclusions": [
      "Blinds unit & motorized wiring",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-029",
    "name": "Window AC frame installation",
    "category": "carpentry",
    "subcategory": "Wall Shelving",
    "description": "Wooden cradle/packing fitting inside window cutout for window AC stability. Frame material extra.",
    "basePrice": 225,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "AC window frame fitting & sealing"
    ],
    "exclusions": [
      "Wood frame material & AC installation",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-030",
    "name": "Curtain rod removal",
    "category": "carpentry",
    "subcategory": "Wall Shelving",
    "description": "Safe removal of 1 curtain rod and wall brackets within standard ladder access.",
    "basePrice": 79,
    "duration": 25,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Rod & bracket removal"
    ],
    "exclusions": [
      "Wall putty/repainting",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-031",
    "name": "Door closer installation",
    "category": "carpentry",
    "subcategory": "Door / Window Repair",
    "description": "Installation and tension speed adjustment of 1 hydraulic door closer. Closer hardware extra.",
    "basePrice": 299,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Closer mounting & closing-speed tune"
    ],
    "exclusions": [
      "Door closer unit",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-032",
    "name": "Door stopper installation",
    "category": "carpentry",
    "subcategory": "Door / Window Repair",
    "description": "Fitting 1 floor or door-mounted stopper cleanly. Hardware extra.",
    "basePrice": 79,
    "duration": 25,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "1 stopper drill & anchor"
    ],
    "exclusions": [
      "Stopper hardware",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-033",
    "name": "Furniture dismantling",
    "category": "carpentry",
    "subcategory": "Furniture Assembly",
    "description": "Careful disassembly of 1 standard bed, study table, or compact cupboard for moving. Complex units quoted.",
    "basePrice": 299,
    "duration": 90,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Systematic dismantling & screw bagging"
    ],
    "exclusions": [
      "Packaging material & moving transport",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-034",
    "name": "Furniture shifting within home",
    "category": "carpentry",
    "subcategory": "Furniture Assembly",
    "description": "Safe lifting and repositioning of heavy wooden furniture between rooms/floors (lift/stair conditions apply).",
    "basePrice": 299,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "In-home safe shifting of standard piece"
    ],
    "exclusions": [
      "Inter-building transport & crane lifting",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-035",
    "name": "Wall shelf installation",
    "category": "carpentry",
    "subcategory": "Wall Shelving",
    "description": "Drilling and securing 1 decorative or utility wall shelf. Shelf & heavy anchors extra.",
    "basePrice": 149,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Wall anchor drill & level check"
    ],
    "exclusions": [
      "Shelf & wall plugs",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-036",
    "name": "Picture/frame hanging pack (up to 3)",
    "category": "carpentry",
    "subcategory": "Wall Shelving",
    "description": "Aligned wall mounting for up to 3 lightweight photo frames or wall art pieces.",
    "basePrice": 129,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Aligned marking & up to 3 hangers fixed"
    ],
    "exclusions": [
      "Custom steel anchors for stone walls",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-037",
    "name": "Mosquito mesh measurement visit",
    "category": "carpentry",
    "subcategory": "Door / Window Repair",
    "description": "Site inspection and exact frame measurement for custom door/window mosquito mesh.",
    "basePrice": 99,
    "duration": 30,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Exact dimension measurement & finish quote"
    ],
    "exclusions": [
      "Mesh frame fabrication & installation",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "ca-038",
    "name": "Furniture polishing / touch-up visit",
    "category": "carpentry",
    "subcategory": "Furniture Assembly",
    "description": "On-site inspection and minor touch-up assessment for wood polish/melamine/PU finish; full quote upfront.",
    "basePrice": 299,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Surface & wood-grain inspection",
      "Written polish estimate"
    ],
    "exclusions": [
      "Full polish materials & multi-day labour",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "s15",
    "name": "Single Room Painting",
    "category": "painting",
    "subcategory": "Single Room Painting",
    "description": "Site-visit starting estimate for 1 standard room repaint (includes written scope of area, grade, putty/primer & ceiling).",
    "basePrice": 3499,
    "discountedPrice": 2999,
    "duration": 480,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Site measurement & colour consult",
      "2-coat finish as per agreed scope",
      "Post-work cleanup"
    ],
    "exclusions": [
      "Heavy dampness treatment & scaffolding",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "s16",
    "name": "Waterproofing Treatment",
    "category": "painting",
    "subcategory": "Waterproofing",
    "description": "Inspection-led starting quote for terrace/wet-area waterproofing with written system specs and area-based warranty.",
    "basePrice": 5999,
    "duration": 360,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Moisture inspection",
      "Surface preparation & waterproof coating system"
    ],
    "exclusions": [
      "Civil tile breaking & plumbing line replacement",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "pa-003",
    "name": "Single wall painting (starting)",
    "category": "painting",
    "subcategory": "Single Room Painting",
    "description": "Single accent/feature wall painting (starting rate; final quote based on sq ft, paint grade, and coats).",
    "basePrice": 699,
    "duration": 180,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Wall prep & sanding",
      "Primer/emulsion coats per scope"
    ],
    "exclusions": [
      "Heavy putty work & textured designer paint",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "pa-004",
    "name": "Room painting labour-only (starting)",
    "category": "painting",
    "subcategory": "Single Room Painting",
    "description": "Painter labour-only starting quote for 1 standard room (materials supplied by customer or billed at actuals).",
    "basePrice": 1499,
    "duration": 360,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Surface sanding & touch-up putty",
      "2-coat roller/brush finish"
    ],
    "exclusions": [
      "Paint, putty, primer & rollers",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "pa-005",
    "name": "Full room painting with material (starting)",
    "category": "painting",
    "subcategory": "Single Room Painting",
    "description": "Full single-room painting package starting rate with approved paint brand, coat count, and written scope.",
    "basePrice": 2999,
    "duration": 480,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Written paint brand & coat scope",
      "2 coats paint + floor cover masking"
    ],
    "exclusions": [
      "Major wall plaster & ceiling POP repair",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "pa-006",
    "name": "Wall crack filling (per 10 sq ft)",
    "category": "painting",
    "subcategory": "Touch-up Painting",
    "description": "Hairline plaster crack V-groove opening and flexible filler sealing (up to 10 sq ft; structural cracks excluded).",
    "basePrice": 249,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Hairline crack opening & filler coat"
    ],
    "exclusions": [
      "Structural beam cracks & top repaint",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "pa-007",
    "name": "Bathroom waterproofing inspection",
    "category": "painting",
    "subcategory": "Waterproofing",
    "description": "Diagnostic check of tile grout, Nahani trap, and damp seepage to provide clear waterproofing quotation.",
    "basePrice": 199,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Tile joint & seepage test",
      "Written treatment estimate"
    ],
    "exclusions": [
      "Grouting chemicals & plumbing repair",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "pa-008",
    "name": "Terrace waterproofing (per sq ft)",
    "category": "painting",
    "subcategory": "Waterproofing",
    "description": "Multi-layer elastomeric terrace waterproofing quoted per sq ft after inspection of area and slope.",
    "basePrice": 45,
    "duration": 120,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Per sq ft system inspection",
      "Written coat layers & warranty sheet"
    ],
    "exclusions": [
      "Screeding civil work & drain pipe rerouting",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "pa-009",
    "name": "Exterior painting site survey",
    "category": "painting",
    "subcategory": "Exterior Painting",
    "description": "On-site elevation survey and moisture check to prepare accurate exterior weatherproof painting quote.",
    "basePrice": 199,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Area, elevation & scaffolding survey",
      "Material + labour quote"
    ],
    "exclusions": [
      "Scaffolding rental & actual painting",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "s21",
    "name": "Cockroach & Ant Control",
    "category": "pest-control",
    "subcategory": "Cockroach Control",
    "description": "Starting gel-baiting + drain spray treatment for kitchen & common areas with child/pet safety instructions.",
    "basePrice": 899,
    "discountedPrice": 699,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Herbal/gel baiting in cabinets",
      "Drain & crack spot spray",
      "Pre/post care briefing"
    ],
    "exclusions": [
      "Heavy commercial hoarding & termite drilling",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?auto=format&fit=crop&w=800&q=80",
    "isMostBooked": true
  },
  {
    "id": "s22",
    "name": "Termite Control Treatment",
    "category": "pest-control",
    "subcategory": "Termite Treatment",
    "description": "Inspection-led starting quote for termite chemical barrier drilling & injection by trained operators.",
    "basePrice": 2499,
    "discountedPrice": 1999,
    "duration": 180,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Spot infestation mapping",
      "Drill-inject-seal barrier per scope",
      "Safety precautions guide"
    ],
    "exclusions": [
      "Furniture replacement & masonry rework",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "pc-003",
    "name": "General household pest inspection",
    "category": "pest-control",
    "subcategory": "General Pest Control",
    "description": "Site inspection to identify pest activity, entry points, and safest treatment plan before service.",
    "basePrice": 149,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Room-by-room infestation check",
      "Written treatment & safety quote"
    ],
    "exclusions": [
      "Chemical application",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "pc-004",
    "name": "Cockroach gel treatment 1BHK",
    "category": "pest-control",
    "subcategory": "Cockroach Control",
    "description": "Targeted kitchen, sink, and cabinet gel-bait treatment for 1BHK flats with prep & re-entry instructions.",
    "basePrice": 599,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "1BHK kitchen & bathroom gel baiting",
      "Chemical label & safety briefing"
    ],
    "exclusions": [
      "Bed bug & termite treatment",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "pc-005",
    "name": "Cockroach gel treatment 2BHK",
    "category": "pest-control",
    "subcategory": "Cockroach Control",
    "description": "Targeted cockroach gel-bait treatment for 2BHK flats scaled by kitchen/utility infestation points.",
    "basePrice": 799,
    "duration": 75,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "2BHK kitchen, utility & baths gel bait",
      "Drain spot treatment"
    ],
    "exclusions": [
      "Full home fumigation",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "pc-006",
    "name": "Bed bug treatment 1 room",
    "category": "pest-control",
    "subcategory": "Bed Bug Treatment",
    "description": "Targeted spray treatment for bed frame, mattress seams, and wall crevices in 1 room (follow-up rules disclosed).",
    "basePrice": 999,
    "duration": 90,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Bed, mattress seams & skirting spray",
      "Re-entry & laundry safety briefing"
    ],
    "exclusions": [
      "Mattress replacement",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=600&q=80"
  },
  {
    "id": "pc-007",
    "name": "Mosquito control indoor treatment",
    "category": "pest-control",
    "subcategory": "Mosquito Control",
    "description": "Indoor resting-surface residual spray/fogging for bedrooms, curtains, and balconies with re-entry safety rules.",
    "basePrice": 799,
    "duration": 60,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Indoor & balcony resting-area treatment",
      "Ventilation & re-entry guidance"
    ],
    "exclusions": [
      "Municipal outdoor drain fogging",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "pc-008",
    "name": "Rodent control inspection",
    "category": "pest-control",
    "subcategory": "Rodent Control",
    "description": "Inspection of rodent burrowing, kitchen/ceiling entry points, and proofing plan. Traps/bait quoted separately.",
    "basePrice": 199,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Entry-point & track inspection",
      "Proofing & bait plan"
    ],
    "exclusions": [
      "Glue traps, bait boxes & structural sealing",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?auto=format&fit=crop&w=800&q=80"
  },
  {
    "id": "pc-009",
    "name": "Termite inspection",
    "category": "pest-control",
    "subcategory": "Termite Treatment",
    "description": "Detailed wood/wall moisture and mud-tube check for active termites with written treatment estimate.",
    "basePrice": 199,
    "duration": 45,
    "rating": 0,
    "reviewCount": 0,
    "inclusions": [
      "Doorframe, cupboard & wall scan",
      "Area-based treatment quote"
    ],
    "exclusions": [
      "Chemical drilling & wood work",
      "Parts, materials, taxes and extra work are separate, disclosed and approved before work."
    ],
    "imageUrl": "https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=600&q=80"
  }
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
// Homies currently serves Prayagraj, Uttar Pradesh only.

export const CITY_CONFIG = {
  city:  "Prayagraj",
  state: "Uttar Pradesh",
  defaultPincode: "211001",
  defaultLocality: "Civil Lines",
};

// ─── Prayagraj Service Areas ───────────────────────────────────────────────
// All active localities/areas where Homies provides services in Prayagraj.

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
