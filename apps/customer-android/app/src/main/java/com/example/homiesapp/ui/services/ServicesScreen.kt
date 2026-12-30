package com.example.homiesapp.ui.services

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.rememberScrollState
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
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.homiesapp.data.*
import com.example.homiesapp.theme.*
import com.example.homiesapp.ui.home.categoryIcon

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ServicesScreen(
    allServices: List<Service>,
    initialCategoryId: String? = null,
    listState: LazyListState = rememberLazyListState(),
    onServiceClick: (String) -> Unit,
    onBack: () -> Unit,
    onCartClick: () -> Unit,
    cartCount: Int,
    wishlistIds: List<String> = emptyList(),
    onToggleWishlist: (String) -> Unit = {},
    onAddToCart: (Service) -> Unit,
) {
    val categories = APP_CATEGORIES

    var selectedCategory by remember { mutableStateOf(initialCategoryId ?: "all") }
    var searchQuery by remember { mutableStateOf("") }
    var onlyDeals by remember { mutableStateOf(false) }
    var under500 by remember { mutableStateOf(false) }
    var expressOnly by remember { mutableStateOf(false) }

    val displayed = remember(allServices, selectedCategory, searchQuery, onlyDeals, under500, expressOnly) {
        allServices
            .filter { if (selectedCategory == "all") true else it.categoryId == selectedCategory }
            .filter { if (!onlyDeals) true else it.hasDiscount }
            .filter { if (!under500) true else it.displayPrice < 500 }
            .filter { if (!expressOnly) true else it.durationMinutes <= 45 }
            .filter {
                if (searchQuery.isBlank()) true
                else it.name.contains(searchQuery, ignoreCase = true) ||
                     it.subcategory.contains(searchQuery, ignoreCase = true)
            }
    }

    Scaffold(
        topBar = {
            Column(
                Modifier
                    .fillMaxWidth()
                    .background(FkBlue)
            ) {
                TopAppBar(
                    title = {
                        Text(
                            "Services",
                            fontWeight = FontWeight.ExtraBold,
                            color = White,
                        )
                    },
                    navigationIcon = {
                        IconButton(onClick = onBack) {
                            Icon(Icons.Filled.ArrowBack, "Back", tint = White)
                        }
                    },
                    colors = TopAppBarDefaults.topAppBarColors(containerColor = FkBlue),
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

                // Crisp White Flipkart Search Bar (keeps "Search services..." placeholder)
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    placeholder = { Text("Search services...", color = TextMuted) },
                    leadingIcon = { Icon(Icons.Filled.Search, null, tint = FkBlue) },
                    trailingIcon = {
                        if (searchQuery.isNotBlank())
                            IconButton(onClick = { searchQuery = "" }) {
                                Icon(Icons.Filled.Clear, null, tint = TextSecondary)
                            }
                    },
                    singleLine = true,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 6.dp),
                    shape = RoundedCornerShape(10.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = White,
                        unfocusedContainerColor = White,
                        focusedBorderColor = FkYellow,
                        unfocusedBorderColor = White,
                        focusedTextColor = TextPrimary,
                        unfocusedTextColor = TextPrimary,
                    ),
                )

                // Category filter chips
                Row(
                    Modifier
                        .horizontalScroll(rememberScrollState())
                        .padding(horizontal = 12.dp, vertical = 8.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    FilterChip(
                        selected = selectedCategory == "all",
                        onClick  = { selectedCategory = "all" },
                        label    = { Text("All", fontWeight = FontWeight.Bold) },
                        colors   = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = FkYellow,
                            selectedLabelColor     = TextPrimary,
                            containerColor         = FkBlueDark,
                            labelColor             = White,
                        ),
                        border = null,
                    )
                    categories.forEach { cat ->
                        FilterChip(
                            selected = selectedCategory == cat.id,
                            onClick  = { selectedCategory = cat.id },
                            label    = { Text(cat.label, fontWeight = FontWeight.SemiBold) },
                            colors   = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = FkYellow,
                                selectedLabelColor     = TextPrimary,
                                containerColor         = FkBlueDark,
                                labelColor             = White,
                            ),
                            border = null,
                        )
                    }
                }
            }
        },
        containerColor = BrandSurface,
    ) { inner ->
        if (displayed.isEmpty()) {
            Box(
                Modifier
                    .fillMaxSize()
                    .padding(inner),
                contentAlignment = Alignment.Center,
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Icon(Icons.Filled.SearchOff, null, tint = TextMuted, modifier = Modifier.size(56.dp))
                    Text("No services found", style = MaterialTheme.typography.titleMedium, color = TextMuted)
                    TextButton(onClick = { searchQuery = ""; selectedCategory = "all" }) { Text("Clear filters") }
                }
            }
        } else {
            LazyColumn(
                state = listState,
                modifier = Modifier
                    .fillMaxSize()
                    .padding(inner),
                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                item {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(
                            Modifier
                                .fillMaxWidth()
                                .horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            FilterChip(
                                selected = onlyDeals,
                                onClick = { onlyDeals = !onlyDeals },
                                label = { Text("Deal Offers", fontSize = 12.sp, fontWeight = FontWeight.Bold) },
                            )
                            FilterChip(
                                selected = under500,
                                onClick = { under500 = !under500 },
                                label = { Text("Under ₹500", fontSize = 12.sp, fontWeight = FontWeight.Bold) },
                            )
                            FilterChip(
                                selected = expressOnly,
                                onClick = { expressOnly = !expressOnly },
                                label = { Text("Express ≤45m", fontSize = 12.sp, fontWeight = FontWeight.Bold) },
                            )
                        }
                        Text(
                            "${displayed.size} service${if (displayed.size != 1) "s" else ""} available",
                            style = MaterialTheme.typography.labelMedium,
                            color = TextMuted,
                        )
                    }
                }
                items(displayed) { svc ->
                    ServiceListItem(
                        service          = svc,
                        isWishlisted     = wishlistIds.contains(svc.id),
                        onToggleWishlist = { onToggleWishlist(svc.id) },
                        onItemClick      = { onServiceClick(svc.id) },
                        onAddToCart      = { onAddToCart(svc) },
                    )
                }
            }
        }
    }
}

@Composable
private fun ServiceListItem(
    service: Service,
    isWishlisted: Boolean,
    onToggleWishlist: () -> Unit,
    onItemClick: () -> Unit,
    onAddToCart: () -> Unit,
) {
    val cat = APP_CATEGORIES.find { it.id == service.categoryId }

    Card(
        modifier  = Modifier
            .fillMaxWidth()
            .clickable(onClick = onItemClick),
        shape     = RoundedCornerShape(16.dp),
        colors    = CardDefaults.cardColors(containerColor = White),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp),
    ) {
        Row(
            Modifier.padding(16.dp),
            verticalAlignment = Alignment.Top,
            horizontalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            // Icon
            Box(
                Modifier
                    .size(56.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .background(cat?.let { Color(it.bgColor) } ?: AmberLight),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    categoryIcon(service.categoryId),
                    null,
                    tint = cat?.let { Color(it.color) } ?: AmberAccent,
                    modifier = Modifier.size(30.dp),
                )
            }

            Column(
                Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                // Name + popular badge
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Text(
                        service.name,
                        style    = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color    = TextPrimary,
                        modifier = Modifier.weight(1f),
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                    )
                    if (service.isMostBooked) {
                        Surface(
                            shape = RoundedCornerShape(4.dp),
                            color = FkYellow,
                        ) {
                            Text(
                                "Popular",
                                Modifier.padding(horizontal = 7.dp, vertical = 2.dp),
                                style      = MaterialTheme.typography.labelSmall,
                                color      = TextPrimary,
                                fontWeight = FontWeight.Black,
                            )
                        }
                    }
                    IconButton(onClick = onToggleWishlist, modifier = Modifier.size(28.dp)) {
                        Icon(
                            if (isWishlisted) Icons.Filled.Favorite else Icons.Filled.FavoriteBorder,
                            contentDescription = "Wishlist",
                            tint = if (isWishlisted) FkCoral else TextMuted,
                            modifier = Modifier.size(18.dp),
                        )
                    }
                }

                Text(
                    service.description,
                    style    = MaterialTheme.typography.bodySmall,
                    color    = TextSecondary,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                    lineHeight = 17.sp,
                )

                // Rating + duration
                Row(
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    verticalAlignment     = Alignment.CenterVertically,
                ) {
                    if (service.reviewCount > 0 && service.rating > 0f) {
                        Surface(
                            shape = RoundedCornerShape(4.dp),
                            color = FkGreen,
                        ) {
                            Row(
                                Modifier.padding(horizontal = 6.dp, vertical = 2.dp),
                                verticalAlignment     = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(2.dp),
                            ) {
                                Text(
                                    "${service.rating}",
                                    style      = MaterialTheme.typography.labelSmall,
                                    color      = White,
                                    fontWeight = FontWeight.Bold,
                                )
                                Icon(Icons.Filled.Star, null, tint = White, modifier = Modifier.size(11.dp))
                            }
                        }
                        Text(
                            "(${service.reviewCount})",
                            style = MaterialTheme.typography.labelSmall,
                            color = TextMuted,
                        )
                    } else {
                        Surface(
                            shape = RoundedCornerShape(4.dp),
                            color = FkBlueLight,
                        ) {
                            Text(
                                "New · Verified",
                                Modifier.padding(horizontal = 6.dp, vertical = 2.dp),
                                style = MaterialTheme.typography.labelSmall,
                                color = FkBlue,
                                fontWeight = FontWeight.Bold,
                            )
                        }
                    }
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(3.dp),
                    ) {
                        Icon(Icons.Filled.Schedule, null, tint = TextMuted, modifier = Modifier.size(12.dp))
                        Text(
                            "${service.durationMinutes} min",
                            style = MaterialTheme.typography.labelSmall,
                            color = TextMuted,
                        )
                    }
                }

                // Price + Add button
                Row(
                    Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment     = Alignment.CenterVertically,
                ) {
                    Column {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Text(
                                "₹${service.displayPrice}",
                                style      = MaterialTheme.typography.titleMedium,
                                fontWeight = FontWeight.ExtraBold,
                                color      = TextPrimary,
                            )
                            if (service.hasDiscount) {
                                Text(
                                    "₹${service.basePrice}",
                                    style          = MaterialTheme.typography.bodySmall,
                                    color          = TextMuted,
                                    textDecoration = androidx.compose.ui.text.style.TextDecoration.LineThrough,
                                )
                            }
                        }
                        if (service.hasDiscount) {
                            val pct = ((service.basePrice - service.displayPrice) * 100) / service.basePrice
                            if (pct > 0) {
                                Text(
                                    "$pct% off today",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = FkGreen,
                                    fontWeight = FontWeight.Bold,
                                )
                            }
                        }
                    }

                    Button(
                        onClick  = onAddToCart,
                        shape    = RoundedCornerShape(8.dp),
                        colors   = ButtonDefaults.buttonColors(
                            containerColor = FkOrange,
                            contentColor   = TextPrimary,
                        ),
                        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
                    ) {
                        Icon(Icons.Filled.Add, null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("Add", fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                    }
                }
            }
        }
    }
}
