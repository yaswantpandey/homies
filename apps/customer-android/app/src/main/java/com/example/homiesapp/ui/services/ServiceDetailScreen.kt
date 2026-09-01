package com.example.homiesapp.ui.services

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.homiesapp.data.*
import com.example.homiesapp.theme.*
import com.example.homiesapp.ui.home.categoryIcon

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ServiceDetailScreen(
    serviceId: String,
    onBack: () -> Unit,
    onAddToCart: (Service) -> Unit,
    onCartClick: () -> Unit,
    cartCount: Int,
) {
    val service = remember(serviceId) { APP_SERVICES.find { it.id == serviceId } }
    val cat     = remember(service) { service?.let { APP_CATEGORIES.find { c -> c.id == it.categoryId } } }

    if (service == null) {
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
            Text("Service not found", color = TextMuted)
        }
        return
    }

    val iconColor = cat?.let { Color(it.color) } ?: AmberAccent
    val bgColor   = cat?.let { Color(it.bgColor) } ?: AmberLight
    val savings   = if (service.hasDiscount) service.basePrice - service.displayPrice else 0

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        service.name,
                        fontWeight = FontWeight.ExtraBold,
                        color = White,
                        maxLines = 1,
                        overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis,
                    )
                },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.Filled.ArrowBack, "Back", tint = White)
                    }
                },
                actions = {
                    BadgedBox(
                        badge = {
                            if (cartCount > 0) Badge(containerColor = AmberAccent, contentColor = BrandBlack) {
                                Text(cartCount.toString(), fontWeight = FontWeight.Black, fontSize = 10.sp)
                            }
                        }
                    ) {
                        IconButton(onClick = onCartClick) { Icon(Icons.Filled.ShoppingCart, "Cart", tint = White) }
                    }
                    Spacer(Modifier.width(4.dp))
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = BrandBlack),
            )
        },
        bottomBar = {
            Surface(
                shadowElevation = 8.dp,
                color = White,
            ) {
                Row(
                    Modifier
                        .fillMaxWidth()
                        .navigationBarsPadding()
                        .padding(horizontal = 20.dp, vertical = 16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column {
                        Text(
                            "₹${service.displayPrice}",
                            style = MaterialTheme.typography.headlineSmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = TextPrimary,
                        )
                        if (service.hasDiscount) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                            ) {
                                Text(
                                    "₹${service.basePrice}",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = TextMuted,
                                    textDecoration = androidx.compose.ui.text.style.TextDecoration.LineThrough,
                                )
                                Text(
                                    "Save ₹$savings",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = EmeraldAccent,
                                    fontWeight = FontWeight.Bold,
                                )
                            }
                        }
                    }
                    Button(
                        onClick  = { onAddToCart(service) },
                        shape    = RoundedCornerShape(12.dp),
                        colors   = ButtonDefaults.buttonColors(
                            containerColor = BrandBlack,
                            contentColor   = White,
                        ),
                        modifier = Modifier.height(52.dp),
                    ) {
                        Icon(Icons.Filled.AddShoppingCart, null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(8.dp))
                        Text("Add to Cart", fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                    }
                }
            }
        },
        containerColor = BrandSurface,
    ) { inner ->
        Column(
            Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(inner)
        ) {
            // ─── Hero section ─────────────────────────────────────────────
            Box(
                Modifier
                    .fillMaxWidth()
                    .background(BrandBlack)
                    .padding(24.dp),
                contentAlignment = Alignment.Center,
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(16.dp),
                ) {
                    Box(
                        Modifier
                            .size(80.dp)
                            .clip(RoundedCornerShape(22.dp))
                            .background(bgColor),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(
                            categoryIcon(service.categoryId),
                            null,
                            tint = iconColor,
                            modifier = Modifier.size(44.dp),
                        )
                    }
                    if (service.isMostBooked) {
                        Surface(
                            shape = RoundedCornerShape(50),
                            color = AmberAccent,
                        ) {
                            Text(
                                "★ Most Booked",
                                Modifier.padding(horizontal = 14.dp, vertical = 5.dp),
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.Black,
                                color = BrandBlack,
                            )
                        }
                    }
                    // Rating + Duration chips
                    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        InfoChip(Icons.Filled.Star, "${service.rating} · ${service.reviewCount / 1000}K reviews", AmberAccent)
                        InfoChip(Icons.Filled.Schedule, "${service.durationMinutes} min", Color(0xFF94A3B8))
                    }
                }
            }

            Spacer(Modifier.height(4.dp))

            // ─── Description ──────────────────────────────────────────────
            DetailCard {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("About this service", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
                    Text(service.description, style = MaterialTheme.typography.bodyMedium, color = TextSecondary, lineHeight = 22.sp)
                    Text(
                        service.subcategory,
                        Modifier
                            .clip(RoundedCornerShape(6.dp))
                            .background(bgColor)
                            .padding(horizontal = 8.dp, vertical = 4.dp),
                        style = MaterialTheme.typography.labelSmall,
                        fontWeight = FontWeight.Bold,
                        color = iconColor,
                    )
                }
            }

            // ─── Inclusions ───────────────────────────────────────────────
            DetailCard {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("What's included", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
                    service.inclusions.forEach { inc ->
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            Box(
                                Modifier
                                    .size(20.dp)
                                    .clip(RoundedCornerShape(50))
                                    .background(EmeraldLight),
                                contentAlignment = Alignment.Center,
                            ) {
                                Icon(Icons.Filled.Check, null, tint = EmeraldAccent, modifier = Modifier.size(12.dp))
                            }
                            Text(inc, style = MaterialTheme.typography.bodyMedium, color = TextPrimary)
                        }
                    }
                }
            }

            // ─── Exclusions ───────────────────────────────────────────────
            if (service.exclusions.isNotEmpty()) {
                DetailCard {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("Not included", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
                        service.exclusions.forEach { exc ->
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                Box(
                                    Modifier
                                        .size(20.dp)
                                        .clip(RoundedCornerShape(50))
                                        .background(Color(0xFFFEE2E2)),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Icon(Icons.Filled.Close, null, tint = Color(0xFFEF4444), modifier = Modifier.size(12.dp))
                                }
                                Text(exc, style = MaterialTheme.typography.bodyMedium, color = TextSecondary)
                            }
                        }
                    }
                }
            }

            // ─── Guarantee Banner ─────────────────────────────────────────
            Card(
                Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 8.dp),
                shape  = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = Color(0xFF064E3B)),
            ) {
                Row(
                    Modifier.padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Icon(Icons.Filled.VerifiedUser, null, tint = EmeraldAccent, modifier = Modifier.size(36.dp))
                    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text("30-Day Homies Guarantee", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.ExtraBold, color = White)
                        Text("₹10,000 damage cover · Free rework warranty", style = MaterialTheme.typography.bodySmall, color = Color(0xFFA7F3D0))
                    }
                }
            }

            Spacer(Modifier.height(16.dp))
        }
    }
}

@Composable
private fun InfoChip(icon: androidx.compose.ui.graphics.vector.ImageVector, text: String, iconTint: Color) {
    Row(
        Modifier
            .clip(RoundedCornerShape(50))
            .background(Color(0x1AFFFFFF))
            .padding(horizontal = 10.dp, vertical = 5.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(5.dp),
    ) {
        Icon(icon, null, tint = iconTint, modifier = Modifier.size(13.dp))
        Text(text, style = MaterialTheme.typography.labelSmall, color = White)
    }
}

@Composable
private fun DetailCard(content: @Composable ColumnScope.() -> Unit) {
    Card(
        Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 6.dp),
        shape  = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        elevation = CardDefaults.cardElevation(1.dp),
    ) {
        Column(Modifier.padding(18.dp), content = content)
    }
}
