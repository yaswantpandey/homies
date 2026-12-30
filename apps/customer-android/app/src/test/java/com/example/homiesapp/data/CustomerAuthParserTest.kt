package com.example.homiesapp.data

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Test

class CustomerAuthParserTest {
    @Test
    fun parseSession_extractsUserAndTokensCleanly() {
        val sample = """
            {
              "access_token": "eyJ_sample_jwt",
              "refresh_token": "ref_tok_123",
              "expires_in": 3600,
              "expires_at": 1800000000,
              "user": {
                "id": "550e8400-e29b-41d4-a716-446655440000",
                "email": "ravi@example.com",
                "phone": "+919876543210",
                "user_metadata": {
                  "full_name": "Ravi Tiwari"
                }
              }
            }
        """.trimIndent()

        val session = SupabaseAuthJson.parseSession(sample)
        assertNotNull(session)
        assertEquals("eyJ_sample_jwt", session?.accessToken)
        assertEquals("ref_tok_123", session?.refreshToken)
        assertEquals(1800000000_000L, session?.expiresAtMs)
        assertEquals("550e8400-e29b-41d4-a716-446655440000", session?.user?.id)
        assertEquals("Ravi Tiwari", session?.user?.name)
        assertEquals("+919876543210", session?.user?.phone)
        assertEquals("ravi@example.com", session?.user?.email)
    }

    @Test
    fun parseSession_returnsNullForMissingTokenOrUser() {
        assertNull(SupabaseAuthJson.parseSession("""{"user":{"id":"u1"}}"""))
        assertNull(SupabaseAuthJson.parseSession("""{"access_token":"tok"}"""))
    }

    @Test
    fun parseError_extractsSupabaseGoTrueErrors() {
        assertEquals(
            "Invalid login credentials",
            SupabaseAuthJson.parseError("""{"msg":"Invalid login credentials"}""", "Fallback")
        )
        assertEquals(
            "Fallback",
            SupabaseAuthJson.parseError("", "Fallback")
        )
    }
}
