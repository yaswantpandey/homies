package com.example.homiesapp.data

import android.content.Context
import com.example.homiesapp.BuildConfig
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL

class SupabaseAuthException(
    message: String,
    val isNetwork: Boolean = false,
) : Exception(message)

internal data class StoredSupabaseSession(
    val accessToken: String,
    val refreshToken: String,
    val expiresAtMs: Long,
    val user: User,
)

private class SimpleJsonParser(private val src: String) {
    private var pos = 0

    fun parseValue(): Any? {
        skipWs()
        if (pos >= src.length) throw IllegalArgumentException("Unexpected end of JSON")
        return when (val ch = src[pos]) {
            '{' -> parseObject()
            '[' -> parseArray()
            '"' -> parseString()
            't' -> expect("true", true)
            'f' -> expect("false", false)
            'n' -> expect("null", null)
            '-', in '0'..'9' -> parseNumber()
            else -> throw IllegalArgumentException("Unexpected char $ch at $pos")
        }
    }

    private fun skipWs() {
        while (pos < src.length && src[pos].isWhitespace()) pos++
    }

    private fun expect(lit: String, value: Any?): Any? {
        if (!src.startsWith(lit, pos)) throw IllegalArgumentException("Expected $lit")
        pos += lit.length
        return value
    }

    private fun parseObject(): Map<String, Any?> {
        pos++ // '{'
        val out = linkedMapOf<String, Any?>()
        skipWs()
        if (pos < src.length && src[pos] == '}') {
            pos++
            return out
        }
        while (pos < src.length) {
            skipWs()
            if (src[pos] != '"') throw IllegalArgumentException("Expected string key")
            val key = parseString()
            skipWs()
            if (pos >= src.length || src[pos] != ':') throw IllegalArgumentException("Expected ':'")
            pos++
            out[key] = parseValue()
            skipWs()
            if (pos < src.length && src[pos] == ',') {
                pos++
            } else if (pos < src.length && src[pos] == '}') {
                pos++
                return out
            } else {
                throw IllegalArgumentException("Expected ',' or '}'")
            }
        }
        throw IllegalArgumentException("Unterminated object")
    }

    private fun parseArray(): List<Any?> {
        pos++ // '['
        val out = mutableListOf<Any?>()
        skipWs()
        if (pos < src.length && src[pos] == ']') {
            pos++
            return out
        }
        while (pos < src.length) {
            out.add(parseValue())
            skipWs()
            if (pos < src.length && src[pos] == ',') {
                pos++
            } else if (pos < src.length && src[pos] == ']') {
                pos++
                return out
            } else {
                throw IllegalArgumentException("Expected ',' or ']'")
            }
        }
        throw IllegalArgumentException("Unterminated array")
    }

    private fun parseString(): String {
        pos++ // '"'
        val sb = StringBuilder()
        while (pos < src.length) {
            val ch = src[pos++]
            if (ch == '"') return sb.toString()
            if (ch == '\\') {
                if (pos >= src.length) throw IllegalArgumentException("Bad escape")
                when (val esc = src[pos++]) {
                    '"', '\\', '/' -> sb.append(esc)
                    'b' -> sb.append('\b')
                    'f' -> sb.append('\u000C')
                    'n' -> sb.append('\n')
                    'r' -> sb.append('\r')
                    't' -> sb.append('\t')
                    'u' -> {
                        if (pos + 4 > src.length) throw IllegalArgumentException("Bad unicode")
                        sb.append(src.substring(pos, pos + 4).toInt(16).toChar())
                        pos += 4
                    }
                    else -> sb.append(esc)
                }
            } else {
                sb.append(ch)
            }
        }
        throw IllegalArgumentException("Unterminated string")
    }

    private fun parseNumber(): Number {
        val start = pos
        while (pos < src.length && src[pos] in "0123456789.-+eE") pos++
        val numStr = src.substring(start, pos)
        return if (numStr.contains('.') || numStr.contains('e', true)) {
            numStr.toDouble()
        } else {
            numStr.toLong()
        }
    }
}

internal object SupabaseAuthJson {
    private fun escapeJson(value: String): String {
        val sb = StringBuilder("\"")
        for (c in value) {
            when (c) {
                '"' -> sb.append("\\\"")
                '\\' -> sb.append("\\\\")
                '\n' -> sb.append("\\n")
                '\r' -> sb.append("\\r")
                '\t' -> sb.append("\\t")
                else -> if (c < ' ') sb.append("\\u%04x".format(c.code)) else sb.append(c)
            }
        }
        return sb.append('"').toString()
    }

    fun jsonObject(vararg pairs: Pair<String, Any?>): String =
        pairs.joinToString(prefix = "{", postfix = "}", separator = ",") { (k, v) ->
            val encodedVal = when (v) {
                null -> "null"
                is Boolean, is Number -> v.toString()
                is RawJson -> v.raw
                else -> escapeJson(v.toString())
            }
            "${escapeJson(k)}:$encodedVal"
        }

    internal class RawJson(val raw: String)

    @Suppress("UNCHECKED_CAST")
    private fun asObject(rawJson: String): Map<String, Any?>? =
        runCatching { SimpleJsonParser(rawJson).parseValue() as? Map<String, Any?> }.getOrNull()

    private fun Map<String, Any?>.str(key: String): String =
        (this[key] as? String)?.trim().orEmpty()

    private fun Map<String, Any?>.lng(key: String, fallback: Long = 0L): Long =
        (this[key] as? Number)?.toLong() ?: fallback

    @Suppress("UNCHECKED_CAST")
    private fun Map<String, Any?>.obj(key: String): Map<String, Any?>? =
        this[key] as? Map<String, Any?>

    fun parseSession(rawJson: String, nowMs: Long = System.currentTimeMillis()): StoredSupabaseSession? {
        val root = asObject(rawJson) ?: return null
        val accessToken = root.str("access_token")
        val refreshToken = root.str("refresh_token")
        val userObj = root.obj("user") ?: return null
        val uid = userObj.str("id")
        if (accessToken.isEmpty() || uid.isEmpty()) return null

        val expiresIn = root.lng("expires_in", 3600L)
        val expiresAtSec = root.lng("expires_at", 0L)
        val expiresAtMs = if (expiresAtSec > 0L) expiresAtSec * 1000L else nowMs + (expiresIn * 1000L)

        val email = userObj.str("email").takeIf { it.isNotEmpty() }
        val phone = userObj.str("phone")
        val meta = userObj.obj("user_metadata")
        val fullName = meta?.str("full_name").orEmpty()
            .ifEmpty { meta?.str("name").orEmpty() }
            .ifEmpty { email?.substringBefore('@').orEmpty() }
            .ifEmpty { "Customer" }

        return StoredSupabaseSession(
            accessToken = accessToken,
            refreshToken = refreshToken,
            expiresAtMs = expiresAtMs,
            user = User(
                id = uid,
                name = fullName,
                phone = phone,
                email = email,
            ),
        )
    }

    fun parseError(rawJson: String?, fallback: String): String {
        if (rawJson.isNullOrBlank()) return fallback
        val obj = asObject(rawJson) ?: return fallback
        val msg = obj.str("msg")
            .ifEmpty { obj.str("error_description") }
            .ifEmpty { obj.str("message") }
            .ifEmpty { obj.str("error") }
        return msg.ifEmpty { fallback }
    }
}

class CustomerAuth(context: Context) {
    private val prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    private val supabaseUrl = BuildConfig.SUPABASE_URL.trimEnd('/')
    private val supabaseKey = BuildConfig.SUPABASE_PUBLISHABLE_KEY.trim()
    private val mutex = Mutex()
    private val signOutScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    @Volatile
    private var cachedSession: StoredSupabaseSession? = loadFromPrefs()

    val user: User? get() = cachedSession?.user

    suspend fun signIn(email: String, password: String): User {
        val payload = SupabaseAuthJson.jsonObject(
            "email" to email.trim(),
            "password" to password,
        )
        val responseJson = executeAuthPost("/auth/v1/token?grant_type=password", payload)
        val parsed = SupabaseAuthJson.parseSession(responseJson)
            ?: throw SupabaseAuthException("Unable to read authentication session.")
        saveSession(parsed)
        return parsed.user
    }

    suspend fun signUp(name: String, email: String, password: String): User {
        val cleanName = name.trim()
        val dataJson = SupabaseAuthJson.jsonObject("full_name" to cleanName, "name" to cleanName)
        val payload = SupabaseAuthJson.jsonObject(
            "email" to email.trim(),
            "password" to password,
            "data" to SupabaseAuthJson.RawJson(dataJson),
        )
        val responseJson = executeAuthPost("/auth/v1/signup", payload)
        val parsed = SupabaseAuthJson.parseSession(responseJson)
            ?: throw SupabaseAuthException(
                "Account created. Please confirm your email link before signing in."
            )
        saveSession(parsed)
        return parsed.user
    }

    suspend fun token(): String? = mutex.withLock {
        val current = cachedSession ?: return@withLock null
        val now = System.currentTimeMillis()
        if (current.expiresAtMs - now > REFRESH_LEEWAY_MS) {
            return@withLock current.accessToken
        }
        if (current.refreshToken.isBlank()) {
            return@withLock current.accessToken
        }
        return@withLock runCatching {
            val payload = SupabaseAuthJson.jsonObject("refresh_token" to current.refreshToken)
            val refreshedRaw = executeAuthPost("/auth/v1/token?grant_type=refresh_token", payload)
            val refreshed = SupabaseAuthJson.parseSession(refreshedRaw)
            if (refreshed != null) {
                saveSession(refreshed)
                refreshed.accessToken
            } else {
                current.accessToken
            }
        }.getOrElse { e ->
            if (e is CancellationException) throw e
            current.accessToken
        }
    }

    fun signOut() {
        val activeToken = cachedSession?.accessToken
        cachedSession = null
        prefs.edit().clear().apply()
        if (!activeToken.isNullOrBlank() && supabaseUrl.startsWith("https://")) {
            signOutScope.launch {
                runCatching { executeAuthPost("/auth/v1/logout", "{}", activeToken) }
            }
        }
    }

    private suspend fun executeAuthPost(
        path: String,
        body: String,
        bearerToken: String? = null,
    ): String = withContext(Dispatchers.IO) {
        if (!supabaseUrl.startsWith("https://") || supabaseKey.isBlank()) {
            throw SupabaseAuthException("Supabase configuration missing.")
        }
        val conn = (URL("$supabaseUrl$path").openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"
            connectTimeout = 10_000
            readTimeout = 20_000
            doOutput = true
            useCaches = false
            setRequestProperty("apikey", supabaseKey)
            setRequestProperty("Content-Type", "application/json")
            setRequestProperty("Accept", "application/json")
            if (!bearerToken.isNullOrBlank()) {
                setRequestProperty("Authorization", "Bearer $bearerToken")
            }
        }
        try {
            conn.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
            val status = conn.responseCode
            val stream = if (status in 200..299) conn.inputStream else conn.errorStream
            val text = stream?.bufferedReader(Charsets.UTF_8)?.use { it.readText() }.orEmpty()
            if (status !in 200..299) {
                val msg = SupabaseAuthJson.parseError(text, "Authentication failed ($status).")
                val friendly = when {
                    msg.contains("invalid login credentials", ignoreCase = true) ->
                        "Invalid email or password."
                    msg.contains("email not confirmed", ignoreCase = true) ->
                        "Please confirm the link sent to your email first."
                    msg.contains("already registered", ignoreCase = true) ->
                        "An account with this email already exists."
                    else -> msg
                }
                throw SupabaseAuthException(friendly)
            }
            text
        } catch (e: SupabaseAuthException) {
            throw e
        } catch (e: IOException) {
            throw SupabaseAuthException("Cannot reach sign-in. Check your connection.", isNetwork = true)
        } finally {
            conn.disconnect()
        }
    }

    private fun saveSession(session: StoredSupabaseSession) {
        cachedSession = session
        prefs.edit()
            .putString(KEY_ACCESS_TOKEN, session.accessToken)
            .putString(KEY_REFRESH_TOKEN, session.refreshToken)
            .putLong(KEY_EXPIRES_AT, session.expiresAtMs)
            .putString(KEY_UID, session.user.id)
            .putString(KEY_NAME, session.user.name)
            .putString(KEY_PHONE, session.user.phone)
            .putString(KEY_EMAIL, session.user.email)
            .apply()
    }

    private fun loadFromPrefs(): StoredSupabaseSession? {
        val access = prefs.getString(KEY_ACCESS_TOKEN, null)?.trim().orEmpty()
        val uid = prefs.getString(KEY_UID, null)?.trim().orEmpty()
        if (access.isEmpty() || uid.isEmpty()) return null
        return StoredSupabaseSession(
            accessToken = access,
            refreshToken = prefs.getString(KEY_REFRESH_TOKEN, null).orEmpty(),
            expiresAtMs = prefs.getLong(KEY_EXPIRES_AT, 0L),
            user = User(
                id = uid,
                name = prefs.getString(KEY_NAME, null) ?: "Customer",
                phone = prefs.getString(KEY_PHONE, null).orEmpty(),
                email = prefs.getString(KEY_EMAIL, null),
            ),
        )
    }

    private companion object {
        const val PREFS_NAME = "homies_supabase_auth"
        const val KEY_ACCESS_TOKEN = "access_token"
        const val KEY_REFRESH_TOKEN = "refresh_token"
        const val KEY_EXPIRES_AT = "expires_at_ms"
        const val KEY_UID = "uid"
        const val KEY_NAME = "name"
        const val KEY_PHONE = "phone"
        const val KEY_EMAIL = "email"
        const val REFRESH_LEEWAY_MS = 60_000L
    }
}
