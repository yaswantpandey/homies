package com.example.homiesapp.ui.main

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertIsSelected
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isSelectable
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import com.example.homiesapp.BuildConfig
import com.example.homiesapp.MainActivity
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test

class MainScreenTest {
    @get:Rule val compose = createAndroidComposeRule<MainActivity>()

    private fun tab(label: String) = compose.onNode(hasText(label) and isSelectable())

    @Test
    fun supabaseConfiguration_matchesInstalledVariant() {
        assertEquals(BuildConfig.APPLICATION_ID, compose.activity.packageName)
        assertTrue(BuildConfig.SUPABASE_URL.startsWith("https://"))
        assertTrue(BuildConfig.SUPABASE_PUBLISHABLE_KEY.isNotBlank())
        if (!BuildConfig.LOCAL_DEMO) {
            assertEquals("com.ecotech.homies", compose.activity.packageName)
        }
    }

    @Test
    fun location_requiresAddressBeforeConfirmation() {
        compose.onNodeWithText("Set service location", substring = true).performClick()
        compose.onNodeWithText("Use my location").assertIsDisplayed()
        compose.onNodeWithText("Confirm location").assertIsNotEnabled()
        compose.onNodeWithContentDescription("Back").performClick()
        tab("Home").assertIsSelected()
    }

    @Test
    fun home_opensServiceCatalogAndReturns() {
        tab("Home").assertIsSelected()
        tab("Services").performClick()
        tab("Services").assertIsSelected()
        compose.onNodeWithText("Search services...").assertIsDisplayed()
        compose.onNodeWithContentDescription("Back").performClick()
        tab("Home").assertIsSelected()
    }
}
