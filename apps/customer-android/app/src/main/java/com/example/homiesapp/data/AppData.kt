package com.example.homiesapp.data

// ─── Category Catalog ─────────────────────────────────────────────────────
// Mirrors CATEGORIES in apps/web/lib/constants.ts

val APP_CATEGORIES = listOf(
    ServiceCategory("electrical", "Electrician",    0xFFF59E0B, 0xFFFEF3C7,
        listOf("Fan Installation","Switch / Socket Repair","Switchboard Installation","Wiring & Conduit","MCB / Fuse Box","Inverter & Battery","CCTV Installation")),
    ServiceCategory("plumbing",   "Plumbing",       0xFF3B82F6, 0xFFDBEAFE,
        listOf("Pipe Leakage","Tap / Faucet Repair","Toilet Repair","Geyser Installation","Water Tank Cleaning","Drainage Blockage","Kitchen Sink")),
    ServiceCategory("cleaning",   "Cleaning",       0xFF10B981, 0xFFD1FAE5,
        listOf("Full Home Deep Clean","Kitchen Deep Clean","Bathroom Sanitisation","Sofa & Carpet Cleaning","Water Tank Cleaning","Post-Construction Clean")),
    ServiceCategory("appliances", "AC & Appliances",0xFF6366F1, 0xFFEEF2FF,
        listOf("AC Service & Repair","AC Installation","RO Service","Refrigerator Repair","Washing Machine Repair","Microwave Repair","Geyser Repair")),
    ServiceCategory("carpentry",  "Carpentry",      0xFF92400E, 0xFFFEF3C7,
        listOf("Door / Window Repair","Furniture Assembly","Wardrobe Installation","Wall Shelving","False Ceiling","Bed Frame Repair")),
    ServiceCategory("painting",   "Painting",       0xFFEC4899, 0xFFFCE7F3,
        listOf("Full Home Painting","Single Room Painting","Exterior Painting","Texture Painting","Waterproofing","Touch-up Painting")),
    ServiceCategory("pest-control","Pest Control",  0xFFEF4444, 0xFFFEE2E2,
        listOf("Cockroach Control","Bed Bug Treatment","Termite Treatment","Mosquito Control","Rodent Control","General Pest Control")),
)

// ─── Service Catalog ──────────────────────────────────────────────────────
// Mirrors SERVICES in apps/web/lib/constants.ts

val APP_SERVICES = listOf(
    // Electrical
    Service("s1","Fan Installation","electrical","Fan Installation",
        "Ceiling fan installation with balance testing and speed regulator fitting.",
        299,199,60,4.87f,12403,
        listOf("Installation of 1 fan","Balance testing","Speed regulator fitting"),
        listOf("Fan unit","Electrical wiring changes"), isMostBooked = true),
    Service("s2","Switchboard Installation","electrical","Switch / Socket Repair",
        "New modular switchboard installation with safety-grade components.",
        199,149,45,4.82f,8901,
        listOf("Modular switchboard","Safety fuse","Testing"),
        listOf("Wiring beyond 3m")),
    Service("s3","MCB Installation & Repair","electrical","MCB / Fuse Box",
        "Miniature Circuit Breaker installation or replacement with earthing check.",
        349,null,60,4.90f,5432,
        listOf("MCB installation","Earthing continuity check","Load testing"),
        listOf("Main panel upgrade"), isMostBooked = true),
    Service("s4","CCTV Camera Installation","electrical","CCTV Installation",
        "HD CCTV camera installation with DVR setup and mobile app configuration.",
        999,799,120,4.78f,3201,
        listOf("Per camera installation","DVR setup","App config"),
        listOf("Camera unit","DVR unit")),
    // Plumbing
    Service("s5","Pipe Leakage Repair","plumbing","Pipe Leakage",
        "Diagnose and fix pipe leaks including joint sealing and pressure testing.",
        349,249,60,4.85f,9823,
        listOf("Leak diagnosis","Joint sealing","Pressure test"),
        listOf("Pipe replacement beyond 1m"), isMostBooked = true),
    Service("s6","Toilet Flush Repair","plumbing","Toilet Repair",
        "Flush valve, fill valve, or seat replacement with water efficiency check.",
        249,null,45,4.80f,6102,
        listOf("Valve inspection","Flush repair","Leak check"),
        listOf("Ceramic tank replacement")),
    Service("s7","Geyser Installation","plumbing","Geyser Installation",
        "Wall-mount geyser installation with safety valve and pipe connections.",
        499,399,90,4.88f,4521,
        listOf("Mounting","Pipe connections","Safety valve","Testing"),
        listOf("Geyser unit")),
    // Cleaning
    Service("s8","Full Home Deep Clean","cleaning","Full Home Deep Clean",
        "360° deep cleaning using industrial equipment. Includes kitchen, bathroom, floors, and walls.",
        2499,1999,300,4.92f,18201,
        listOf("Kitchen degreasing","Bathroom sanitising","Floor scrubbing","Fan & fixture wipe"),
        listOf("Carpet shampooing","Exterior windows"), isMostBooked = true),
    Service("s9","Sofa Cleaning (3-Seater)","cleaning","Sofa & Carpet Cleaning",
        "Steam cleaning + foam extraction for sofa upholstery. Removes stains, odours, and allergens.",
        799,649,90,4.83f,7342,
        listOf("Steam clean","Foam extraction","Deodorisation"),
        listOf("Leather conditioning")),
    // Appliances
    Service("s10","AC Service (1.5 Ton Split)","appliances","AC Service & Repair",
        "Full AC servicing: coil cleaning, gas top-up check, filter wash, and performance test.",
        699,499,90,4.91f,22043,
        listOf("Coil cleaning","Filter wash","Gas level check","Performance test"),
        listOf("Gas refill (extra)","Parts replacement"), isMostBooked = true),
    Service("s11","RO Water Purifier Service","appliances","RO Service",
        "Filter replacement, membrane check, and TDS calibration for RO purifiers.",
        499,399,60,4.86f,11302,
        listOf("Filter cleaning","TDS check","Membrane inspection"),
        listOf("Filter cartridge replacement")),
    Service("s12","Refrigerator Repair","appliances","Refrigerator Repair",
        "Diagnose and fix cooling issues, gas leaks, thermostat faults, and compressor problems.",
        599,null,90,4.77f,5921,
        listOf("Diagnosis","Basic repairs","Gas level check"),
        listOf("Compressor replacement")),
    // Carpentry
    Service("s13","Door Repair & Adjustment","carpentry","Door / Window Repair",
        "Door alignment, hinge replacement, lock fitting, and draught-proofing.",
        299,249,60,4.79f,4301,
        listOf("Alignment","Hinge tightening","Lock check"),
        listOf("Door frame replacement")),
    Service("s14","Furniture Assembly","carpentry","Furniture Assembly",
        "IKEA-style or flatpack furniture assembly with hardware tightening.",
        499,null,120,4.84f,8102,
        listOf("Assembly per piece","Hardware tightening","Level check"),
        listOf("Delivery of furniture")),
    // Painting
    Service("s15","Single Room Painting","painting","Single Room Painting",
        "2-coat interior emulsion painting with putty and primer. Includes ceiling.",
        3499,2999,480,4.88f,6201,
        listOf("Putty","Primer","2-coat paint","Ceiling"),
        listOf("Furniture shifting","Exterior walls")),
    Service("s16","Waterproofing Treatment","painting","Waterproofing",
        "Crystalline waterproofing for terrace, bathroom, or kitchen slab.",
        5999,null,360,4.91f,2903,
        listOf("Surface prep","Crystalline coat","Top coat"),
        listOf("Tile removal")),
)

// ─── Membership Plans ─────────────────────────────────────────────────────

val MEMBERSHIP_PLANS = listOf(
    MembershipPlan(MembershipTier.FREE, 0, null,
        listOf("Standard service rates","Basic customer support","3-month service warranty"),
        "Current Plan", null, 0xFF6B7280),
    MembershipPlan(MembershipTier.SMART_CARE, 999, "year",
        listOf("10% labor discount on all services","1 free Home Safety Inspection/year","2x warranty (6 months)","Priority booking slots","Dedicated support line"),
        "Get Smart Care", "Popular", 0xFF4F46E5),
    MembershipPlan(MembershipTier.FAMILY_CARE_PLUS, 2499, "year",
        listOf("20% labor discount on all services","2 free Home Safety Inspections/year","1-year full warranty","Emergency priority dispatch (<2h SLA)","Family member sub-profiles","Dedicated relationship manager"),
        "Get Family Care Plus", "Best Value", 0xFF059669),
)

// ─── Mock Data ────────────────────────────────────────────────────────────

val MOCK_USER = User(
    id = "u1",
    name = "Arjun Sharma",
    phone = "+91 98765 43210",
    email = "arjun@example.com",
    membership = MembershipTier.SMART_CARE,
)

val MOCK_ADDRESS = Address(
    id = "a1", label = "Home",
    line1 = "14, Thornhill Road",
    city = "Prayagraj", state = "Uttar Pradesh", pincode = "211001",
    isDefault = true,
)

val MOCK_BOOKINGS = listOf(
    Booking("b1", APP_SERVICES[9], MOCK_ADDRESS, "2026-08-26 10:00 AM",
        BookingStatus.ON_THE_WAY, "Ramesh Kumar", "+91 87654 32109", 499, "2026-08-25"),
    Booking("b2", APP_SERVICES[0], MOCK_ADDRESS, "2026-08-20 02:00 PM",
        BookingStatus.PAYMENT_SETTLED, "Suresh Singh", "+91 76543 21098", 199, "2026-08-19"),
    Booking("b3", APP_SERVICES[4], MOCK_ADDRESS, "2026-08-18 11:00 AM",
        BookingStatus.PAYMENT_SETTLED, "Mukesh Yadav", "+91 65432 10987", 249, "2026-08-17"),
)

// Helper functions
fun getCategoryById(id: String): ServiceCategory? = APP_CATEGORIES.find { it.id == id }
fun getServicesByCategory(categoryId: String): List<Service> = APP_SERVICES.filter { it.categoryId == categoryId }
fun getMostBookedServices(): List<Service> = APP_SERVICES.filter { it.isMostBooked }
