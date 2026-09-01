package com.example.homiesapp

import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.navigation3.runtime.entryProvider
import androidx.navigation3.runtime.rememberNavBackStack
import androidx.navigation3.ui.NavDisplay
import kotlinx.coroutines.launch
import com.example.homiesapp.data.*
import com.example.homiesapp.theme.*
import com.example.homiesapp.ui.cart.CartScreen
import com.example.homiesapp.ui.home.HomeScreen
import com.example.homiesapp.ui.orders.OrdersScreen
import com.example.homiesapp.ui.profile.ProfileScreen
import com.example.homiesapp.ui.services.ServiceDetailScreen
import com.example.homiesapp.ui.services.ServicesScreen

// ─── Bottom Nav Items ─────────────────────────────────────────────────────

private data class BottomNavItem(
    val key: Any,
    val label: String,
    val icon: ImageVector,
    val activeIcon: ImageVector = icon,
)

private val BOTTOM_NAV_ITEMS = listOf(
    BottomNavItem(HomeNav,    "Home",     Icons.Filled.Home,          Icons.Filled.Home),
    BottomNavItem(ServicesNav,"Services", Icons.Filled.HomeRepairService),
    BottomNavItem(OrdersNav,  "Orders",   Icons.Filled.Receipt),
    BottomNavItem(ProfileNav, "Profile",  Icons.Filled.Person),
)

@Composable
fun MainNavigation() {
    val backStack = rememberNavBackStack(HomeNav)

    val repository = remember { DefaultDataRepository() }

    // Sync with Node.js backend on startup
    LaunchedEffect(Unit) {
        repository.syncWithBackend()
    }

    // App-level state
    val cartItems  = remember { mutableStateListOf<CartItem>() }
    val currentUser = remember { repository.getCurrentUser() }
    val bookings    = remember { repository.getBookings().toMutableStateList() }

    fun addToCart(service: Service) {
        val idx = cartItems.indexOfFirst { it.service.id == service.id }
        if (idx >= 0) {
            cartItems[idx] = cartItems[idx].copy(quantity = cartItems[idx].quantity + 1)
        } else {
            cartItems.add(CartItem(service, 1))
        }
    }

    fun updateQty(serviceId: String, delta: Int) {
        val idx = cartItems.indexOfFirst { it.service.id == serviceId }
        if (idx < 0) return
        val newQty = cartItems[idx].quantity + delta
        if (newQty <= 0) cartItems.removeAt(idx)
        else cartItems[idx] = cartItems[idx].copy(quantity = newQty)
    }

    fun removeFromCart(serviceId: String) {
        cartItems.removeAll { it.service.id == serviceId }
    }

    val cartCount = cartItems.sumOf { it.quantity }

    // Determine current tab root from back-stack top
    val currentTop = backStack.lastOrNull()

    Scaffold(
        containerColor = BrandSurface,
        bottomBar = {
            // Show bottom nav only on root screens
            val isRootScreen = currentTop is HomeNav || currentTop is ServicesNav ||
                               currentTop is OrdersNav || currentTop is ProfileNav
            if (isRootScreen) {
                NavigationBar(
                    containerColor = White,
                    tonalElevation = 0.dp,
                ) {
                    BOTTOM_NAV_ITEMS.forEach { item ->
                        val selected = currentTop != null && currentTop::class == item.key::class
                        NavigationBarItem(
                            selected = selected,
                            onClick  = {
                                if (!selected) {
                                    // Pop to root and push new tab
                                    while (backStack.size > 1) backStack.removeLastOrNull()
                                    if (item.key != HomeNav) backStack.add(item.key as androidx.navigation3.runtime.NavKey)
                                }
                            },
                            icon = {
                                BadgedBox(
                                    badge = {
                                        if (item.key is CartNav && cartCount > 0)
                                            Badge(containerColor = AmberAccent, contentColor = BrandBlack) {
                                                Text(cartCount.toString(), fontSize = 9.sp, fontWeight = FontWeight.ExtraBold)
                                            }
                                    }
                                ) {
                                    Icon(item.icon, item.label)
                                }
                            },
                            label = {
                                Text(item.label, fontWeight = if (selected) FontWeight.ExtraBold else FontWeight.Normal)
                            },
                            colors = NavigationBarItemDefaults.colors(
                                selectedIconColor   = BrandBlack,
                                selectedTextColor   = BrandBlack,
                                indicatorColor      = AmberLight,
                                unselectedIconColor = TextMuted,
                                unselectedTextColor = TextMuted,
                            )
                        )
                    }
                }
            }
        }
    ) { innerPadding ->
        NavDisplay(
            backStack = backStack,
            onBack    = { backStack.removeLastOrNull() },
            modifier  = Modifier.padding(innerPadding),
            entryProvider = entryProvider {

                // ─── Home ─────────────────────────────────────────────────
                entry<HomeNav> {
                    HomeScreen(
                        cartCount        = cartCount,
                        onCategoryClick  = { catId -> backStack.add(ServicesNav) },
                        onServiceClick   = { id -> backStack.add(ServiceDetailNav(id)) },
                        onCartClick      = { backStack.add(CartNav) },
                    )
                }

                // ─── Services ─────────────────────────────────────────────
                entry<ServicesNav> {
                    ServicesScreen(
                        cartCount     = cartCount,
                        onServiceClick = { id -> backStack.add(ServiceDetailNav(id)) },
                        onBack        = { backStack.removeLastOrNull() },
                        onCartClick   = { backStack.add(CartNav) },
                        onAddToCart   = { svc -> addToCart(svc) },
                    )
                }

                // ─── Service Detail ───────────────────────────────────────
                entry<ServiceDetailNav> { key ->
                    ServiceDetailScreen(
                        serviceId   = key.serviceId,
                        cartCount   = cartCount,
                        onBack      = { backStack.removeLastOrNull() },
                        onCartClick = { backStack.add(CartNav) },
                        onAddToCart = { svc ->
                            addToCart(svc)
                            backStack.add(CartNav)
                        },
                    )
                }

                // ─── Cart ──────────────────────────────────────────────────
                val coroutineScope = rememberCoroutineScope()
                entry<CartNav> {
                    CartScreen(
                        cartItems   = cartItems,
                        membership  = currentUser.membership,
                        onBack      = { backStack.removeLastOrNull() },
                        onUpdateQty = { id, delta -> updateQty(id, delta) },
                        onRemove    = { id -> removeFromCart(id) },
                        onPlaceOrder = {
                            val firstItem = cartItems.firstOrNull()
                            if (firstItem != null) {
                                kotlinx.coroutines.MainScope().launch {
                                    val newBooking = ApiService.createBooking(
                                        serviceId = firstItem.service.id,
                                        address = Address(
                                            id = "a1", label = "Home",
                                            line1 = "14, Thornhill Road", city = "Prayagraj",
                                            state = "Uttar Pradesh", pincode = "211001", isDefault = true
                                        ),
                                        scheduledAt = "Today · 10:00 AM"
                                    )
                                    if (newBooking != null) {
                                        bookings.add(0, newBooking)
                                    }
                                }
                            }
                            cartItems.clear()
                            // Pop cart off back stack and go to orders
                            backStack.removeLastOrNull()
                            while (backStack.size > 1) backStack.removeLastOrNull()
                            backStack.add(OrdersNav)
                        },
                    )
                }

                // ─── Orders ────────────────────────────────────────────────
                entry<OrdersNav> {
                    OrdersScreen(
                        bookings = bookings,
                        onBack   = { backStack.removeLastOrNull() },
                    )
                }

                // ─── Profile ───────────────────────────────────────────────
                entry<ProfileNav> {
                    ProfileScreen(
                        user   = currentUser,
                        onBack = { backStack.removeLastOrNull() },
                    )
                }
            }
        )
    }
}
