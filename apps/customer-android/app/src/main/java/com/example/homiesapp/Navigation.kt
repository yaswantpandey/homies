package com.example.homiesapp

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.rememberLazyListState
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
import com.example.homiesapp.data.*
import com.example.homiesapp.theme.*
import com.example.homiesapp.ui.cart.CartScreen
import com.example.homiesapp.ui.healthcard.HealthCardScreen
import com.example.homiesapp.ui.home.HomeScreen
import com.example.homiesapp.ui.orders.OrdersScreen
import com.example.homiesapp.ui.location.LocationScreen
import com.example.homiesapp.ui.profile.ProfileScreen
import com.example.homiesapp.ui.profile.SignInDialog
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.Alignment
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.launch
import com.example.homiesapp.ui.services.ServiceDetailScreen
import com.example.homiesapp.ui.services.ServicesScreen

// ─── Bottom Nav Items ─────────────────────────────────────────────────────

private data class BottomNavItem(
    val key: Any,
    val label: String,
    val icon: ImageVector,
    val activeIcon: ImageVector = icon,
    val isHighlighted: Boolean = false,
)

private val BOTTOM_NAV_ITEMS = listOf(
    BottomNavItem(HomeNav,       "Home",        Icons.Filled.Home,             Icons.Filled.Home),
    BottomNavItem(ServicesNav,   "Services",    Icons.Filled.HomeRepairService),
    BottomNavItem(HealthCardNav, "Health Card", Icons.Filled.HealthAndSafety,  isHighlighted = true),
    BottomNavItem(OrdersNav,     "Bookings",    Icons.Filled.Receipt),
    BottomNavItem(ProfileNav,    "Profile",     Icons.Filled.Person),
)

@Composable
fun MainNavigation() {
    val backStack = rememberNavBackStack(HomeNav)

    val repository = remember { DefaultDataRepository() }

    val context = LocalContext.current.applicationContext
    val auth = remember(context) { CustomerAuth(context) }
    var currentUser by remember { mutableStateOf(auth.user) }
    var showSignIn by remember { mutableStateOf(false) }
    var services by remember { mutableStateOf(repository.getServices()) }
    var address by remember { mutableStateOf<Address?>(null) }
    val cartItems = remember { mutableStateListOf<CartItem>() }
    val savedForLater = remember { mutableStateListOf<Service>() }
    val wishlistIds = remember { mutableStateListOf<String>() }
    val recentlyViewedIds = remember { mutableStateListOf<String>() }
    val bookings = remember { mutableStateListOf<Booking>() }
    var ordersMessage by remember { mutableStateOf<String?>(null) }
    var refresh by remember { mutableIntStateOf(0) }
    var selectedCategoryFilter by remember { mutableStateOf("all") }
    val servicesListState = rememberLazyListState()

    fun toggleWishlist(serviceId: String) {
        if (wishlistIds.contains(serviceId)) wishlistIds.remove(serviceId)
        else wishlistIds.add(0, serviceId)
    }

    fun recordView(serviceId: String) {
        recentlyViewedIds.remove(serviceId)
        recentlyViewedIds.add(0, serviceId)
        if (recentlyViewedIds.size > 8) {
            recentlyViewedIds.removeAt(recentlyViewedIds.lastIndex)
        }
    }

    LaunchedEffect(Unit) {
        coroutineScope {
            launch {
                repository.syncWithBackend()
                services = repository.getServices()
            }
            if (currentUser != null && ApiService.configured) {
                launch {
                    val result = runCatching { auth.token()?.let { ApiService.fetchBookings(it) } }.getOrNull()
                    if (result != null) {
                        bookings.clear()
                        bookings.addAll(result)
                        ordersMessage = null
                    }
                }
            }
        }
    }

    val viewingOrders = backStack.lastOrNull() is OrdersNav
    LaunchedEffect(viewingOrders, currentUser?.id, refresh) {
        if (!viewingOrders || currentUser == null || !ApiService.configured) return@LaunchedEffect
        ordersMessage = "Loading orders…"
        val result = try {
            auth.token()?.let { ApiService.fetchBookings(it) }
        } catch (e: CancellationException) {
            throw e
        } catch (_: Exception) {
            null
        }
        if (result != null) {
            bookings.clear()
            bookings.addAll(result)
            ordersMessage = null
        } else {
            ordersMessage = "Could not load orders."
        }
    }

    if (showSignIn) SignInDialog(auth, onDismiss = { showSignIn = false }) {
        currentUser = it
        showSignIn = false
    }

    fun addToCart(service: Service) {
        savedForLater.removeAll { it.id == service.id }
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

    fun saveForLater(serviceId: String) {
        val existing = cartItems.firstOrNull { it.service.id == serviceId } ?: return
        cartItems.removeAll { it.service.id == serviceId }
        if (savedForLater.none { it.id == serviceId }) {
            savedForLater.add(0, existing.service)
        }
    }

    fun moveToCart(service: Service) {
        savedForLater.removeAll { it.id == service.id }
        addToCart(service)
    }

    fun removeSaved(serviceId: String) {
        savedForLater.removeAll { it.id == serviceId }
    }

    val cartCount = cartItems.sumOf { it.quantity }

    // Determine current tab root from back-stack top
    val currentTop = backStack.lastOrNull()

    Scaffold(
        containerColor = BrandSurface,
        bottomBar = {
            // Show bottom nav only on root screens
            val isRootScreen = currentTop is HomeNav || currentTop is ServicesNav ||
                               currentTop is HealthCardNav || currentTop is OrdersNav ||
                               currentTop is ProfileNav
            if (isRootScreen) {
                Column {
                    HorizontalDivider(color = BrandBorder, thickness = 1.dp)
                    NavigationBar(
                        containerColor = White,
                        tonalElevation = 0.dp,
                    ) {
                        BOTTOM_NAV_ITEMS.forEach { item ->
                            val selected = currentTop != null && currentTop::class == item.key::class
                            val isProfile = item.key is ProfileNav
                            NavigationBarItem(
                                selected = selected,
                                onClick  = {
                                    if (item.key == ServicesNav) {
                                        selectedCategoryFilter = "all"
                                    }
                                    if (!selected) {
                                        // Pop to root and push new tab
                                        while (backStack.size > 1) backStack.removeLastOrNull()
                                        if (item.key != HomeNav) backStack.add(item.key as androidx.navigation3.runtime.NavKey)
                                    }
                                },
                                icon = {
                                    when {
                                        item.isHighlighted -> {
                                            Box(
                                                Modifier
                                                    .clip(RoundedCornerShape(12.dp))
                                                    .background(HomiesAmber)
                                                    .then(
                                                        if (selected) Modifier.border(2.dp, HomiesTeal, RoundedCornerShape(12.dp))
                                                        else Modifier
                                                    )
                                                    .padding(horizontal = 10.dp, vertical = 4.dp),
                                                contentAlignment = Alignment.Center,
                                            ) {
                                                Icon(item.icon, item.label, tint = TextPrimaryLight, modifier = Modifier.size(20.dp))
                                            }
                                        }
                                        isProfile -> {
                                            Box(
                                                Modifier
                                                    .size(28.dp)
                                                    .clip(CircleShape)
                                                    .background(if (selected) FkBlueLight else ElevatedLight)
                                                    .border(
                                                        width = if (selected) 1.5.dp else 1.dp,
                                                        color = if (selected) FkBlue else BrandBorder,
                                                        shape = CircleShape,
                                                    ),
                                                contentAlignment = Alignment.Center,
                                            ) {
                                                Icon(
                                                    item.icon,
                                                    item.label,
                                                    tint = if (selected) FkBlue else TextSecondary,
                                                    modifier = Modifier.size(16.dp),
                                                )
                                            }
                                        }
                                        else -> {
                                            Icon(item.icon, item.label)
                                        }
                                    }
                                },
                                label = {
                                    Text(
                                        item.label,
                                        maxLines = 1,
                                        fontSize = 10.sp,
                                        fontWeight = if (selected || item.isHighlighted) FontWeight.ExtraBold else FontWeight.Medium,
                                        color = if (item.isHighlighted) {
                                            if (selected) HomiesTeal else WarningAmber
                                        } else androidx.compose.ui.graphics.Color.Unspecified,
                                    )
                                },
                                colors = NavigationBarItemDefaults.colors(
                                    selectedIconColor   = FkBlue,
                                    selectedTextColor   = FkBlue,
                                    indicatorColor      = if (item.isHighlighted || isProfile) androidx.compose.ui.graphics.Color.Transparent else FkBlueLight,
                                    unselectedIconColor = TextSecondary,
                                    unselectedTextColor = TextSecondary,
                                )
                            )
                        }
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
                        services         = services,
                        address          = address,
                        onLocationClick  = { backStack.add(LocationNav) },
                        cartCount        = cartCount,
                        wishlistIds      = wishlistIds,
                        recentlyViewedIds = recentlyViewedIds,
                        onToggleWishlist = { id -> toggleWishlist(id) },
                        onAddToCart      = { svc -> addToCart(svc) },
                        onCategoryClick  = { catId ->
                            selectedCategoryFilter = catId
                            backStack.add(ServicesNav)
                        },
                        onSearchClick    = {
                            selectedCategoryFilter = "all"
                            backStack.add(ServicesNav)
                        },
                        onServiceClick   = { id -> backStack.add(ServiceDetailNav(id)) },
                        onCartClick      = { backStack.add(CartNav) },
                    )
                }

                // ─── Services ─────────────────────────────────────────────
                entry<ServicesNav> {
                    ServicesScreen(
                        allServices       = services,
                        initialCategoryId = selectedCategoryFilter.takeIf { it != "all" },
                        listState         = servicesListState,
                        cartCount         = cartCount,
                        wishlistIds       = wishlistIds,
                        onToggleWishlist  = { id -> toggleWishlist(id) },
                        onServiceClick    = { id -> backStack.add(ServiceDetailNav(id)) },
                        onBack            = { backStack.removeLastOrNull() },
                        onCartClick       = { backStack.add(CartNav) },
                        onAddToCart       = { svc -> addToCart(svc) },
                    )
                }

                // ─── Service Detail ───────────────────────────────────────
                entry<ServiceDetailNav> { key ->
                    ServiceDetailScreen(
                        services         = services,
                        serviceId        = key.serviceId,
                        cartCount        = cartCount,
                        isWishlisted     = wishlistIds.contains(key.serviceId),
                        onToggleWishlist = { toggleWishlist(key.serviceId) },
                        onRecordView     = { recordView(key.serviceId) },
                        onServiceClick   = { id -> backStack.add(ServiceDetailNav(id)) },
                        onBack           = { backStack.removeLastOrNull() },
                        onCartClick      = { backStack.add(CartNav) },
                        onAddToCart      = { svc -> addToCart(svc) },
                        onBookNow        = { svc ->
                            addToCart(svc)
                            backStack.add(CartNav)
                        },
                    )
                }

                // ─── Cart ──────────────────────────────────────────────────
                entry<LocationNav> {
                    LocationScreen(address, { backStack.removeLastOrNull() }) {
                        address = it
                        backStack.removeLastOrNull()
                    }
                }
                entry<CartNav> {
                    CartScreen(
                        cartItems       = cartItems,
                        savedForLater   = savedForLater,
                        membership      = currentUser?.membership ?: MembershipTier.FREE,
                        signedIn        = currentUser != null,
                        onSignIn        = { showSignIn = true },
                        onBack          = { backStack.removeLastOrNull() },
                        onUpdateQty     = { id, delta -> updateQty(id, delta) },
                        onRemove        = { id -> removeFromCart(id) },
                        onSaveForLater  = { id -> saveForLater(id) },
                        onMoveToCart    = { svc -> moveToCart(svc) },
                        onRemoveSaved   = { id -> removeSaved(id) },
                        address         = address,
                        onLocationClick = { backStack.add(LocationNav) },
                        onPlaceOrder    = place@{ location, slot ->
                            val token = auth.token() ?: return@place false
                            for (item in cartItems.toList()) {
                                repeat(item.quantity) {
                                    val order = ApiService.createBooking(token, item.service.id, location, slot)
                                        ?: return@place false
                                    bookings.add(0, order)
                                    updateQty(item.service.id, -1)
                                }
                            }
                            while (backStack.size > 1) backStack.removeLastOrNull()
                            backStack.add(OrdersNav)
                            true
                        },
                    )
                }

                // ─── Orders ────────────────────────────────────────────────
                entry<OrdersNav> {
                    OrdersScreen(
                        bookings = bookings,
                        signedIn = currentUser != null,
                        message = ordersMessage,
                        onSignIn = { showSignIn = true },
                        onRetry = { refresh++ },
                        onBack   = { backStack.removeLastOrNull() },
                    )
                }

                // ─── AI Home Health Card ───────────────────────────────────
                entry<HealthCardNav> {
                    HealthCardScreen(
                        services = services,
                        onBookService = { svc ->
                            addToCart(svc)
                            backStack.add(CartNav)
                        },
                        onBack = { backStack.removeLastOrNull() },
                    )
                }

                // ─── Profile ───────────────────────────────────────────────
                entry<ProfileNav> {
                    ProfileScreen(
                        user              = currentUser ?: User("", "Guest", ""),
                        services          = services,
                        wishlistIds       = wishlistIds,
                        onOpenOrders      = { backStack.add(OrdersNav) },
                        onOpenHealthCard  = { backStack.add(HealthCardNav) },
                        onOpenLocation    = { backStack.add(LocationNav) },
                        onServiceClick    = { id -> backStack.add(ServiceDetailNav(id)) },
                        onAddToCart       = { svc -> addToCart(svc) },
                        onRemoveWishlist  = { id -> toggleWishlist(id) },
                        onAccountClick = {
                            if (currentUser == null) showSignIn = true
                            else {
                                auth.signOut()
                                currentUser = null
                                address = null
                                bookings.clear()
                                cartItems.clear()
                                ordersMessage = null
                            }
                        },
                        onBack = { backStack.removeLastOrNull() },
                    )
                }
            }
        )
    }
}
