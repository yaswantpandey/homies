package com.example.homiesapp.ui.orders

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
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

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun OrdersScreen(
    bookings: List<Booking>,
    signedIn: Boolean,
    message: String?,
    onSignIn: () -> Unit,
    onRetry: () -> Unit,
    onBack: () -> Unit,
) {
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("My Orders", fontWeight = FontWeight.ExtraBold, color = White) },
                navigationIcon = {
                    IconButton(onClick = onBack) { Icon(Icons.Filled.ArrowBack, "Back", tint = White) }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = BrandBlack),
            )
        },
        containerColor = BrandSurface,
    ) { inner ->
        if (bookings.isEmpty()) {
            Box(
                Modifier
                    .fillMaxSize()
                    .padding(inner),
                contentAlignment = Alignment.Center,
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Icon(Icons.Filled.Receipt, null, tint = TextMuted, modifier = Modifier.size(72.dp))
                    when {
                        !signedIn -> Button(onClick = onSignIn) { Text("Sign in to view orders") }
                        !ApiService.configured -> Text("Booking API not configured.", color = TextMuted)
                        message != null -> {
                            Text(message, color = TextMuted)
                            if (message != "Loading orders…") TextButton(onClick = onRetry) { Text("Retry") }
                        }
                        else -> Text("No orders yet", style = MaterialTheme.typography.titleMedium, color = TextMuted)
                    }
                }
            }
        } else {
            LazyColumn(
                Modifier
                    .fillMaxSize()
                    .padding(inner),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                // Active bookings first
                val active   = bookings.filter { it.status != BookingStatus.PAYMENT_SETTLED }
                val past     = bookings.filter { it.status == BookingStatus.PAYMENT_SETTLED }

                if (active.isNotEmpty()) {
                    item {
                        Text("Active", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
                    }
                    items(active) { BookingCard(it) }
                }

                if (past.isNotEmpty()) {
                    item {
                        Text("Past", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.ExtraBold, color = TextMuted, modifier = Modifier.padding(top = 8.dp))
                    }
                    items(past) { BookingCard(it, dimmed = true) }
                }
            }
        }
    }
}

@Composable
private fun BookingCard(booking: Booking, dimmed: Boolean = false) {
    var expanded by remember { mutableStateOf(!dimmed) }
    val cat = APP_CATEGORIES.find { it.id == booking.service.categoryId }

    Card(
        shape  = RoundedCornerShape(18.dp),
        colors = CardDefaults.cardColors(containerColor = if (dimmed) Color(0xFFF9FAFB) else White),
        elevation = CardDefaults.cardElevation(if (dimmed) 0.dp else 2.dp),
        modifier = Modifier
            .fillMaxWidth()
            .clickable { expanded = !expanded },
    ) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            // Header
            Row(
                Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Box(
                    Modifier
                        .size(46.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(cat?.let { Color(it.bgColor) } ?: AmberLight),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        com.example.homiesapp.ui.home.categoryIcon(booking.service.categoryId),
                        null,
                        tint = cat?.let { Color(it.color) } ?: AmberAccent,
                        modifier = Modifier.size(26.dp),
                    )
                }
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Text(
                        booking.service.name,
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = if (dimmed) TextSecondary else TextPrimary,
                    )
                    Text(
                        remember(booking.scheduledAt) { formatServiceTime(booking.scheduledAt) },
                        style = MaterialTheme.typography.bodySmall,
                        color = TextMuted,
                    )
                }
                StatusBadge(booking.status)
            }

            // Booking tracker — show when expanded
            if (expanded) {
                val uriHandler = androidx.compose.ui.platform.LocalUriHandler.current
                val address = booking.address
                if (address.latitude != null && address.longitude != null) {
                    TextButton(onClick = {
                        uriHandler.openUri("https://www.openstreetmap.org/?mlat=${address.latitude}&mlon=${address.longitude}#map=18/${address.latitude}/${address.longitude}")
                    }) { Text("View service pin · " + address.pincode) }
                }
                HorizontalDivider(color = BrandBorder)
                BookingTracker(booking.status)

                // Worker info
                if (booking.workerName != null && booking.status != BookingStatus.BOOKING_CONFIRMED) {
                    Row(
                        Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(10.dp))
                            .background(Color(0xFFF1F5F9))
                            .padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Box(
                            Modifier
                                .size(36.dp)
                                .clip(CircleShape)
                                .background(BrandBlack),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(
                                booking.workerName.take(1),
                                color = White,
                                fontWeight = FontWeight.ExtraBold,
                                fontSize = 14.sp,
                            )
                        }
                        Column(Modifier.weight(1f)) {
                            Text(booking.workerName, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
                            Text("Assigned technician", style = MaterialTheme.typography.labelSmall, color = TextMuted)
                        }
                        if (booking.workerPhone != null) {
                            IconButton(
                                onClick = { uriHandler.openUri("tel:" + android.net.Uri.encode(booking.workerPhone)) },
                                modifier = Modifier
                                    .size(36.dp)
                                    .clip(CircleShape)
                                    .background(EmeraldAccent),
                            ) {
                                Icon(Icons.Filled.Call, null, tint = White, modifier = Modifier.size(18.dp))
                            }
                        }
                    }
                }

                // Amount
                Row(
                    Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(if (booking.status == BookingStatus.PAYMENT_SETTLED) "Total paid" else "Booking total", style = MaterialTheme.typography.bodySmall, color = TextMuted)
                    Text("₹${booking.totalAmount}", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
                }
            }
        }
    }
}

@Composable
private fun StatusBadge(status: BookingStatus) {
    val (label, bg, fg) = when (status) {
        BookingStatus.BOOKING_CONFIRMED   -> Triple("Confirmed",  Color(0xFFDBEAFE), Color(0xFF1D4ED8))
        BookingStatus.TECHNICIAN_ASSIGNED -> Triple("Assigned",   Color(0xFFEDE9FE), Color(0xFF7C3AED))
        BookingStatus.ON_THE_WAY          -> Triple("On the Way", Color(0xFFFEF3C7), AmberDark)
        BookingStatus.JOB_STARTED         -> Triple("In Progress",Color(0xFFD1FAE5), EmeraldDark)
        BookingStatus.JOB_COMPLETED       -> Triple("Completed",  Color(0xFFD1FAE5), EmeraldDark)
        BookingStatus.PAYMENT_SETTLED     -> Triple("Settled",    Color(0xFFF3F4F6), TextMuted)
    }
    Surface(shape = RoundedCornerShape(50), color = bg) {
        Text(
            label,
            Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.ExtraBold,
            color = fg,
        )
    }
}

@Composable
private fun BookingTracker(currentStatus: BookingStatus) {
    val steps = BookingStatus.values()
    val currentIdx = steps.indexOf(currentStatus)

    Column(verticalArrangement = Arrangement.spacedBy(0.dp)) {
        steps.forEachIndexed { idx, step ->
            val isDone   = idx < currentIdx
            val isCurrent = idx == currentIdx

            Row(
                Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(14.dp),
                verticalAlignment = Alignment.Top,
            ) {
                // Timeline line + dot
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.width(24.dp),
                ) {
                    Box(
                        Modifier
                            .size(22.dp)
                            .clip(CircleShape)
                            .background(
                                when {
                                    isDone    -> FkGreen
                                    isCurrent -> FkBlue
                                    else      -> BrandBorder
                                }
                            ),
                        contentAlignment = Alignment.Center,
                    ) {
                        if (isDone) {
                            Icon(Icons.Filled.Check, null, tint = White, modifier = Modifier.size(13.dp))
                        } else {
                            Box(Modifier.size(8.dp).clip(CircleShape).background(if (isCurrent) FkYellow else White))
                        }
                    }
                    if (idx < steps.lastIndex) {
                        Box(
                            Modifier
                                .width(2.dp)
                                .height(32.dp)
                                .background(if (isDone) EmeraldAccent else BrandBorder)
                        )
                    }
                }

                Column(
                    Modifier.padding(top = 2.dp, bottom = if (idx < steps.lastIndex) 0.dp else 0.dp),
                    verticalArrangement = Arrangement.spacedBy(1.dp),
                ) {
                    Text(
                        step.label,
                        style = MaterialTheme.typography.labelMedium,
                        fontWeight = if (isCurrent) FontWeight.ExtraBold else FontWeight.Normal,
                        color = when {
                            isCurrent -> TextPrimary
                            isDone    -> TextSecondary
                            else      -> TextMuted
                        }
                    )
                    if (isCurrent || isDone) Text(
                        step.description,
                        style = MaterialTheme.typography.labelSmall,
                        color = TextMuted,
                        lineHeight = 15.sp,
                        modifier = Modifier.padding(bottom = 12.dp),
                    )
                }
            }
        }
    }
}
