package com.example.homiesapp.ui.cart

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import kotlinx.coroutines.launch
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.activity.compose.BackHandler
import kotlinx.coroutines.CancellationException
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
    savedForLater: List<Service> = emptyList(),
    membership: MembershipTier,
    onBack: () -> Unit,
    onUpdateQty: (String, Int) -> Unit,
    onRemove: (String) -> Unit,
    onSaveForLater: (String) -> Unit = {},
    onMoveToCart: (Service) -> Unit = {},
    onRemoveSaved: (String) -> Unit = {},
    address: Address?,
    onLocationClick: () -> Unit,
    signedIn: Boolean,
    onSignIn: () -> Unit,
    onPlaceOrder: suspend (Address, String) -> Boolean,
) {
    val mrpTotal      = cartItems.sumOf { it.service.basePrice * it.quantity }
    val subtotal      = cartItems.sumOf { (it.service.discountedPrice ?: it.service.basePrice) * it.quantity }
    val dealSavings   = mrpTotal - subtotal
    val discount      = (subtotal * membership.discount).toInt()
    val total         = subtotal - discount
    val totalSavings  = mrpTotal - total
    val itemCount     = cartItems.sumOf { it.quantity }
    val scope = rememberCoroutineScope()
    var sending by remember { mutableStateOf(false) }
    var failed by remember { mutableStateOf(false) }
    BackHandler(enabled = sending) {}
    var slot by remember { mutableStateOf(requestedTime(1, 10)) }
    var choosingTime by remember { mutableStateOf(false) }
    if (choosingTime) {
        val slots = remember {
            (1..6).flatMap { day -> listOf(8, 9, 10, 11, 14, 15, 16, 17, 18, 19).map { requestedTime(day, it) } }
        }
        AlertDialog(
            onDismissRequest = { choosingTime = false },
            title = { Text("Request a service time") },
            text = {
                LazyColumn(Modifier.heightIn(max = 340.dp)) {
                    items(slots) { option ->
                        TextButton(onClick = { slot = option; choosingTime = false }, modifier = Modifier.fillMaxWidth()) {
                            Text(formatServiceTime(option))
                            if (option == slot) Icon(Icons.Filled.Check, "Selected")
                        }
                    }
                }
            },
            confirmButton = { TextButton(onClick = { choosingTime = false }) { Text("Close") } },
        )
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text("Cart", fontWeight = FontWeight.ExtraBold, color = White)
                },
                navigationIcon = {
                    IconButton(enabled = !sending, onClick = onBack) {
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
                        // Flipkart Price Details
                        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(
                                "PRICE DETAILS",
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.Black,
                                color = TextMuted,
                                letterSpacing = 0.6.sp,
                            )
                            BillRow("Price ($itemCount ${if (itemCount == 1) "item" else "items"})", "₹$mrpTotal")
                            if (dealSavings > 0) {
                                BillRow("Service deal discount", "-₹$dealSavings", FkGreen, FontWeight.SemiBold)
                            }
                            if (discount > 0) {
                                BillRow("${membership.label} discount (${(membership.discount * 100).toInt()}%)", "-₹$discount", FkGreen, FontWeight.SemiBold)
                            }
                            BillRow("Visit & safety fee", "FREE", FkGreen, FontWeight.Bold)
                            HorizontalDivider(color = BrandBorder)
                            BillRow("Total Amount", "₹$total", valueColor = FkBlue, fontWeight = FontWeight.ExtraBold, textSize = 18)
                            if (totalSavings > 0) {
                                Text(
                                    "You will save ₹$totalSavings on this booking",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = FkGreen,
                                    fontWeight = FontWeight.Bold,
                                )
                            }
                        }

                        if (failed) Text("Could not confirm all bookings. Check Orders before retrying remaining items.",
                            color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
                        Button(
                            enabled = !sending && (address == null || !signedIn || ApiService.configured),
                            onClick = {
                                if (address == null) onLocationClick()
                                else if (!signedIn) onSignIn()
                                else scope.launch {
                                    sending = true
                                    try {
                                        failed = !onPlaceOrder(address, slot)
                                    } catch (e: CancellationException) {
                                        throw e
                                    } catch (_: Exception) {
                                        failed = true
                                    } finally {
                                        sending = false
                                    }
                                }
                            },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(52.dp),
                            shape  = RoundedCornerShape(10.dp),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = FkCoral,
                                contentColor   = White,
                            ),
                        ) {
                            Icon(Icons.Filled.CheckCircle, null, modifier = Modifier.size(20.dp))
                            Spacer(Modifier.width(8.dp))
                            Text(if (address == null) "Set service location" else if (!signedIn) "Sign in to book" else if (!ApiService.configured) "Booking API not configured" else if (sending) "Booking…" else "Place booking", fontWeight = FontWeight.ExtraBold, fontSize = 16.sp)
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
                        modifier = Modifier.fillMaxWidth().clickable(enabled = !sending, onClick = onLocationClick),
                    ) {
                        Row(
                            Modifier.padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            Icon(Icons.Filled.LocationOn, null, tint = EmeraldAccent, modifier = Modifier.size(20.dp))
                            Column {
                                Text(address?.line1 ?: "Choose service location", style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold, color = TextPrimary)
                                Text(address?.let { "Prayagraj · " + it.pincode + " · Change pin" } ?: "Tap to verify on OpenStreetMap", style = MaterialTheme.typography.labelSmall, color = TextMuted)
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
                                Text(formatServiceTime(slot), style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.SemiBold, color = TextPrimary)
                                Text("Requested service time", style = MaterialTheme.typography.labelSmall, color = TextMuted)
                            }
                            Spacer(Modifier.weight(1f))
                            TextButton(enabled = !sending, onClick = { choosingTime = true }) { Text("Change", fontSize = 12.sp) }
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
                        item           = item,
                        onAdd          = { if (!sending) onUpdateQty(item.service.id, +1) },
                        onRemove       = { if (!sending) onUpdateQty(item.service.id, -1) },
                        onSaveForLater = { if (!sending) onSaveForLater(item.service.id) },
                        onDelete       = { if (!sending) onRemove(item.service.id) },
                    )
                }

                // Flipkart Saved For Later list inside Cart
                if (savedForLater.isNotEmpty()) {
                    item {
                        Text(
                            "SAVED FOR LATER (${savedForLater.size})",
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = FontWeight.Black,
                            color = TextMuted,
                            modifier = Modifier.padding(top = 8.dp),
                        )
                    }
                    items(savedForLater) { svc ->
                        Card(
                            shape = RoundedCornerShape(12.dp),
                            colors = CardDefaults.cardColors(containerColor = White),
                            modifier = Modifier.fillMaxWidth(),
                        ) {
                            Row(
                                Modifier.padding(14.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween,
                            ) {
                                Column(Modifier.weight(1f)) {
                                    Text(svc.name, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                                    Text("₹${svc.displayPrice}", style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.ExtraBold, color = FkGreen)
                                }
                                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Button(
                                        onClick = { onMoveToCart(svc) },
                                        shape = RoundedCornerShape(8.dp),
                                        colors = ButtonDefaults.buttonColors(containerColor = FkBlue, contentColor = White),
                                        contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                                    ) {
                                        Text("Move to Cart", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                    }
                                    IconButton(onClick = { onRemoveSaved(svc.id) }, modifier = Modifier.size(32.dp)) {
                                        Icon(Icons.Filled.DeleteOutline, "Remove", tint = TextMuted, modifier = Modifier.size(17.dp))
                                    }
                                }
                            }
                        }
                    }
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
    onSaveForLater: () -> Unit,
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
                // Qty counter & Save for later
                Row(
                    Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                ) {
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
                    TextButton(
                        onClick = onSaveForLater,
                        contentPadding = PaddingValues(horizontal = 6.dp, vertical = 2.dp),
                    ) {
                        Text("Save for later", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = FkBlue)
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
