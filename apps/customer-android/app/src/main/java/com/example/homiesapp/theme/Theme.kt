package com.example.homiesapp.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

// ─── Homies Light Scheme (Teal & Warm Ivory Theme) ──────────────────────────
private val HomiesLightColorScheme = lightColorScheme(
    primary              = HomiesTeal,
    onPrimary            = White,
    primaryContainer     = HomiesTealTint,
    onPrimaryContainer   = HomiesTealDeep,

    secondary            = SuccessGreen,
    onSecondary          = White,
    secondaryContainer   = HomiesTealTint,
    onSecondaryContainer = HomiesTealDeep,

    tertiary             = HomiesAmber,
    onTertiary           = TextPrimaryLight,
    tertiaryContainer    = HomiesAmberLight,
    onTertiaryContainer  = WarningAmber,

    background           = CanvasLight,
    onBackground         = TextPrimaryLight,

    surface              = SurfaceLight,
    onSurface            = TextPrimaryLight,
    surfaceVariant       = ElevatedLight,
    onSurfaceVariant     = TextSecondaryLight,

    outline              = BorderLight,
    outlineVariant       = Color(0xFFCBD5E1),

    error                = ErrorRed,
    onError              = White,
)

// ─── Homies Dark Scheme (Teal Mint & Charcoal Slate Theme) ───────────────────
private val HomiesDarkColorScheme = darkColorScheme(
    primary              = HomiesTealMint,
    onPrimary            = CanvasDark,
    primaryContainer     = HomiesTealDarkDeep,
    onPrimaryContainer   = HomiesTealMint,

    secondary            = HomiesTeal,
    onSecondary          = White,
    secondaryContainer   = ElevatedDark,
    onSecondaryContainer = HomiesTealMint,

    tertiary             = HomiesAmber,
    onTertiary           = CanvasDark,

    background           = CanvasDark,
    onBackground         = TextPrimaryDark,

    surface              = SurfaceDark,
    onSurface            = TextPrimaryDark,
    surfaceVariant       = ElevatedDark,
    onSurfaceVariant     = TextSecondaryDark,

    outline              = BorderDark,
    outlineVariant       = ElevatedDark,

    error                = Color(0xFFF87171),
    onError              = CanvasDark,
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
