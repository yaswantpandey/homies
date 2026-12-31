package com.example.homiesapp.ui.profile

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.homiesapp.data.*
import com.example.homiesapp.theme.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ProfileScreen(
    user: User,
    services: List<Service> = emptyList(),
    wishlistIds: List<String> = emptyList(),
    onOpenOrders: () -> Unit = {},
    onOpenHealthCard: () -> Unit = {},
    onOpenLocation: () -> Unit = {},
    onServiceClick: (String) -> Unit = {},
    onAddToCart: (Service) -> Unit = {},
    onRemoveWishlist: (String) -> Unit = {},
    onAccountClick: () -> Unit,
    onBack: () -> Unit,
) {
    val context = LocalContext.current
    var showHelpDialog by remember { mutableStateOf(false) }
    val wishlistedServices = remember(services, wishlistIds) {
        wishlistIds.mapNotNull { id -> services.find { it.id == id } }
    }
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("My Profile", fontWeight = FontWeight.ExtraBold, color = White) },
                navigationIcon = {
                    IconButton(onClick = onBack) { Icon(Icons.Filled.ArrowBack, "Back", tint = White) }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = BrandBlack),
            )
        },
        containerColor = BrandSurface,
    ) { inner ->
        Column(
            Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(inner),
        ) {
            // ─── Profile Header (Flipkart Blue) ─────────────────────────
            Box(
                Modifier
                    .fillMaxWidth()
                    .background(
                        Brush.linearGradient(listOf(FkBlue, FkBlueDark))
                    )
                    .padding(24.dp),
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    // Avatar
                    Box(
                        Modifier
                            .size(76.dp)
                            .clip(CircleShape)
                            .background(
                                Brush.linearGradient(listOf(FkYellow, FkYellowDark))
                            ),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            user.name.take(1).uppercase(),
                            style = MaterialTheme.typography.headlineMedium,
                            fontWeight = FontWeight.ExtraBold,
                            color = TextPrimary,
                        )
                    }

                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(4.dp),
                    ) {
                        Text(
                            user.name,
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.ExtraBold,
                            color = White,
                        )
                        if (user.phone.isNotBlank()) Text(
                            user.phone,
                            style = MaterialTheme.typography.bodyMedium,
                            color = Color(0xFFDBEAFE),
                        )
                        if (user.email != null) {
                            Text(
                                user.email,
                                style = MaterialTheme.typography.bodySmall,
                                color = Color(0xFFBFDBFE),
                            )
                        }
                    }

                    // Membership badge
                    MembershipBadge(user.membership)
                    Button(
                        onClick = onAccountClick,
                        colors = ButtonDefaults.buttonColors(containerColor = White, contentColor = FkBlue),
                        shape = RoundedCornerShape(8.dp),
                    ) {
                        Text(if (user.id.isEmpty()) "Sign in" else "Sign out", fontWeight = FontWeight.ExtraBold)
                    }
                }
            }

            Spacer(Modifier.height(12.dp))

            // ─── Flipkart 2x2 Quick Action Hub ────────────────────────────
            Column(
                Modifier.fillMaxWidth().padding(horizontal = 16.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    QuickHubTile(
                        icon = Icons.Filled.Receipt,
                        title = "Orders",
                        subtitle = "Track bookings",
                        onClick = onOpenOrders,
                        modifier = Modifier.weight(1f),
                    )
                    QuickHubTile(
                        icon = Icons.Filled.Favorite,
                        title = "Wishlist",
                        subtitle = "${wishlistedServices.size} saved",
                        iconTint = FkCoral,
                        onClick = {},
                        modifier = Modifier.weight(1f),
                    )
                }
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    QuickHubTile(
                        icon = Icons.Filled.LocationOn,
                        title = "Addresses",
                        subtitle = "Prayagraj pin",
                        iconTint = FkGreen,
                        onClick = onOpenLocation,
                        modifier = Modifier.weight(1f),
                    )
                    QuickHubTile(
                        icon = Icons.Filled.Help,
                        title = "Help & Care",
                        subtitle = "Call / Email us",
                        iconTint = FkBlue,
                        onClick = { showHelpDialog = true },
                        modifier = Modifier.weight(1f),
                    )
                }
            }

            // ─── Saved Wishlist List ──────────────────────────────────────
            if (wishlistedServices.isNotEmpty()) {
                SectionTitle("Saved Wishlist (${wishlistedServices.size})")
                ProfileMenuCard {
                    wishlistedServices.forEachIndexed { idx, svc ->
                        Row(
                            Modifier
                                .fillMaxWidth()
                                .clickable { onServiceClick(svc.id) }
                                .padding(horizontal = 14.dp, vertical = 12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Column(Modifier.weight(1f)) {
                                Text(svc.name, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Bold, color = TextPrimary)
                                Text("₹${svc.displayPrice}", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.ExtraBold, color = FkGreen)
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                                Surface(
                                    onClick = { onAddToCart(svc) },
                                    shape = RoundedCornerShape(6.dp),
                                    color = FkOrange,
                                ) {
                                    Text(
                                        "+ Add",
                                        Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.Black,
                                        color = TextPrimary,
                                    )
                                }
                                IconButton(onClick = { onRemoveWishlist(svc.id) }, modifier = Modifier.size(28.dp)) {
                                    Icon(Icons.Filled.Close, "Remove", tint = TextMuted, modifier = Modifier.size(16.dp))
                                }
                            }
                        }
                        if (idx < wishlistedServices.lastIndex) {
                            HorizontalDivider(Modifier.padding(horizontal = 14.dp), color = BrandBorder)
                        }
                    }
                }
            }

            Spacer(Modifier.height(10.dp))

            // ─── Membership Plans ─────────────────────────────────────────
            SectionTitle("Membership Plans")
            MEMBERSHIP_PLANS.forEach { plan ->
                MembershipPlanCard(plan, isActive = plan.tier == user.membership)
            }

            Spacer(Modifier.height(8.dp))

            // ─── Account Settings & Support ───────────────────────────────
            SectionTitle("Account & Help")
            ProfileMenuCard {
                ProfileMenuRow(Icons.Filled.LocationOn, "Saved Addresses", "Manage your delivery addresses", onClick = onOpenLocation)
                HorizontalDivider(Modifier.padding(horizontal = 16.dp), color = BrandBorder)
                ProfileMenuRow(Icons.Filled.Notifications, "Notifications", "Manage alerts & reminders")
                HorizontalDivider(Modifier.padding(horizontal = 16.dp), color = BrandBorder)
                ProfileMenuRow(Icons.Filled.HealthAndSafety, "AI Home Health Card", "Run your free property safety check", onClick = onOpenHealthCard)
                HorizontalDivider(Modifier.padding(horizontal = 16.dp), color = BrandBorder)
                ProfileMenuRow(Icons.Filled.Help, "Help & Support", "+91 91980 65478 · rayaraservices@gmail.com", onClick = { showHelpDialog = true })
            }

            if (showHelpDialog) {
                AlertDialog(
                    onDismissRequest = { showHelpDialog = false },
                    title = { Text("Homies Help & Support", fontWeight = FontWeight.ExtraBold) },
                    text = {
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text("Prayagraj Customer Support (7 AM – 10 PM IST):", fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                            Text("• Phone / WhatsApp: +91 91980 65478", fontSize = 13.sp)
                            Text("• Email: rayaraservices@gmail.com", fontSize = 13.sp)
                            Text("• Coverage: 30-day free rework warranty & ₹10,000 service protection.", fontSize = 12.sp, color = TextSecondary)
                        }
                    },
                    confirmButton = {
                        Button(
                            onClick = {
                                showHelpDialog = false
                                runCatching {
                                    context.startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:+919198065478")))
                                }
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = FkBlue),
                        ) {
                            Text("Call Support")
                        }
                    },
                    dismissButton = {
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            TextButton(
                                onClick = {
                                    showHelpDialog = false
                                    runCatching {
                                        context.startActivity(Intent(Intent.ACTION_SENDTO, Uri.parse("mailto:rayaraservices@gmail.com")))
                                    }
                                }
                            ) {
                                Text("Email")
                            }
                            TextButton(onClick = { showHelpDialog = false }) {
                                Text("Close")
                            }
                        }
                    },
                )
            }

            Spacer(Modifier.height(24.dp))

            // Version footer
            Text(
                "Homies · Full Home Services · Prayagraj, UP",
                style = MaterialTheme.typography.labelSmall,
                color = TextMuted,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 8.dp),
                textAlign = androidx.compose.ui.text.style.TextAlign.Center,
            )
        }
    }
}

@Composable
private fun MembershipBadge(tier: MembershipTier) {
    val (icon, label, bg, fg) = when (tier) {
        MembershipTier.FREE             -> Quadruple(Icons.Filled.Person,           "Free Plan",          Color(0xFFEFF6FF), FkBlue)
        MembershipTier.SMART_CARE       -> Quadruple(Icons.Filled.Star,             "Smart Care",         FkYellow,          TextPrimary)
        MembershipTier.FAMILY_CARE_PLUS -> Quadruple(Icons.Filled.WorkspacePremium, "Family Care Plus",   FkYellow,          TextPrimary)
    }
    Row(
        Modifier
            .clip(RoundedCornerShape(50))
            .background(bg)
            .padding(horizontal = 16.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Icon(icon, null, tint = fg, modifier = Modifier.size(16.dp))
        Text(label, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.ExtraBold, color = fg)
    }
}

@Composable
private fun MembershipPlanCard(plan: MembershipPlan, isActive: Boolean) {
    val accentColor = Color(plan.accentColor)
    val isPopular = plan.badge == "Popular"
    val isBestValue = plan.badge == "Best Value"

    Card(
        Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 5.dp),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(
            containerColor = if (isActive) Color(accentColor.red, accentColor.green, accentColor.blue, 0.08f) else White
        ),
        border = if (isActive) CardDefaults.outlinedCardBorder().copy(
            brush = Brush.linearGradient(listOf(accentColor, accentColor))
        ) else null,
        elevation = CardDefaults.cardElevation(if (isActive) 0.dp else 1.dp),
    ) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(
                Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column {
                    Text(plan.tier.label, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
                    Text(
                        if (plan.price == 0) "Free forever" else "₹${plan.price}/${plan.period}",
                        style = MaterialTheme.typography.bodySmall,
                        color = accentColor,
                        fontWeight = FontWeight.Bold,
                    )
                }
                if (plan.badge != null) {
                    Surface(
                        shape = RoundedCornerShape(50),
                        color = if (isPopular) IndigoLight else EmeraldLight,
                    ) {
                        Text(
                            plan.badge,
                            Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Black,
                            color = if (isPopular) IndigoAccent else EmeraldDark,
                        )
                    }
                }
            }
            plan.features.take(3).forEach { f ->
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Icon(Icons.Filled.CheckCircle, null, tint = accentColor, modifier = Modifier.size(14.dp))
                    Text(f, style = MaterialTheme.typography.bodySmall, color = TextSecondary)
                }
            }
            if (!isActive) {
                Button(
                    onClick = {},
                    modifier = Modifier.fillMaxWidth(),
                    shape  = RoundedCornerShape(10.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = accentColor),
                ) {
                    Text(plan.cta, fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                }
            } else {
                OutlinedButton(
                    onClick = {},
                    modifier = Modifier.fillMaxWidth(),
                    shape  = RoundedCornerShape(10.dp),
                ) {
                    Icon(Icons.Filled.CheckCircle, null, modifier = Modifier.size(14.dp), tint = EmeraldAccent)
                    Spacer(Modifier.width(6.dp))
                    Text("Current Plan", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp, color = EmeraldAccent)
                }
            }
        }
    }
}

@Composable
private fun SectionTitle(text: String) {
    Text(
        text,
        style = MaterialTheme.typography.titleSmall,
        fontWeight = FontWeight.ExtraBold,
        color = TextPrimary,
        modifier = Modifier.padding(horizontal = 16.dp, vertical = 10.dp),
    )
}

@Composable
private fun ProfileMenuCard(content: @Composable () -> Unit) {
    Card(
        Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = White),
        elevation = CardDefaults.cardElevation(1.dp),
    ) {
        content()
    }
}

@Composable
private fun ProfileMenuRow(
    icon: ImageVector,
    title: String,
    subtitle: String,
    iconTint: Color = FkBlue,
    onClick: () -> Unit = {},
) {
    Row(
        Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Box(
            Modifier
                .size(38.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(FkBlueLight),
            contentAlignment = Alignment.Center,
        ) {
            Icon(icon, null, tint = iconTint, modifier = Modifier.size(20.dp))
        }
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(1.dp)) {
            Text(title, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold, color = TextPrimary)
            Text(subtitle, style = MaterialTheme.typography.labelSmall, color = TextMuted)
        }
        Icon(Icons.Filled.ChevronRight, null, tint = TextMuted, modifier = Modifier.size(18.dp))
    }
}

// Helper to destructure 4 values
data class Quadruple<A, B, C, D>(val first: A, val second: B, val third: C, val fourth: D)

@Composable
private fun QuickHubTile(
    icon: ImageVector,
    title: String,
    subtitle: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    iconTint: Color = FkBlue,
) {
    Card(
        modifier = modifier.clickable(onClick = onClick),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = White),
        elevation = CardDefaults.cardElevation(1.dp),
    ) {
        Row(
            Modifier.padding(12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Box(
                Modifier
                    .size(34.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(FkBlueLight),
                contentAlignment = Alignment.Center,
            ) {
                Icon(icon, null, tint = iconTint, modifier = Modifier.size(18.dp))
            }
            Column {
                Text(title, style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
                Text(subtitle, style = MaterialTheme.typography.labelSmall, color = TextMuted)
            }
        }
    }
}
