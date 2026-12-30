package com.example.homiesapp.ui.services

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.homiesapp.data.*
import com.example.homiesapp.theme.*
import com.example.homiesapp.ui.home.categoryIcon

private val PRAYAGRAJ_PIN_AREAS = mapOf(
    "211001" to "Civil Lines / Lukergunj",
    "211002" to "Mumfordganj / Katra",
    "211003" to "Allahpur / Bahadurganj",
    "211004" to "Teliyarganj / Rasulabad",
    "211006" to "Daraganj",
    "211007" to "Chak",
    "211008" to "Naini",
    "211010" to "Arail / Preetam Nagar",
    "211011" to "Kalyanpur",
    "211012" to "Bamrauli",
    "211013" to "Phaphamau",
    "211019" to "Jhunsi",
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ServiceDetailScreen(
    services: List<Service>,
    serviceId: String,
    onBack: () -> Unit,
    onAddToCart: (Service) -> Unit,
    onBookNow: (Service) -> Unit = onAddToCart,
    onCartClick: () -> Unit,
    cartCount: Int,
    isWishlisted: Boolean = false,
    onToggleWishlist: () -> Unit = {},
    onRecordView: () -> Unit = {},
    onServiceClick: (String) -> Unit = {},
) {
    LaunchedEffect(serviceId) {
        onRecordView()
    }
    val service = remember(services, serviceId) { services.find { it.id == serviceId } }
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
    var pinInput by remember { mutableStateOf("211001") }
    var pinCheckMsg by remember { mutableStateOf<Pair<Boolean, String>?>(null) }
    val comboPartner = remember(services, service) {
        services.firstOrNull { it.id != service.id && it.categoryId == service.categoryId }
    }
    val similarServices = remember(services, service) {
        services.filter { it.id != service.id && (it.categoryId == service.categoryId || it.isMostBooked) }.take(4)
    }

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
                    IconButton(onClick = onToggleWishlist) {
                        Icon(
                            if (isWishlisted) Icons.Filled.Favorite else Icons.Filled.FavoriteBorder,
                            "Wishlist",
                            tint = if (isWishlisted) FkCoral else White,
                        )
                    }
                    BadgedBox(
                        badge = {
                            if (cartCount > 0) Badge(containerColor = FkYellow, contentColor = TextPrimary) {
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
                Column(
                    Modifier
                        .fillMaxWidth()
                        .navigationBarsPadding()
                        .padding(horizontal = 16.dp, vertical = 12.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Row(
                        Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Column {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                            ) {
                                Text(
                                    "₹${service.displayPrice}",
                                    style = MaterialTheme.typography.headlineSmall,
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
                            if (service.hasDiscount) {
                                Text(
                                    "You save ₹$savings today",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = FkGreen,
                                    fontWeight = FontWeight.Bold,
                                )
                            }
                        }
                        Surface(shape = RoundedCornerShape(4.dp), color = FkGreenLight) {
                            Text(
                                "30-Day Warranty",
                                Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                style = MaterialTheme.typography.labelSmall,
                                color = FkGreen,
                                fontWeight = FontWeight.ExtraBold,
                            )
                        }
                    }

                    // Flipkart-style split CTA bar
                    Row(
                        Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Button(
                            onClick  = { onAddToCart(service) },
                            shape    = RoundedCornerShape(10.dp),
                            colors   = ButtonDefaults.buttonColors(
                                containerColor = FkOrange,
                                contentColor   = TextPrimary,
                            ),
                            modifier = Modifier.weight(1f).height(48.dp),
                        ) {
                            Icon(Icons.Filled.AddShoppingCart, null, modifier = Modifier.size(17.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("Add to Cart", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                        }

                        Button(
                            onClick  = { onBookNow(service) },
                            shape    = RoundedCornerShape(10.dp),
                            colors   = ButtonDefaults.buttonColors(
                                containerColor = FkCoral,
                                contentColor   = White,
                            ),
                            modifier = Modifier.weight(1f).height(48.dp),
                        ) {
                            Icon(Icons.Filled.Bolt, null, modifier = Modifier.size(17.dp))
                            Spacer(Modifier.width(4.dp))
                            Text("Book Now", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                        }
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
                            shape = RoundedCornerShape(6.dp),
                            color = FkYellow,
                        ) {
                            Text(
                                "★ Most Booked",
                                Modifier.padding(horizontal = 14.dp, vertical = 5.dp),
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.Black,
                                color = TextPrimary,
                            )
                        }
                    }
                    // Rating + Duration chips
                    Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        val ratingLabel = if (service.reviewCount > 0 && service.rating > 0f) {
                            "${service.rating} · ${service.reviewCount} reviews"
                        } else {
                            "New · Verified Service"
                        }
                        InfoChip(Icons.Filled.Star, ratingLabel, FkYellow)
                        InfoChip(Icons.Filled.Schedule, "${service.durationMinutes} min", White)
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

            // ─── Pincode Serviceability Checker (Flipkart Feature) ───────
            DetailCard {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Icon(Icons.Filled.LocationOn, null, tint = FkBlue, modifier = Modifier.size(18.dp))
                        Text("Check Service Availability", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
                    }
                    Row(
                        Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        OutlinedTextField(
                            value = pinInput,
                            onValueChange = { ch ->
                                pinInput = ch.filter { it.isDigit() }.take(6)
                                pinCheckMsg = null
                            },
                            placeholder = { Text("6-digit Prayagraj pin") },
                            singleLine = true,
                            modifier = Modifier.weight(1f),
                            shape = RoundedCornerShape(8.dp),
                        )
                        Button(
                            onClick = {
                                val area = PRAYAGRAJ_PIN_AREAS[pinInput]
                                pinCheckMsg = when {
                                    pinInput.length != 6 -> false to "Enter a valid 6-digit pincode."
                                    area != null -> true to "Available in $area ($pinInput) · 45-min arrival"
                                    pinInput.startsWith("212") -> true to "Serviceable in Prayagraj district ($pinInput) · Same-day visit"
                                    else -> false to "Pincode $pinInput is outside active Prayagraj service zones."
                                }
                            },
                            shape = RoundedCornerShape(8.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = FkBlue, contentColor = White),
                        ) {
                            Text("Check", fontWeight = FontWeight.Bold)
                        }
                    }
                    pinCheckMsg?.let { (ok, msg) ->
                        Text(
                            msg,
                            style = MaterialTheme.typography.labelMedium,
                            color = if (ok) FkGreen else Color(0xFFDC2626),
                            fontWeight = FontWeight.Bold,
                        )
                    }
                }
            }

            // ─── Frequently Booked Together Combo ────────────────────────
            if (comboPartner != null) {
                DetailCard {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text("Frequently Booked Together", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
                        Row(
                            Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(10.dp))
                                .background(BrandSurface)
                                .padding(12.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Column(Modifier.weight(1f).padding(end = 8.dp)) {
                                Text(
                                    "${service.name} + ${comboPartner.name}",
                                    style = MaterialTheme.typography.bodySmall,
                                    fontWeight = FontWeight.Bold,
                                    color = TextPrimary,
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis,
                                )
                                Text(
                                    "Combo Total: ₹${service.displayPrice + comboPartner.displayPrice}",
                                    style = MaterialTheme.typography.labelMedium,
                                    color = FkGreen,
                                    fontWeight = FontWeight.ExtraBold,
                                )
                            }
                            Surface(
                                onClick = {
                                    onAddToCart(service)
                                    onAddToCart(comboPartner)
                                },
                                shape = RoundedCornerShape(6.dp),
                                color = FkOrange,
                            ) {
                                Text(
                                    "+ Add Both",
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

            // ─── Guarantee Banner ─────────────────────────────────────────
            Card(
                Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 8.dp),
                shape  = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = FkBlueLight),
            ) {
                Row(
                    Modifier.padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Icon(Icons.Filled.VerifiedUser, null, tint = FkGreen, modifier = Modifier.size(34.dp))
                    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text("30-Day Homies Guarantee", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
                        Text("₹10,000 damage cover · Free rework warranty", style = MaterialTheme.typography.bodySmall, color = FkGreen, fontWeight = FontWeight.SemiBold)
                    }
                }
            }

            // ─── Similar Services Rail ────────────────────────────────────
            if (similarServices.isNotEmpty()) {
                Text(
                    "Similar Services",
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = TextPrimary,
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp),
                )
                Row(
                    Modifier
                        .horizontalScroll(rememberScrollState())
                        .padding(horizontal = 16.dp),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    similarServices.forEach { sim ->
                        Card(
                            modifier = Modifier.width(155.dp).clickable { onServiceClick(sim.id) },
                            shape = RoundedCornerShape(12.dp),
                            colors = CardDefaults.cardColors(containerColor = White),
                            elevation = CardDefaults.cardElevation(1.dp),
                        ) {
                            Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Text(sim.name, maxLines = 2, overflow = TextOverflow.Ellipsis, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
                                Text("₹${sim.displayPrice}", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.ExtraBold, color = FkBlue)
                            }
                        }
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
