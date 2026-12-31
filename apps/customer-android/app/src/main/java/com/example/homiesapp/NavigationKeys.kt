package com.example.homiesapp

import androidx.navigation3.runtime.NavKey
import kotlinx.serialization.Serializable

// ─── Navigation Keys ──────────────────────────────────────────────────────

@Serializable data object HomeNav       : NavKey
@Serializable data object ServicesNav   : NavKey
@Serializable data object HealthCardNav : NavKey
@Serializable data object LocationNav   : NavKey
@Serializable data object CartNav       : NavKey
@Serializable data object OrdersNav     : NavKey
@Serializable data object ProfileNav    : NavKey

@Serializable data class ServiceDetailNav(val serviceId: String) : NavKey
@Serializable data class BookingTrackNav(val bookingId: String)  : NavKey

// Legacy alias kept for existing Navigation.kt references
typealias Main = HomeNav
