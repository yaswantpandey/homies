package com.example.homiesapp.data

import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import org.json.JSONObject
import com.example.homiesapp.BuildConfig
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.util.UUID

object ApiService {
    private val baseUrl = if (BuildConfig.LOCAL_DEMO) "http://10.0.2.2:3001/api"
        else BuildConfig.API_URL.trimEnd('/')

    val configured = BuildConfig.LOCAL_DEMO || baseUrl.startsWith("https://")
    private val dedupeMutex = Mutex()
    private val inFlight = mutableMapOf<String, CompletableDeferred<String?>>()

    private suspend fun request(
        endpoint: String,
        token: String? = null,
        body: String? = null,
        idempotencyKey: String? = null,
    ): String? {
        val requestKey = "${if (body == null) "GET" else "POST"}:$endpoint:${token?.hashCode() ?: 0}:${body?.hashCode() ?: 0}"
        val (deferred, isLeader) = dedupeMutex.withLock {
            val existing = inFlight[requestKey]
            if (existing != null) existing to false
            else CompletableDeferred<String?>().also { inFlight[requestKey] = it } to true
        }
        if (!isLeader) return deferred.await()

        return try {
            val result = withContext(Dispatchers.IO) {
                if (!configured) return@withContext null
                val retryAllowed = body == null || idempotencyKey != null
                val maxAttempts = if (retryAllowed) 3 else 1
                var finalResponse: String? = null

                for (attempt in 0 until maxAttempts) {
                    val conn = URL("$baseUrl$endpoint").openConnection() as HttpURLConnection
                    var shouldRetry = false
                    try {
                        val isPublicGet = body == null && token == null
                        conn.connectTimeout = 10000
                        conn.readTimeout = 30000
                        conn.instanceFollowRedirects = false
                        conn.useCaches = false
                        conn.setRequestProperty("Accept", "application/json")
                        if (isPublicGet) {
                            conn.setRequestProperty("Cache-Control", "no-cache")
                        }
                        if (token != null) conn.setRequestProperty("Authorization", "Bearer $token")
                        if (idempotencyKey != null) conn.setRequestProperty("Idempotency-Key", idempotencyKey)
                        if (body != null) {
                            conn.requestMethod = "POST"
                            conn.doOutput = true
                            conn.setRequestProperty("Content-Type", "application/json")
                            val bytes = body.toByteArray(Charsets.UTF_8)
                            conn.setFixedLengthStreamingMode(bytes.size)
                            conn.outputStream.use { it.write(bytes) }
                        }
                        val code = conn.responseCode
                        if (code in 200..299) {
                            finalResponse = conn.inputStream.bufferedReader().use { it.readText() }
                            break
                        }
                        if (code == 429 || code in 502..504) {
                            shouldRetry = attempt + 1 < maxAttempts
                        } else {
                            break
                        }
                    } catch (_: IOException) {
                        shouldRetry = attempt + 1 < maxAttempts
                    } finally {
                        conn.disconnect()
                    }
                    if (!shouldRetry) break
                    delay(300L * (1L shl attempt))
                }
                finalResponse
            }
            deferred.complete(result)
            result
        } catch (t: Throwable) {
            if (t is CancellationException) {
                deferred.cancel()
                throw t
            }
            deferred.complete(null)
            null
        } finally {
            dedupeMutex.withLock {
                if (inFlight[requestKey] === deferred) inFlight.remove(requestKey)
            }
        }
    }

    suspend fun fetchServices(): List<Service>? {
        val raw = request("/services?fresh=1") ?: return null
        return try {
            val json = JSONObject(raw)
            if (!json.optBoolean("success")) return null
            val arr = json.getJSONArray("services")
            val list = mutableListOf<Service>()
            for (i in 0 until arr.length()) {
                val obj = arr.getJSONObject(i)
                val inclusions = mutableListOf<String>()
                val incArr = obj.optJSONArray("inclusions")
                if (incArr != null) {
                    for (j in 0 until incArr.length()) inclusions.add(incArr.getString(j))
                }
                val exclusions = mutableListOf<String>()
                val excArr = obj.optJSONArray("exclusions")
                if (excArr != null) {
                    for (j in 0 until excArr.length()) exclusions.add(excArr.getString(j))
                }

                list.add(
                    Service(
                        id = obj.getString("id"),
                        name = obj.getString("name"),
                        categoryId = obj.getString("category"),
                        subcategory = obj.optString("subcategory", ""),
                        description = obj.optString("description", ""),
                        basePrice = obj.getInt("basePrice"),
                        discountedPrice = if (obj.has("discountedPrice") && !obj.isNull("discountedPrice")) obj.getInt("discountedPrice") else null,
                        durationMinutes = obj.optInt("duration", 60),
                        rating = obj.optDouble("rating", 0.0).toFloat(),
                        reviewCount = obj.optInt("reviewCount", 0),
                        inclusions = inclusions,
                        exclusions = exclusions,
                        isMostBooked = obj.optBoolean("isMostBooked", false)
                    )
                )
            }
            list
        } catch (e: Exception) {
            e.printStackTrace()
            null
        }
    }

    suspend fun fetchBookings(token: String): List<Booking>? {
        val raw = request("/bookings", token) ?: return null
        return runCatching {
            val entries = JSONObject(raw).getJSONArray("bookings")
            List(entries.length()) { parseBooking(entries.getJSONObject(it)) }
        }.getOrNull()
    }

    private fun parseBooking(obj: JSONObject): Booking {
        val addr = obj.getJSONObject("address")
        val id = obj.getString("serviceId")
        val amount = obj.getInt("totalAmount")
        val fallback = APP_SERVICES.find { it.id == id }
        val service = Service(
            id, obj.optString("serviceName", fallback?.name ?: "Service"),
            obj.optString("serviceCategory", fallback?.categoryId.orEmpty()), "", "",
            amount, null, 0, 0f, 0, emptyList(), emptyList()
        )
        return Booking(
            id = obj.getString("id"),
            service = service,
            address = Address(
                id = addr.optString("id", "service"),
                label = addr.optString("label", "Home"),
                line1 = addr.optString("line1"),
                line2 = addr.optString("line2"),
                city = addr.optString("city"),
                state = addr.optString("state"),
                pincode = addr.optString("pincode"),
                latitude = addr.optDouble("latitude").takeIf { it.isFinite() },
                longitude = addr.optDouble("longitude").takeIf { it.isFinite() },
            ),
            scheduledAt = obj.optString("scheduledAt"),
            status = BookingStatus.entries.find { it.name == obj.optString("status") }
                ?: BookingStatus.BOOKING_CONFIRMED,
            workerName = obj.optString("workerName").takeUnless { obj.isNull("workerName") || it.isBlank() },
            workerPhone = obj.optString("workerPhone").takeUnless { obj.isNull("workerPhone") || it.isBlank() },
            totalAmount = amount,
            createdAt = obj.optString("createdAt"),
        )
    }

    suspend fun createBooking(token: String, serviceId: String, address: Address, scheduledAt: String): Booking? {
        val payload = JSONObject().apply {
            put("serviceId", serviceId)
            put("scheduledAt", scheduledAt)
            put("address", JSONObject().apply {
                put("latitude", address.latitude ?: return null)
                put("longitude", address.longitude ?: return null)
                put("line1", address.line1)
                put("line2", address.line2)
                put("city", address.city)
                put("state", address.state)
                put("pincode", address.pincode)
            })
        }
        val key = "and_${UUID.randomUUID().toString().replace("-", "")}"
        val raw = request("/bookings", token, payload.toString(), idempotencyKey = key) ?: return null
        return runCatching { parseBooking(JSONObject(raw).getJSONObject("booking")) }.getOrNull()
    }

    suspend fun assessHealthCard(
        houseType: String,
        propertyAge: Int,
        wiringCondition: String,
        mcbStatus: String,
        earthing: String,
        pipelineAge: Int,
        waterPump: Boolean,
        waterTankCondition: String,
        notes: String,
    ): HealthCardReport? {
        val payload = JSONObject().apply {
            put("healthCard", JSONObject().apply {
                put("houseType", houseType)
                put("floors", 1)
                put("rooms", 3)
                put("propertyAge", propertyAge)
                put("wiringCondition", wiringCondition)
                put("mcbStatus", mcbStatus)
                put("earthing", earthing)
                put("pipelineAge", pipelineAge)
                put("waterPump", waterPump)
                put("waterTankCondition", waterTankCondition)
                put("appliances", org.json.JSONArray())
                if (notes.isNotBlank()) put("notes", notes.trim())
            })
        }
        val raw = request("/ai/health-card", null, payload.toString()) ?: return null
        return runCatching {
            val root = JSONObject(raw)
            if (!root.optBoolean("success")) return@runCatching null
            val breakdown = root.getJSONObject("breakdown")
            val report = root.getJSONObject("report")
            val alertsArr = breakdown.optJSONArray("alerts")
            val alerts = buildList {
                if (alertsArr != null) {
                    for (i in 0 until alertsArr.length()) add(alertsArr.getString(i))
                }
            }
            val actArr = report.optJSONArray("priorityActions")
            val actions = buildList {
                if (actArr != null) {
                    for (i in 0 until actArr.length()) {
                        val a = actArr.getJSONObject(i)
                        add(
                            HealthCardAction(
                                title = a.getString("title"),
                                reason = a.getString("reason"),
                                urgency = a.optString("urgency", "medium"),
                                suggestedCategory = a.optString("suggestedCategory", "electrical"),
                                suggestedServiceId = a.optString("suggestedServiceId").takeIf { it.isNotBlank() },
                                estimatedPriceMin = if (a.has("estimatedPriceMin") && !a.isNull("estimatedPriceMin")) a.getInt("estimatedPriceMin") else null,
                            )
                        )
                    }
                }
            }
            HealthCardReport(
                score = breakdown.optInt("total", 75),
                grade = breakdown.optString("grade", "B"),
                riskLevel = report.optString("riskLevel", "moderate"),
                aiSummary = report.optString("aiSummary", ""),
                seasonalTip = report.optString("seasonalTip", ""),
                aiPowered = report.optBoolean("aiPowered", false),
                alerts = alerts,
                priorityActions = actions,
            )
        }.getOrNull()
    }
}
