package com.example.homiesapp.theme

import androidx.compose.ui.graphics.Color

// ─── Homies Canonical Teal & Warm Ivory Palette (Light & Dark) ─────────────
val HomiesTeal         = Color(0xFF0F766E) // Primary Light
val HomiesTealDeep     = Color(0xFF115E59) // Primary Deep Light
val HomiesTealTint     = Color(0xFFE6F4F1) // Primary Soft Container Light
val HomiesTealMint     = Color(0xFF2DD4BF) // Primary Dark Theme
val HomiesTealDarkDeep = Color(0xFF134E4A) // Primary Container Dark Theme
val HomiesAmber        = Color(0xFFF4B544) // Trust Stars & Highlights
val HomiesAmberLight   = Color(0xFFFEF7E6)

val CanvasLight        = Color(0xFFF7F8F6) // Warm Ivory Background
val SurfaceLight       = Color(0xFFFFFFFF)
val ElevatedLight      = Color(0xFFF0F5F3)
val BorderLight        = Color(0xFFE2E8E7)
val TextPrimaryLight   = Color(0xFF172B3A)
val TextSecondaryLight = Color(0xFF475569) // 7.06:1 contrast on CanvasLight for sunlight legibility

val CanvasDark         = Color(0xFF101A20)
val SurfaceDark        = Color(0xFF19262E)
val ElevatedDark       = Color(0xFF22323B)
val BorderDark         = Color(0xFF31434C)
val TextPrimaryDark    = Color(0xFFF2F6F7)
val TextSecondaryDark  = Color(0xFFA9BAC3)

val SuccessGreen       = Color(0xFF16835D)
val WarningAmber       = Color(0xFFA86612)
val ErrorRed           = Color(0xFFB42318)

// Backward-compatible named tokens referencing Homies Teal & Warm Ivory palette
val BrandBlack         = HomiesTeal
val BrandBlackDeep     = HomiesTealDeep
val BrandCharcoal      = CanvasDark
val BrandSurface       = CanvasLight
val BrandBorder        = BorderLight

val FkBlue             = HomiesTeal
val FkBlueDark         = HomiesTealDeep
val FkBlueLight        = HomiesTealTint
val FkYellow           = HomiesAmber
val FkYellowDark       = Color(0xFFD99B26)
val FkOrange           = HomiesAmber
val FkCoral            = HomiesTeal
val FkGreen            = SuccessGreen
val FkGreenLight       = HomiesTealTint
val FkCanvas           = CanvasLight
val FkFooter           = CanvasDark

val TextPrimary        = TextPrimaryLight
val TextSecondary      = TextSecondaryLight
val TextMuted          = Color(0xFF475569)

val IndigoAccent       = HomiesTeal
val IndigoLight        = HomiesTealTint
val EmeraldAccent      = SuccessGreen
val EmeraldDark        = HomiesTealDeep
val EmeraldLight       = HomiesTealTint
val AmberAccent        = HomiesAmber
val AmberDark          = WarningAmber
val AmberLight         = HomiesAmberLight
val SlateAccent        = Color(0xFF475569)
val SlateLight         = ElevatedLight
val CrimsonAccent      = ErrorRed
val CrimsonLight       = Color(0xFFFEF2F2)

val White              = Color(0xFFFFFFFF)
val Black              = Color(0xFF000000)

// Status badge colors
val StatusConfirmedBg  = HomiesTealTint
val StatusConfirmedFg  = HomiesTealDeep
val StatusAssignedBg   = Color(0xFFE0F2FE)
val StatusAssignedFg   = Color(0xFF0369A1)
val StatusOnWayBg      = HomiesAmberLight
val StatusOnWayFg      = WarningAmber
val StatusStartedBg    = Color(0xFFD1FAE5)
val StatusStartedFg    = SuccessGreen
val StatusCompletedBg  = Color(0xFFDCFCE7)
val StatusCompletedFg  = SuccessGreen
val StatusSettledBg    = ElevatedLight
val StatusSettledFg    = TextSecondaryLight
