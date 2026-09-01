package com.example.homiesapp.ui.cart

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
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
fun CartScreen(
    cartItems: List<CartItem>,
    membership: MembershipTier,
    onBack: () -> Unit,
    onUpdateQty: (String, Int) -> Unit,
    onRemove: (String) -> Unit,
    onPlaceOrder: () -> Unit,
) {
    val subtotal   = cartItems.sumOf { (it.service.discountedPrice ?: it.service.basePrice) * it.quantity }
    val discount   = (subtotal * membership.discount).toInt()
    val total      = subtotal - discount
    var showConfirm by remember { mutableStateOf(false) }

    if (showConfirm) {
        AlertDialog(
            onDismissRequest = { showConfirm = false },
            icon = { Icon(Icons.Filled.CheckCircle, null, tint = EmeraldAccent, modifier = Modifier.size(36.dp)) },
            title = {
                Text("Booking Confirmed!", fontWeight = FontWeight.ExtraBold, color = TextPrimary)
            },
            text = {
                Text(
                    "Your booking of ₹$total has been placed. Our technician will be assigned shortly.",
                    color = TextSecondary,
                    lineHeight = 20.sp,
                )
            },
            confirmButton = {
                Button(
                    onClick = { showConfirm = false; onPlaceOrder() },
                    colors  = ButtonDefaults.buttonColors(containerColor = BrandBlack),
                ) { Text("Track Booking") }
            },
            dismissButton = {
                TextButton(onClick = { showConfirm = false }) { Text("Close") }
            }
        )
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text("Cart", fontWeight = FontWeight.ExtraBold, color = White)
                },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.Filled.ArrowBack, "Back", tint = White)
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = BrandBlack),
            )
        },
        containerColor = BrandSurface,
        bottomBar = {
            if (cartItems.isNotEmpty()) {
                Surface(shadowElevation = 8.dp, color = White) {
                    Column(
                        Modifier
                            .fillMaxWidth()
                            .navigationBarsPadding()
                            .padding(horizontal = 20.dp, vertical = 16.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        // Bill summary
                        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            BillRow("Subtotal", "₹$subtotal")
                            if (discount > 0) {
                                BillRow("${membership.label} discount (${(membership.discount * 100).toInt()}%)", "-₹$discount", EmeraldAccent)
                            }
                            HorizontalDivider(color = BrandBorder)
                            BillRow("Total", "₹$total", fontWeight = FontWeight.ExtraBold, textSize = 18)
                        }

                        Button(
                            onClick = { showConfirm = true },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(54.dp),
                            shape  = RoundedCornerShape(14.dp),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = BrandBlack,
                                contentColor   = White,
                            ),
                        ) {
                            Icon(Icons.Filled.CheckCircle, null, modifier = Modifier.size(20.dp))
                            Spacer(Modifier.width(8.dp))
                            Text("Place Booking · ₹$total", fontWeight = FontWeight.ExtraBold, fontSize = 16.sp)
                        }
                    }
                }
            }
        }
    ) { inner ->
        if (cartItems.isEmpty()) {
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
                    Icon(Icons.Filled.ShoppingCartCheckout, null, tint = TextMuted, modifier = Modifier.size(72.dp))
                    Text("Your cart is empty", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = TextMuted)
                    Text("Add services to get started", style = MaterialTheme.typography.bodySmall, color = TextMuted)
                    Button(onClick = onBack, colors = ButtonDefaults.buttonColors(containerColor = BrandBlack)) {
                        Text("Browse Services")
                    }
                }
            }
        } else {
            LazyColumn(
                Modifier
                    .fillMaxSize()
                    .padding(inner),
                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                // Service area info card
                item {
                    Card(
                        shape  = RoundedCornerShape(14.dp),
                        colors = CardDefaults.cardColors(containerColor = Color(0xFFF0FDF4)),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Row(
                            Modifier.padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            Icon(Icons.Filled.LocationOn, null, tint = EmeraldAccent, modifier = Modifier.size(20.dp))
                            Column {
                                Text("14, Thornhill Road, Civil Lines", style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold, color = TextPrimary)
                                Text("Prayagraj · 211001", style = MaterialTheme.typography.labelSmall, color = TextMuted)
                            }
                        }
                    }
                }

                // Slot card
                item {
                    Card(
                        shape  = RoundedCornerShape(14.dp),
                        colors = CardDefaults.cardColors(containerColor = Color.White),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Row(
                            Modifier.padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            Icon(Icons.Filled.CalendarToday, null, tint = AmberAccent, modifier = Modifier.size(20.dp))
                            Column {
                                Text("Today · 10:00 AM – 12:00 PM", style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold, color = TextPrimary)
                                Text("Earliest available slot", style = MaterialTheme.typography.labelSmall, color = TextMuted)
                            }
                            Spacer(Modifier.weight(1f))
                            TextButton(onClick = {}) { Text("Change", fontSize = 12.sp) }
                        }
                    }
                }

                // Membership badge
                if (membership != MembershipTier.FREE) {
                    item {
                        Row(
                            Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(10.dp))
                                .background(EmeraldLight)
                                .padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Icon(Icons.Filled.WorkspacePremium, null, tint = EmeraldAccent, modifier = Modifier.size(18.dp))
                            Text(
                                "${membership.label} — ${(membership.discount * 100).toInt()}% discount applied",
                                style = MaterialTheme.typography.labelMedium,
                                color = Color(0xFF065F46),
                                fontWeight = FontWeight.SemiBold,
                            )
                        }
                    }
                }

                // Cart items
                items(cartItems) { item ->
                    CartItemRow(
                        item     = item,
                        onAdd    = { onUpdateQty(item.service.id, +1) },
                        onRemove = { onUpdateQty(item.service.id, -1) },
                        onDelete = { onRemove(item.service.id) },
                    )
                }
            }
        }
    }
}

@Composable
private fun CartItemRow(
    item: CartItem,
    onAdd: () -> Unit,
    onRemove: () -> Unit,
    onDelete: () -> Unit,
) {
    val cat = APP_CATEGORIES.find { it.id == item.service.categoryId }

    Card(
        shape  = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        elevation = CardDefaults.cardElevation(1.dp),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Row(
            Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            Box(
                Modifier
                    .size(50.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(cat?.let { Color(it.bgColor) } ?: AmberLight),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    com.example.homiesapp.ui.home.categoryIcon(item.service.categoryId),
                    null,
                    tint = cat?.let { Color(it.color) } ?: AmberAccent,
                    modifier = Modifier.size(26.dp),
                )
            }

            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    item.service.name,
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = TextPrimary,
                    maxLines = 2,
                    overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis,
                )
                Text(
                    "₹${item.service.displayPrice} × ${item.quantity} = ₹${item.service.displayPrice * item.quantity}",
                    style = MaterialTheme.typography.bodySmall,
                    color = TextSecondary,
                )
                // Qty counter
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(0.dp),
                ) {
                    IconButton(
                        onClick = onRemove,
                        modifier = Modifier.size(32.dp),
                    ) {
                        Icon(Icons.Filled.Remove, null, tint = BrandBlack, modifier = Modifier.size(18.dp))
                    }
                    Text(
                        item.quantity.toString(),
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = TextPrimary,
                        modifier = Modifier.widthIn(min = 24.dp),
                        textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                    )
                    IconButton(
                        onClick = onAdd,
                        modifier = Modifier.size(32.dp),
                    ) {
                        Icon(Icons.Filled.Add, null, tint = BrandBlack, modifier = Modifier.size(18.dp))
                    }
                }
            }

            IconButton(onClick = onDelete, modifier = Modifier.size(36.dp)) {
                Icon(Icons.Filled.DeleteOutline, "Remove", tint = Color(0xFFEF4444))
            }
        }
    }
}

@Composable
private fun BillRow(
    label: String,
    value: String,
    valueColor: Color = TextPrimary,
    fontWeight: FontWeight = FontWeight.Normal,
    textSize: Int = 14,
) {
    Row(
        Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        Text(label, style = MaterialTheme.typography.bodyMedium, color = TextSecondary)
        Text(
            value,
            style = MaterialTheme.typography.bodyMedium.copy(fontSize = textSize.sp),
            fontWeight = fontWeight,
            color = valueColor,
        )
    }
}
