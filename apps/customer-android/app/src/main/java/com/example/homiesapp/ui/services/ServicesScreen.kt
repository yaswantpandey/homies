package com.example.homiesapp.ui.services

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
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
    initialCategoryId: String? = null,
    onServiceClick: (String) -> Unit,
    onBack: () -> Unit,
    onCartClick: () -> Unit,
    cartCount: Int,
    onAddToCart: (Service) -> Unit,
) {
    val repo = remember { DefaultDataRepository() }
    val categories = remember { repo.getCategories() }
    val allServices = remember { repo.getServices() }

    var selectedCategory by remember { mutableStateOf(initialCategoryId ?: "all") }
    var searchQuery by remember { mutableStateOf("") }

    val displayed = remember(selectedCategory, searchQuery) {
        allServices
            .filter { if (selectedCategory == "all") true else it.categoryId == selectedCategory }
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
                    .background(BrandBlack)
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
                    colors = TopAppBarDefaults.topAppBarColors(containerColor = BrandBlack),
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

                // Search bar
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    placeholder = { Text("Search services...", color = Color(0xFF94A3B8)) },
                    leadingIcon = { Icon(Icons.Filled.Search, null, tint = Color(0xFF94A3B8)) },
                    trailingIcon = {
                        if (searchQuery.isNotBlank())
                            IconButton(onClick = { searchQuery = "" }) {
                                Icon(Icons.Filled.Clear, null, tint = Color(0xFF94A3B8))
                            }
                    },
                    singleLine = true,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 8.dp),
                    shape = RoundedCornerShape(12.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = Color(0xFF1E293B),
                        unfocusedContainerColor = Color(0xFF1E293B),
                        focusedBorderColor = AmberAccent,
                        unfocusedBorderColor = Color(0xFF334155),
                        focusedTextColor = White,
                        unfocusedTextColor = White,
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
                            selectedContainerColor = AmberAccent,
                            selectedLabelColor     = BrandBlack,
                        )
                    )
                    categories.forEach { cat ->
                        FilterChip(
                            selected = selectedCategory == cat.id,
                            onClick  = { selectedCategory = cat.id },
                            label    = { Text(cat.label, fontWeight = FontWeight.SemiBold) },
                            colors   = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = AmberAccent,
                                selectedLabelColor     = BrandBlack,
                                containerColor         = Color(0xFF1E293B),
                                labelColor             = Color(0xFF94A3B8),
                            )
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
                Modifier
                    .fillMaxSize()
                    .padding(inner),
                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                item {
                    Text(
                        "${displayed.size} service${if (displayed.size != 1) "s" else ""} available",
                        style = MaterialTheme.typography.labelMedium,
                        color = TextMuted,
                        modifier = Modifier.padding(bottom = 4.dp),
                    )
                }
                items(displayed) { svc ->
                    ServiceListItem(
                        service     = svc,
                        onItemClick = { onServiceClick(svc.id) },
                        onAddToCart = { onAddToCart(svc) },
                    )
                }
            }
        }
    }
}

@Composable
private fun ServiceListItem(
    service: Service,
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
                            shape = RoundedCornerShape(50),
                            color = AmberLight,
                        ) {
                            Text(
                                "★ Popular",
                                Modifier.padding(horizontal = 7.dp, vertical = 2.dp),
                                style      = MaterialTheme.typography.labelSmall,
                                color      = AmberDark,
                                fontWeight = FontWeight.Black,
                            )
                        }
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
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    verticalAlignment     = Alignment.CenterVertically,
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(3.dp),
                    ) {
                        Icon(Icons.Filled.Star, null, tint = AmberAccent, modifier = Modifier.size(12.dp))
                        Text(
                            "${service.rating} (${service.reviewCount / 1000}K)",
                            style  = MaterialTheme.typography.labelSmall,
                            color  = TextSecondary,
                        )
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

                    Button(
                        onClick  = onAddToCart,
                        shape    = RoundedCornerShape(10.dp),
                        colors   = ButtonDefaults.buttonColors(
                            containerColor = BrandBlack,
                            contentColor   = White,
                        ),
                        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
                    ) {
                        Icon(Icons.Filled.Add, null, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("Add", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                    }
                }
            }
        }
    }
}
