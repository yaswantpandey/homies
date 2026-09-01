package com.example.homiesapp.ui.profile

import androidx.compose.foundation.background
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
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.homiesapp.data.*
import com.example.homiesapp.theme.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ProfileScreen(
    user: User,
    onBack: () -> Unit,
) {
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
            // ─── Profile Header ───────────────────────────────────────────
            Box(
                Modifier
                    .fillMaxWidth()
                    .background(
                        Brush.linearGradient(listOf(BrandBlack, Color(0xFF1E293B)))
                    )
                    .padding(28.dp),
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                    modifier = Modifier.fillMaxWidth(),
                ) {
                    // Avatar
                    Box(
                        Modifier
                            .size(80.dp)
                            .clip(CircleShape)
                            .background(
                                Brush.linearGradient(listOf(AmberAccent, Color(0xFFD97706)))
                            ),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            user.name.take(1).uppercase(),
                            style = MaterialTheme.typography.headlineMedium,
                            fontWeight = FontWeight.ExtraBold,
                            color = BrandBlack,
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
                        Text(
                            user.phone,
                            style = MaterialTheme.typography.bodyMedium,
                            color = Color(0xFF94A3B8),
                        )
                        if (user.email != null) {
                            Text(
                                user.email,
                                style = MaterialTheme.typography.bodySmall,
                                color = Color(0xFF64748B),
                            )
                        }
                    }

                    // Membership badge
                    MembershipBadge(user.membership)
                }
            }

            Spacer(Modifier.height(12.dp))

            // ─── Membership Plans ─────────────────────────────────────────
            SectionTitle("Membership Plans")
            MEMBERSHIP_PLANS.forEach { plan ->
                MembershipPlanCard(plan, isActive = plan.tier == user.membership)
            }

            Spacer(Modifier.height(8.dp))

            // ─── Account Settings ─────────────────────────────────────────
            SectionTitle("Account")
            ProfileMenuCard {
                ProfileMenuRow(Icons.Filled.LocationOn, "Saved Addresses", "Manage your delivery addresses")
                HorizontalDivider(Modifier.padding(horizontal = 16.dp), color = BrandBorder)
                ProfileMenuRow(Icons.Filled.Notifications, "Notifications", "Manage alerts & reminders")
                HorizontalDivider(Modifier.padding(horizontal = 16.dp), color = BrandBorder)
                ProfileMenuRow(Icons.Filled.HealthAndSafety, "Home Health Card", "View your property safety score")
                HorizontalDivider(Modifier.padding(horizontal = 16.dp), color = BrandBorder)
                ProfileMenuRow(Icons.Filled.Help, "Help & Support", "Chat with us 24/7")
                HorizontalDivider(Modifier.padding(horizontal = 16.dp), color = BrandBorder)
                ProfileMenuRow(Icons.Filled.Logout, "Sign Out", "Log out of your account", iconTint = Color(0xFFEF4444))
            }

            Spacer(Modifier.height(24.dp))

            // Version footer
            Text(
                "HomiesApp · v1.0.0 · Prayagraj, UP",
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
        MembershipTier.FREE             -> Quadruple(Icons.Filled.Person,           "Free Plan",          Color(0xFF1E293B), Color(0xFF94A3B8))
        MembershipTier.SMART_CARE       -> Quadruple(Icons.Filled.Star,             "Smart Care",         Color(0xFF312E81), Color(0xFFA5B4FC))
        MembershipTier.FAMILY_CARE_PLUS -> Quadruple(Icons.Filled.WorkspacePremium, "Family Care Plus",   Color(0xFF064E3B), AmberAccent)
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
    iconTint: Color = TextPrimary,
) {
    Row(
        Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Box(
            Modifier
                .size(38.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(Color(0xFFF3F4F6)),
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
