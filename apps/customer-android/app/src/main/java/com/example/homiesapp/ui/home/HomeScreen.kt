package com.example.homiesapp.ui.home

import androidx.compose.foundation.background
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
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.homiesapp.data.*
import com.example.homiesapp.theme.*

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

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(
    onCategoryClick: (String) -> Unit,
    onServiceClick: (String) -> Unit,
    onCartClick: () -> Unit,
    cartCount: Int,
) {
    val scrollState = rememberScrollState()
    val repo = remember { DefaultDataRepository() }
    val mostBooked = remember { repo.getMostBooked() }
    val categories = remember { repo.getCategories() }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text(
                            "HomiesApp",
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.Black,
                            color = White,
                        )
                        Text(
                            "Civil Lines · 211001",
                            style = MaterialTheme.typography.labelSmall,
                            color = Color(0xFF94A3B8),
                        )
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = BrandBlack,
                    titleContentColor = White,
                ),
                actions = {
                    BadgedBox(
                        badge = {
                            if (cartCount > 0)
                                Badge(containerColor = AmberAccent, contentColor = BrandBlack) {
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
        },
        containerColor = BrandSurface,
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(scrollState)
                .padding(innerPadding),
        ) {
            // ─── Hero Banner ──────────────────────────────────────────────
            HeroBannerSection()

            // ─── Service Categories ───────────────────────────────────────
            SectionHeader("What do you need fixed?", "Verified Service Catalog")
            CategoriesRow(categories, onCategoryClick)

            // ─── Most Booked ──────────────────────────────────────────────
            SectionHeader("Most Booked", "Top Picks in Prayagraj")
            MostBookedRow(mostBooked, onServiceClick)

            // ─── Trust Stats ──────────────────────────────────────────────
            TrustStatsSection()

            // ─── Membership Teaser ────────────────────────────────────────
            MembershipTeaserSection()

            Spacer(Modifier.height(24.dp))
        }
    }
}

// ─── Hero Banner ─────────────────────────────────────────────────────────

@Composable
private fun HeroBannerSection() {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .background(
                Brush.linearGradient(
                    listOf(BrandBlack, Color(0xFF1E293B), Color(0xFF0F2A1A))
                )
            )
            .padding(horizontal = 20.dp, vertical = 28.dp)
    ) {
        // Amber glow orb
        Box(
            Modifier
                .size(180.dp)
                .offset(x = (-30).dp, y = (-20).dp)
                .clip(CircleShape)
                .background(Color(0x1AF59E0B))
        )

        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            // Live pill
            Row(
                Modifier
                    .clip(RoundedCornerShape(50))
                    .background(Color(0x1AFFFFFF))
                    .padding(horizontal = 12.dp, vertical = 6.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Box(
                    Modifier
                        .size(7.dp)
                        .clip(CircleShape)
                        .background(AmberAccent)
                )
                Text(
                    "AI-Powered · Prayagraj",
                    style = MaterialTheme.typography.labelSmall,
                    color = AmberAccent,
                    fontWeight = FontWeight.Bold,
                )
            }

            Text(
                "Expert Home Services,\nDelivered in 45 Mins",
                style = MaterialTheme.typography.headlineMedium,
                fontWeight = FontWeight.Black,
                color = White,
                lineHeight = 32.sp,
            )

            Text(
                "Verified electricians, plumbers, AC experts & deep cleaners at your doorstep. Transparent pricing · 30-day warranty.",
                style = MaterialTheme.typography.bodySmall,
                color = Color(0xFFCBD5E1),
                lineHeight = 18.sp,
            )

            // Stats row
            Row(horizontalArrangement = Arrangement.spacedBy(20.dp)) {
                listOf("10K+ Bookings", "300+ Experts", "4.87★ Rating").forEach { stat ->
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                    ) {
                        Box(
                            Modifier
                                .size(6.dp)
                                .clip(CircleShape)
                                .background(EmeraldAccent)
                        )
                        Text(
                            stat,
                            style = MaterialTheme.typography.labelSmall,
                            color = Color(0xFF94A3B8),
                            fontWeight = FontWeight.SemiBold,
                        )
                    }
                }
            }
        }
    }
}

// ─── Section Header ───────────────────────────────────────────────────────

@Composable
private fun SectionHeader(title: String, subtitle: String) {
    Column(
        Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp)
            .padding(top = 24.dp, bottom = 12.dp)
    ) {
        Text(
            subtitle.uppercase(),
            style = MaterialTheme.typography.labelSmall,
            color = AmberDark,
            fontWeight = FontWeight.Black,
            letterSpacing = 0.8.sp,
        )
        Text(
            title,
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.ExtraBold,
            color = TextPrimary,
        )
    }
}

// ─── Categories Row ───────────────────────────────────────────────────────

@Composable
private fun CategoriesRow(
    categories: List<ServiceCategory>,
    onCategoryClick: (String) -> Unit,
) {
    Row(
        Modifier
            .horizontalScroll(rememberScrollState())
            .padding(horizontal = 16.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        categories.forEach { cat ->
            CategoryChip(cat, onClick = { onCategoryClick(cat.id) })
        }
    }
}

@Composable
private fun CategoryChip(category: ServiceCategory, onClick: () -> Unit) {
    val iconColor  = Color(category.color)
    val bgColor    = Color(category.bgColor)

    Column(
        modifier = Modifier
            .clip(RoundedCornerShape(16.dp))
            .background(White)
            .clickable(onClick = onClick)
            .padding(12.dp)
            .width(88.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Box(
            Modifier
                .size(52.dp)
                .clip(RoundedCornerShape(14.dp))
                .background(bgColor),
            contentAlignment = Alignment.Center,
        ) {
            Icon(
                categoryIcon(category.id),
                contentDescription = category.label,
                tint = iconColor,
                modifier = Modifier.size(28.dp),
            )
        }
        Text(
            category.label,
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.ExtraBold,
            color = TextPrimary,
            maxLines = 2,
            overflow = TextOverflow.Ellipsis,
            textAlign = androidx.compose.ui.text.style.TextAlign.Center,
            lineHeight = 14.sp,
        )
    }
}

// ─── Most Booked Row ──────────────────────────────────────────────────────

@Composable
private fun MostBookedRow(
    services: List<Service>,
    onServiceClick: (String) -> Unit,
) {
    Row(
        Modifier
            .horizontalScroll(rememberScrollState())
            .padding(horizontal = 16.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        services.forEach { svc ->
            ServiceCard(svc, onClick = { onServiceClick(svc.id) })
        }
    }
}

@Composable
private fun ServiceCard(service: Service, onClick: () -> Unit) {
    val cat = APP_CATEGORIES.find { it.id == service.categoryId }
    val accentColor = cat?.let { Color(it.color) } ?: AmberAccent

    Card(
        modifier = Modifier
            .width(200.dp)
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = White),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
    ) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            // Icon header
            Row(
                Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(
                    Modifier
                        .size(44.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(cat?.let { Color(it.bgColor) } ?: AmberLight),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        categoryIcon(service.categoryId),
                        null,
                        tint = accentColor,
                        modifier = Modifier.size(24.dp),
                    )
                }
                if (service.isMostBooked) {
                    Surface(
                        shape = RoundedCornerShape(50),
                        color = AmberLight,
                    ) {
                        Text(
                            "Popular",
                            Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                            style = MaterialTheme.typography.labelSmall,
                            color = AmberDark,
                            fontWeight = FontWeight.Black,
                        )
                    }
                }
            }

            Text(
                service.name,
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.ExtraBold,
                color = TextPrimary,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
                lineHeight = 18.sp,
            )

            // Rating
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(3.dp),
            ) {
                Icon(Icons.Filled.Star, null, tint = AmberAccent, modifier = Modifier.size(13.dp))
                Text(
                    "${service.rating}",
                    style = MaterialTheme.typography.labelSmall,
                    color = TextSecondary,
                    fontWeight = FontWeight.SemiBold,
                )
                Text(
                    "(${service.reviewCount / 1000}K+)",
                    style = MaterialTheme.typography.labelSmall,
                    color = TextMuted,
                )
            }

            // Price
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                Text(
                    "₹${service.displayPrice}",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.ExtraBold,
                    color = TextPrimary,
                )
                if (service.hasDiscount) {
                    Text(
                        "₹${service.basePrice}",
                        style = MaterialTheme.typography.bodySmall,
                        color = TextMuted,
                        textDecoration = androidx.compose.ui.text.style.TextDecoration.LineThrough,
                    )
                }
            }

            // Duration
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                Icon(Icons.Filled.Schedule, null, tint = TextMuted, modifier = Modifier.size(12.dp))
                Text(
                    "${service.durationMinutes} min",
                    style = MaterialTheme.typography.labelSmall,
                    color = TextMuted,
                )
            }
        }
    }
}

// ─── Trust Stats ──────────────────────────────────────────────────────────

@Composable
private fun TrustStatsSection() {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 8.dp),
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(containerColor = BrandBlack),
        elevation = CardDefaults.cardElevation(0.dp),
    ) {
        Row(
            Modifier
                .fillMaxWidth()
                .padding(20.dp),
            horizontalArrangement = Arrangement.SpaceAround,
        ) {
            listOf(
                Triple("10,000+", "Bookings", Icons.Filled.CheckCircle),
                Triple("300+",    "Experts",  Icons.Filled.VerifiedUser),
                Triple("4.87★",   "Rating",   Icons.Filled.Star),
                Triple("30 Days", "Warranty", Icons.Filled.Shield),
            ).forEach { (value, label, icon) ->
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    Icon(icon, null, tint = AmberAccent, modifier = Modifier.size(18.dp))
                    Text(
                        value,
                        style = MaterialTheme.typography.labelLarge,
                        fontWeight = FontWeight.ExtraBold,
                        color = White,
                    )
                    Text(
                        label,
                        style = MaterialTheme.typography.labelSmall,
                        color = Color(0xFF94A3B8),
                    )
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
            .padding(horizontal = 16.dp, vertical = 8.dp),
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(containerColor = Color(0xFF064E3B)),
        elevation = CardDefaults.cardElevation(0.dp),
    ) {
        Column(
            Modifier.padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Icon(Icons.Filled.WorkspacePremium, null, tint = AmberAccent, modifier = Modifier.size(22.dp))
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
                color = Color(0xFFA7F3D0),
                lineHeight = 18.sp,
            )
            listOf("10% discount on all labor", "1 free Home Safety Inspection/year", "Priority booking slots").forEach { f ->
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Icon(Icons.Filled.Check, null, tint = EmeraldAccent, modifier = Modifier.size(14.dp))
                    Text(f, style = MaterialTheme.typography.bodySmall, color = Color(0xFFD1FAE5))
                }
            }
        }
    }
}
