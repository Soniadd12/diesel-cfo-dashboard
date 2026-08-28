package com.example.dieselcfo.theme

import android.app.Activity
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalView
import androidx.core.view.WindowCompat

private val DarkColorScheme = darkColorScheme(
    primary = ExecutivePrimary,
    secondary = ExecutiveSecondary,
    tertiary = ExecutiveAccent,
    background = ExecutiveDarkBg,
    surface = ExecutiveCardBg,
    onPrimary = ExecutiveDarkBg,
    onSecondary = ExecutiveTextPrimary,
    onBackground = ExecutiveTextPrimary,
    onSurface = ExecutiveTextPrimary
)

@Composable
fun DieselCFOTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val colorScheme = DarkColorScheme
    val view = LocalView.current
    if (!view.isInEditMode) {
        SideEffect {
            val window = (view.context as Activity).window
            window.statusBarColor = ExecutiveDarkBg.toArgb()
            window.navigationBarColor = ExecutiveDarkBg.toArgb()
            WindowCompat.getInsetsController(window, view).isAppearanceLightStatusBars = false
        }
    }

    MaterialTheme(
        colorScheme = colorScheme,
        typography = Typography,
        content = content
    )
}
