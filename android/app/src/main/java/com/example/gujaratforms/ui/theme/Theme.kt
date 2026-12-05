package com.example.gujaratforms.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val BrandBlue = Color(0xFF0F4EA3)
val BrandBlueDark = Color(0xFF0B3A7A)
val BrandBlueLight = Color(0xFFDBEAFE)
val BrandOrange = Color(0xFFEA580C)
val BrandOrangeLight = Color(0xFFFFEDD5)
val BrandPeachHeader = Color(0xFFFED7AA)
val BrandGreenCta = Color(0xFF16A34A)
val CardBorderLight = Color(0xFFE2E8F0)

private val LightColors = lightColorScheme(
    primary = BrandBlue,
    onPrimary = Color.White,
    primaryContainer = BrandBlueLight,
    onPrimaryContainer = Color(0xFF0A2E66),
    secondary = BrandOrange,
    onSecondary = Color.White,
    tertiary = BrandGreenCta,
    onTertiary = Color.White,
    background = Color(0xFFF3F6FA),
    onBackground = Color(0xFF0F172A),
    surface = Color.White,
    onSurface = Color(0xFF0F172A),
    surfaceVariant = Color(0xFFF1F5F9),
    onSurfaceVariant = Color(0xFF475569),
    outline = CardBorderLight
)

private val DarkColors = darkColorScheme(
    primary = Color(0xFF60A5FA),
    onPrimary = Color(0xFF0B254D),
    primaryContainer = Color(0xFF1E3A8A),
    onPrimaryContainer = Color(0xFFDBEAFE),
    secondary = Color(0xFFFB923C),
    onSecondary = Color(0xFF431407),
    tertiary = Color(0xFF4ADE80),
    background = Color(0xFF0B1120),
    onBackground = Color(0xFFF8FAFC),
    surface = Color(0xFF111827),
    onSurface = Color(0xFFF8FAFC),
    surfaceVariant = Color(0xFF1E293B),
    onSurfaceVariant = Color(0xFF94A3B8),
    outline = Color(0xFF334155)
)

@Composable
fun GujaratFormsTheme(
    darkTheme: Boolean,
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        content = content
    )
}
