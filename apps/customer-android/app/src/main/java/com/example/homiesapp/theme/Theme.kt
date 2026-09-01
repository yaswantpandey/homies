package com.example.homiesapp.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

// ─── HomiesApp Light Scheme ───────────────────────────────────────────────
private val HomiesLightColorScheme = lightColorScheme(
    primary          = BrandBlack,
    onPrimary        = White,
    primaryContainer = AmberLight,
    onPrimaryContainer = AmberDark,

    secondary        = EmeraldAccent,
    onSecondary      = White,
    secondaryContainer = EmeraldLight,
    onSecondaryContainer = EmeraldDark,

    tertiary         = IndigoAccent,
    onTertiary       = White,
    tertiaryContainer = IndigoLight,
    onTertiaryContainer = IndigoAccent,

    background       = BrandSurface,
    onBackground     = TextPrimary,

    surface          = White,
    onSurface        = TextPrimary,
    surfaceVariant   = Color(0xFFF3F4F6),
    onSurfaceVariant = TextSecondary,

    outline          = BrandBorder,
    outlineVariant   = Color(0xFFD1D5DB),

    error            = Color(0xFFEF4444),
    onError          = White,
)

// ─── HomiesApp Dark Scheme ────────────────────────────────────────────────
private val HomiesDarkColorScheme = darkColorScheme(
    primary          = AmberAccent,
    onPrimary        = BrandBlack,
    primaryContainer = BrandBlack2,
    onPrimaryContainer = AmberAccent,

    secondary        = EmeraldAccent,
    onSecondary      = White,

    background       = BrandBlack,
    onBackground     = White,

    surface          = BrandBlack2,
    onSurface        = White,
    surfaceVariant   = Color(0xFF334155),
    onSurfaceVariant = Color(0xFF94A3B8),

    outline          = Color(0xFF475569),
)

@Composable
fun HomiesAppTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit,
) {
    val colorScheme = if (darkTheme) HomiesDarkColorScheme else HomiesLightColorScheme
    MaterialTheme(
        colorScheme = colorScheme,
        typography  = Typography,
        content     = content,
    )
}
