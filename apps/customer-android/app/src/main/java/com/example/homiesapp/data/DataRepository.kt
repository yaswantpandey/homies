package com.example.homiesapp.data

// ─── Cart State (in-memory, app-scoped) ──────────────────────────────────

object CartRepository {
    private val _items = mutableListOf<CartItem>()
    val items: List<CartItem> get() = _items.toList()

    fun addItem(service: Service) {
        val idx = _items.indexOfFirst { it.service.id == service.id }
        if (idx >= 0) {
            _items[idx] = _items[idx].copy(quantity = _items[idx].quantity + 1)
        } else {
            _items.add(CartItem(service, 1))
        }
    }

    fun removeItem(serviceId: String) {
        _items.removeAll { it.service.id == serviceId }
    }

    fun updateQty(serviceId: String, delta: Int) {
        val idx = _items.indexOfFirst { it.service.id == serviceId }
        if (idx < 0) return
        val newQty = _items[idx].quantity + delta
        if (newQty <= 0) _items.removeAt(idx)
        else _items[idx] = _items[idx].copy(quantity = newQty)
    }

    fun clear() = _items.clear()

    fun totalItems(): Int = _items.sumOf { it.quantity }

    fun subtotal(): Int = _items.sumOf { (it.service.discountedPrice ?: it.service.basePrice) * it.quantity }

    fun discountedTotal(tier: MembershipTier): Int {
        val sub = subtotal()
        return (sub * (1 - tier.discount)).toInt()
    }
}

// ─── Data Repository (services + bookings) ────────────────────────────────

interface DataRepository {
    fun getCategories(): List<ServiceCategory>
    fun getServices(): List<Service>
    fun getMostBooked(): List<Service>
    fun getServicesByCategory(categoryId: String): List<Service>
    fun getBookings(): List<Booking>
    fun getCurrentUser(): User
    suspend fun syncWithBackend()
}

class DefaultDataRepository : DataRepository {
    private var cachedServices: List<Service> = APP_SERVICES
    private var cachedBookings: List<Booking> = MOCK_BOOKINGS

    override suspend fun syncWithBackend() {
        val remoteServices = ApiService.fetchServices()
        if (!remoteServices.isNullOrEmpty()) {
            cachedServices = remoteServices
        }

        val remoteBookings = ApiService.fetchBookings()
        if (!remoteBookings.isNullOrEmpty()) {
            cachedBookings = remoteBookings
        }
    }

    override fun getCategories(): List<ServiceCategory> = APP_CATEGORIES
    override fun getServices(): List<Service> = cachedServices
    override fun getMostBooked(): List<Service> = cachedServices.filter { it.isMostBooked }
    override fun getServicesByCategory(categoryId: String): List<Service> = cachedServices.filter { it.categoryId == categoryId }
    override fun getBookings(): List<Booking> = cachedBookings
    override fun getCurrentUser(): User = MOCK_USER
}
