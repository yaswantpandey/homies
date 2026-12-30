package com.example.homiesapp.ui.home

import androidx.compose.animation.AnimatedContent
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.homiesapp.R
import com.example.homiesapp.data.*
import com.example.homiesapp.theme.*
import kotlinx.coroutines.delay

// ─── Category icon mapping — shared across all screens ────────────────────
fun categoryIcon(id: String): ImageVector = when (id) {
    "electrical"   -> Icons.Filled.ElectricBolt
    "plumbing"     -> Icons.Filled.Water
    "cleaning"     -> Icons.Filled.CleaningServices
    "appliances"   -> Icons.Filled.AcUnit
    "carpentry"    -> Icons.Filled.Handyman
    "painting"     -> Icons.Filled.FormatPaint
    "pest-control" -> Icons.Filled.BugReport
    else           -> Icons.Filled.HomeRepairService
}

private data class PromoBannerData(
    val badge: String,
    val title: String,
    val subtitle: String,
    val ctaLabel: String,
    val targetCategory: String,
    val colors: List<Color>,
)

private val PROMO_SLIDES = listOf(
    PromoBannerData(
        badge = "45-MIN EXPRESS DISPATCH",
        title = "Flat 30% Off Electrical & AC Tuning",
        subtitle = "Verified Prayagraj technicians · 30-day warranty",
        ctaLabel = "Explore Deals",
        targetCategory = "all",
        colors = listOf(FkBlue, FkBlueDark),
    ),
    PromoBannerData(
        badge = "SMART HOME SAFETY AUDIT",
        title = "Wiring, Plumbing & Appliance Check",
        subtitle = "Upfront standardized pricing before arrival",
        ctaLabel = "View Services",
        targetCategory = "electrical",
        colors = listOf(Color(0xFF1C5ED6), Color(0xFF172337)),
    ),
    PromoBannerData(
        badge = "SEASONAL HOME CARE",
        title = "AC Servicing & Deep Sanitization",
        subtitle = "Priority doorstep slots across 38 Prayagraj areas",
        ctaLabel = "Book AC Care",
        targetCategory = "appliances",
        colors = listOf(Color(0xFF0F4C81), Color(0xFF1B5E20)),
    ),
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(
    services: List<Service>,
    onCategoryClick: (String) -> Unit,
    onSearchClick: () -> Unit = { onCategoryClick("all") },
    onServiceClick: (String) -> Unit,
    onCartClick: () -> Unit,
    cartCount: Int,
    wishlistIds: List<String> = emptyList(),
    recentlyViewedIds: List<String> = emptyList(),
    onToggleWishlist: (String) -> Unit = {},
    onAddToCart: (Service) -> Unit = { onServiceClick(it.id) },
    address: Address?,
    onLocationClick: () -> Unit,
) {
    val scrollState = rememberScrollState()
    val mostBooked = remember(services) { services.filter { it.isMostBooked }.take(6) }
    val recentlyViewed = remember(services, recentlyViewedIds) {
        recentlyViewedIds.mapNotNull { id -> services.find { it.id == id } }
    }
    val categories = APP_CATEGORIES

    Scaffold(
        topBar = {
            Column(Modifier.fillMaxWidth().background(FkBlue)) {
                TopAppBar(
                    title = {
                        Column(Modifier.clickable(onClick = onLocationClick)) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                            ) {
                                Box(
                                    Modifier
                                        .size(28.dp)
                                        .clip(RoundedCornerShape(8.dp))
                                        .background(Color(0xFF1549B8))
                                        .border(1.dp, Color.White.copy(alpha = 0.55f), RoundedCornerShape(8.dp)),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Image(
                                        painter = painterResource(id = R.drawable.ic_launcher_foreground),
                                        contentDescription = "Homies Logo",
                                        modifier = Modifier
                                            .fillMaxSize()
                                            .graphicsLayer(scaleX = 1.48f, scaleY = 1.48f),
                                    )
                                }
                                Text(
                                    "Homies",
                                    style = MaterialTheme.typography.titleLarge,
                                    fontWeight = FontWeight.Black,
                                    color = White,
                                )
                            }
                            Text(
                                address?.let { "Full Home Services · Prayagraj " + it.pincode + "  ▾" } ?: "Full Home Services · Set location  ▾",
                                style = MaterialTheme.typography.labelSmall,
                                color = Color(0xFFDBEAFE),
                                fontWeight = FontWeight.SemiBold,
                            )
                        }
                    },
                    colors = TopAppBarDefaults.topAppBarColors(
                        containerColor = FkBlue,
                        titleContentColor = White,
                    ),
                    actions = {
                        BadgedBox(
                            badge = {
                                if (cartCount > 0)
                                    Badge(containerColor = FkYellow, contentColor = TextPrimary) {
                                        Text(cartCount.toString(), fontWeight = FontWeight.Black, fontSize = 10.sp)
                                    }
                            }
                        ) {
                            IconButton(onClick = onCartClick) {
                                Icon(Icons.Filled.ShoppingCart, "Cart", tint = White)
                            }
                        }
                        Spacer(Modifier.width(4.dp))
                    }
                )

                // Wireframe sticky embedded white search bar with Camera & Mic AI triggers
                Surface(
                    onClick = onSearchClick,
                    shape = RoundedCornerShape(8.dp),
                    color = White,
                    shadowElevation = 2.dp,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 14.dp)
                        .padding(bottom = 12.dp),
                ) {
                    Row(
                        Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Icon(Icons.Filled.Search, null, tint = FkBlue, modifier = Modifier.size(18.dp))
                        Text(
                            "Search electrician, AC, plumber...",
                            style = MaterialTheme.typography.bodySmall,
                            color = TextMuted,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier.weight(1f),
                        )
                        Icon(Icons.Filled.CameraAlt, "Photo diagnosis", tint = FkBlue, modifier = Modifier.size(17.dp))
                        Icon(Icons.Filled.Mic, "Voice search", tint = FkGreen, modifier = Modifier.size(17.dp))
                    }
                }
            }
        },
        containerColor = BrandSurface,
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(scrollState)
                .padding(innerPadding),
        ) {
            // ─── 1. Flipkart Top Horizontal Category Icon Strip ───────────
            Surface(color = White, shadowElevation = 1.dp) {
                CategoriesRow(categories, onCategoryClick)
            }

            Spacer(Modifier.height(10.dp))

            // ─── 2. Compact Swipeable Promo Banner Carousel ───────────────
            PromoCarouselSection(onBannerClick = onCategoryClick)

            // ─── 3. Most Booked Deals (2-Column Grid matching wireframe) ──
            DealsSectionHeader("Most Booked Deals", onViewAll = { onCategoryClick("all") })
            DealsTwoColumnGrid(
                services = mostBooked,
                wishlistIds = wishlistIds,
                onToggleWishlist = onToggleWishlist,
                onServiceClick = onServiceClick,
                onAddToCart = onAddToCart,
            )

            // ─── 4. Recently Viewed Rail (Flipkart Feature) ──────────────
            if (recentlyViewed.isNotEmpty()) {
                DealsSectionHeader("Recently Viewed", onViewAll = { onCategoryClick("all") })
                Row(
                    Modifier
                        .horizontalScroll(rememberScrollState())
                        .padding(horizontal = 16.dp),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    recentlyViewed.forEach { svc ->
                        RecentlyViewedTile(svc, onClick = { onServiceClick(svc.id) })
                    }
                }
                Spacer(Modifier.height(12.dp))
            }

            // ─── 5. Trust Stats ───────────────────────────────────────────
            Spacer(Modifier.height(8.dp))
            TrustStatsSection()

            // ─── 6. Membership Teaser ─────────────────────────────────────
            MembershipTeaserSection()

            Spacer(Modifier.height(24.dp))
        }
    }
}

// ─── Promo Banner Carousel ────────────────────────────────────────────────

@Composable
private fun PromoCarouselSection(onBannerClick: (String) -> Unit) {
    var slideIndex by remember { mutableIntStateOf(0) }
    LaunchedEffect(Unit) {
        while (true) {
            delay(4500)
            slideIndex = (slideIndex + 1) % PROMO_SLIDES.size
        }
    }
    val banner = PROMO_SLIDES[slideIndex]

    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 14.dp)
            .clickable { onBannerClick(banner.targetCategory) },
        shape = RoundedCornerShape(14.dp),
        elevation = CardDefaults.cardElevation(2.dp),
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(Brush.linearGradient(banner.colors))
                .padding(18.dp),
        ) {
            AnimatedContent(targetState = banner, label = "promo-slide") { current ->
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Surface(shape = RoundedCornerShape(4.dp), color = FkYellow) {
                        Text(
                            current.badge,
                            Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                            style = MaterialTheme.typography.labelSmall,
                            color = TextPrimary,
                            fontWeight = FontWeight.Black,
                        )
                    }
                    Text(
                        current.title,
                        style = MaterialTheme.typography.titleLarge,
                        fontWeight = FontWeight.Black,
                        color = White,
                    )
                    Text(
                        current.subtitle,
                        style = MaterialTheme.typography.bodySmall,
                        color = Color(0xFFDBEAFE),
                    )
                    Row(
                        Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Surface(
                            shape = RoundedCornerShape(6.dp),
                            color = White,
                        ) {
                            Text(
                                current.ctaLabel + " →",
                                Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                                style = MaterialTheme.typography.labelSmall,
                                color = FkBlue,
                                fontWeight = FontWeight.Black,
                            )
                        }
                        // Dots indicator
                        Row(horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                            PROMO_SLIDES.indices.forEach { idx ->
                                Box(
                                    Modifier
                                        .height(6.dp)
                                        .width(if (idx == slideIndex) 16.dp else 6.dp)
                                        .clip(CircleShape)
                                        .background(if (idx == slideIndex) FkYellow else Color(0x66FFFFFF))
                                        .clickable { slideIndex = idx }
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

// ─── Deals Section Header ─────────────────────────────────────────────────

@Composable
private fun DealsSectionHeader(title: String, onViewAll: () -> Unit) {
    Row(
        Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp)
            .padding(top = 18.dp, bottom = 10.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            title,
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.ExtraBold,
            color = TextPrimary,
        )
        Surface(
            onClick = onViewAll,
            shape = RoundedCornerShape(6.dp),
            color = FkBlue,
        ) {
            Text(
                "View All",
                Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                style = MaterialTheme.typography.labelSmall,
                color = White,
                fontWeight = FontWeight.Bold,
            )
        }
    }
}

// ─── Categories Row (Horizontal Story Strip) ──────────────────────────────

@Composable
private fun CategoriesRow(
    categories: List<ServiceCategory>,
    onCategoryClick: (String) -> Unit,
) {
    Row(
        Modifier
            .fillMaxWidth()
            .horizontalScroll(rememberScrollState())
            .padding(horizontal = 12.dp, vertical = 12.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        categories.forEach { cat ->
            CategoryChip(cat, onClick = { onCategoryClick(cat.id) })
        }
    }
}

@Composable
private fun CategoryChip(category: ServiceCategory, onClick: () -> Unit) {
    val iconColor = Color(category.color)
    val bgColor   = Color(category.bgColor)

    Column(
        modifier = Modifier
            .clip(RoundedCornerShape(12.dp))
            .clickable(onClick = onClick)
            .padding(4.dp)
            .width(72.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(5.dp),
    ) {
        Box(
            Modifier
                .size(46.dp)
                .clip(RoundedCornerShape(12.dp))
                .background(bgColor),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                categoryIcon(category.id),
                contentDescription = category.label,
                tint = iconColor,
                modifier = Modifier.size(24.dp),
            )
        }
        Text(
            category.label,
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.Bold,
            color = TextPrimary,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            textAlign = androidx.compose.ui.text.style.TextAlign.Center,
        )
    }
}

// ─── 2-Column Flipkart Deal Grid ──────────────────────────────────────────

@Composable
private fun DealsTwoColumnGrid(
    services: List<Service>,
    wishlistIds: List<String>,
    onToggleWishlist: (String) -> Unit,
    onServiceClick: (String) -> Unit,
    onAddToCart: (Service) -> Unit,
) {
    val rows = remember(services) { services.chunked(2) }
    Column(
        Modifier
            .fillMaxWidth()
            .padding(horizontal = 14.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        rows.forEach { rowItems ->
            Row(
                Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                rowItems.forEach { svc ->
                    Box(Modifier.weight(1f)) {
                        DealGridCard(
                            service = svc,
                            isWishlisted = wishlistIds.contains(svc.id),
                            onToggleWishlist = { onToggleWishlist(svc.id) },
                            onClick = { onServiceClick(svc.id) },
                            onAddToCart = { onAddToCart(svc) },
                        )
                    }
                }
                if (rowItems.size == 1) {
                    Spacer(Modifier.weight(1f))
                }
            }
        }
    }
}

@Composable
private fun DealGridCard(
    service: Service,
    isWishlisted: Boolean,
    onToggleWishlist: () -> Unit,
    onClick: () -> Unit,
    onAddToCart: () -> Unit,
) {
    val cat = APP_CATEGORIES.find { it.id == service.categoryId }
    val accentColor = cat?.let { Color(it.color) } ?: FkBlue
    val discountPct = if (service.hasDiscount) ((service.basePrice - service.displayPrice) * 100) / service.basePrice else 0

    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = White),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(
                Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.Top,
            ) {
                Box(
                    Modifier
                        .size(48.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .background(cat?.let { Color(it.bgColor) } ?: FkBlueLight),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(categoryIcon(service.categoryId), null, tint = accentColor, modifier = Modifier.size(26.dp))
                }
                Column(horizontalAlignment = Alignment.End, verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    IconButton(
                        onClick = onToggleWishlist,
                        modifier = Modifier.size(24.dp),
                    ) {
                        Icon(
                            if (isWishlisted) Icons.Filled.Favorite else Icons.Filled.FavoriteBorder,
                            contentDescription = "Wishlist",
                            tint = if (isWishlisted) FkCoral else TextMuted,
                            modifier = Modifier.size(16.dp),
                        )
                    }
                    if (discountPct > 0) {
                        Surface(shape = RoundedCornerShape(4.dp), color = FkGreen) {
                            Text(
                                "$discountPct% OFF",
                                Modifier.padding(horizontal = 5.dp, vertical = 2.dp),
                                style = MaterialTheme.typography.labelSmall,
                                color = White,
                                fontWeight = FontWeight.Black,
                                fontSize = 9.sp,
                            )
                        }
                    }
                }
            }

            Text(
                service.name,
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.Bold,
                color = TextPrimary,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
                lineHeight = 17.sp,
                minLines = 2,
            )

            // Green ★ rating pill (only when verified reviews exist)
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                if (service.reviewCount > 0 && service.rating > 0f) {
                    Surface(shape = RoundedCornerShape(4.dp), color = FkGreen) {
                        Row(
                            Modifier.padding(horizontal = 5.dp, vertical = 1.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(2.dp),
                        ) {
                            Text("${service.rating}", color = White, fontWeight = FontWeight.Bold, fontSize = 10.sp)
                            Icon(Icons.Filled.Star, null, tint = White, modifier = Modifier.size(10.dp))
                        }
                    }
                    Text("(${service.reviewCount})", style = MaterialTheme.typography.labelSmall, color = TextMuted)
                } else {
                    Surface(shape = RoundedCornerShape(4.dp), color = FkBlueLight) {
                        Text(
                            "New · Verified",
                            Modifier.padding(horizontal = 6.dp, vertical = 2.dp),
                            style = MaterialTheme.typography.labelSmall,
                            color = FkBlue,
                            fontWeight = FontWeight.Bold,
                            fontSize = 10.sp,
                        )
                    }
                }
            }

            // Price + compact ADD button
            Row(
                Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column {
                    Text(
                        "₹${service.displayPrice}",
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = TextPrimary,
                    )
                    if (service.hasDiscount) {
                        Text(
                            "₹${service.basePrice}",
                            style = MaterialTheme.typography.labelSmall,
                            color = TextMuted,
                            textDecoration = TextDecoration.LineThrough,
                        )
                    }
                }
                Surface(
                    onClick = onAddToCart,
                    shape = RoundedCornerShape(6.dp),
                    color = FkOrange,
                ) {
                    Text(
                        "ADD",
                        Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Black,
                        color = TextPrimary,
                    )
                }
            }
        }
    }
}

@Composable
private fun RecentlyViewedTile(service: Service, onClick: () -> Unit) {
    val cat = APP_CATEGORIES.find { it.id == service.categoryId }
    Card(
        modifier = Modifier
            .width(150.dp)
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = White),
        elevation = CardDefaults.cardElevation(1.dp),
    ) {
        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Box(
                Modifier
                    .size(38.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(cat?.let { Color(it.bgColor) } ?: FkBlueLight),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    categoryIcon(service.categoryId),
                    null,
                    tint = cat?.let { Color(it.color) } ?: FkBlue,
                    modifier = Modifier.size(20.dp),
                )
            }
            Text(service.name, maxLines = 1, overflow = TextOverflow.Ellipsis, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
            Text("₹${service.displayPrice}", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.ExtraBold, color = FkBlue)
        }
    }
}

// ─── Trust Stats ──────────────────────────────────────────────────────────

@Composable
private fun TrustStatsSection() {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 14.dp, vertical = 8.dp),
        shape = RoundedCornerShape(14.dp),
        colors = CardDefaults.cardColors(containerColor = White),
        elevation = CardDefaults.cardElevation(1.dp),
    ) {
        Row(
            Modifier
                .fillMaxWidth()
                .padding(16.dp),
            horizontalArrangement = Arrangement.SpaceAround,
        ) {
            listOf(
                Triple("38 Areas", "Localities", Icons.Filled.LocationOn),
                Triple("22 Services", "Categories", Icons.Filled.VerifiedUser),
                Triple("45 Min", "Dispatch SLA", Icons.Filled.Schedule),
                Triple("30 Days", "Warranty", Icons.Filled.Shield),
            ).forEach { (value, label, icon) ->
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    Box(
                        Modifier
                            .size(32.dp)
                            .clip(CircleShape)
                            .background(FkBlueLight),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(icon, null, tint = FkBlue, modifier = Modifier.size(16.dp))
                    }
                    Text(value, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
                    Text(label, style = MaterialTheme.typography.labelSmall, color = TextMuted)
                }
            }
        }
    }
}

// ─── Membership Teaser ────────────────────────────────────────────────────

@Composable
private fun MembershipTeaserSection() {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 14.dp, vertical = 6.dp),
        shape = RoundedCornerShape(14.dp),
        colors = CardDefaults.cardColors(containerColor = FkBlue),
        elevation = CardDefaults.cardElevation(2.dp),
    ) {
        Column(
            Modifier.padding(18.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Icon(Icons.Filled.WorkspacePremium, null, tint = FkYellow, modifier = Modifier.size(20.dp))
                Text(
                    "Smart Care — ₹999/year",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.ExtraBold,
                    color = White,
                )
            }
            Text(
                "Save 10% on every booking, get priority slots, and 6-month warranty on all services.",
                style = MaterialTheme.typography.bodySmall,
                color = Color(0xFFDBEAFE),
            )
            listOf("10% discount on all labor", "1 free Home Safety Inspection/year", "Priority booking slots").forEach { f ->
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Icon(Icons.Filled.Check, null, tint = FkYellow, modifier = Modifier.size(14.dp))
                    Text(f, style = MaterialTheme.typography.bodySmall, color = White)
                }
            }
        }
    }
}
