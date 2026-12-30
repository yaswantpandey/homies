package com.example.homiesapp.data

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class DefaultDataRepositoryTest {
    private val repository = DefaultDataRepository()

    @Test
    fun serviceTime_handlesAndroidWebAndLegacyDates() {
        val expected = "Mon, 14 Dec · 10:00 AM IST"
        assertEquals(expected, formatServiceTime("2026-12-14T10:00:00+05:30"))
        assertEquals(expected, formatServiceTime("2026-12-14T04:30:00.000Z"))
        assertEquals("Tomorrow", formatServiceTime("Tomorrow"))
    }

    @Test
    fun offlineCatalog_isBrowsableByCategory() {
        val services = repository.getServices()
        assertTrue(services.isNotEmpty())
        val byCategory = services.groupBy { it.categoryId }
        assertTrue(repository.getCategories().map { it.id }.containsAll(byCategory.keys))
        for ((categoryId, expected) in byCategory) {
            assertEquals(expected, repository.getServicesByCategory(categoryId))
        }
        assertTrue(repository.getServicesByCategory("unknown").isEmpty())
    }

    @Test
    fun mostBooked_includesOnlyFeaturedServices() {
        val featured = repository.getMostBooked()
        assertTrue(featured.isNotEmpty())
        assertEquals(repository.getServices().filter { it.isMostBooked }, featured)
    }

    @Test
    fun cartRepository_tracksTotalsAndDiscountsCleanly() {
        CartRepository.clear()
        val sample = repository.getServices().first()
        val unitPrice = sample.discountedPrice ?: sample.basePrice
        CartRepository.addItem(sample)
        CartRepository.addItem(sample)
        assertEquals(2, CartRepository.totalItems())
        assertEquals(unitPrice * 2, CartRepository.subtotal())
        assertTrue(CartRepository.discountedTotal(MembershipTier.FAMILY_CARE_PLUS) <= CartRepository.subtotal())
        CartRepository.updateQty(sample.id, -2)
        assertEquals(0, CartRepository.totalItems())
    }
}
