package com.example.homiesapp.data

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.net.HttpURLConnection
import java.net.URL

object ApiService {
    // 10.0.2.2 points to host machine localhost in Android Emulator;
    // For physical USB debugging, use your laptop's local IP or localhost proxy
    var baseUrl = "http://10.0.2.2:3000/api"

    private suspend fun httpGet(endpoint: String): String? = withContext(Dispatchers.IO) {
        try {
            val url = URL("$baseUrl$endpoint")
            val conn = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = 3000
                readTimeout = 3000
                setRequestProperty("Accept", "application/json")
            }

            if (conn.responseCode == 200) {
                val reader = BufferedReader(InputStreamReader(conn.inputStream))
                val response = reader.readText()
                reader.close()
                response
            } else {
                null
            }
        } catch (e: Exception) {
            e.printStackTrace()
            null
        }
    }

    private suspend fun httpPost(endpoint: String, jsonBody: String): String? = withContext(Dispatchers.IO) {
        try {
            val url = URL("$baseUrl$endpoint")
            val conn = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                connectTimeout = 3000
                readTimeout = 3000
                doOutput = true
                setRequestProperty("Content-Type", "application/json")
                setRequestProperty("Accept", "application/json")
            }

            conn.outputStream.use { os ->
                os.write(jsonBody.toByteArray(Charsets.UTF_8))
            }

            if (conn.responseCode in 200..299) {
                val reader = BufferedReader(InputStreamReader(conn.inputStream))
                val response = reader.readText()
                reader.close()
                response
            } else {
                null
            }
        } catch (e: Exception) {
            e.printStackTrace()
            null
        }
    }

    suspend fun fetchServices(): List<Service>? {
        val raw = httpGet("/services") ?: return null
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
                        rating = obj.optDouble("rating", 4.8).toFloat(),
                        reviewCount = obj.optInt("reviewCount", 1000),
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

    suspend fun fetchBookings(): List<Booking>? {
        val raw = httpGet("/bookings") ?: return null
        return try {
            val json = JSONObject(raw)
            if (!json.optBoolean("success")) return null
            val arr = json.getJSONArray("bookings")
            val list = mutableListOf<Booking>()
            for (i in 0 until arr.length()) {
                val obj = arr.getJSONObject(i)
                val svcObj = obj.getJSONObject("service")
                val addrObj = obj.getJSONObject("address")

                val service = Service(
                    id = svcObj.getString("id"),
                    name = svcObj.getString("name"),
                    categoryId = svcObj.getString("category"),
                    subcategory = svcObj.optString("subcategory", ""),
                    description = svcObj.optString("description", ""),
                    basePrice = svcObj.getInt("basePrice"),
                    discountedPrice = if (svcObj.has("discountedPrice") && !svcObj.isNull("discountedPrice")) svcObj.getInt("discountedPrice") else null,
                    durationMinutes = svcObj.optInt("duration", 60),
                    rating = svcObj.optDouble("rating", 4.8).toFloat(),
                    reviewCount = svcObj.optInt("reviewCount", 1000),
                    inclusions = emptyList(),
                    exclusions = emptyList(),
                    isMostBooked = svcObj.optBoolean("isMostBooked", false)
                )

                val address = Address(
                    id = addrObj.optString("id", "a1"),
                    label = addrObj.optString("label", "Home"),
                    line1 = addrObj.optString("line1", ""),
                    city = addrObj.optString("city", "Prayagraj"),
                    state = addrObj.optString("state", "Uttar Pradesh"),
                    pincode = addrObj.optString("pincode", "211001"),
                    isDefault = addrObj.optBoolean("isDefault", true)
                )

                val statusStr = obj.optString("status", "BOOKING_CONFIRMED")
                val statusEnum = try {
                    BookingStatus.valueOf(statusStr)
                } catch (e: Exception) {
                    BookingStatus.BOOKING_CONFIRMED
                }

                list.add(
                    Booking(
                        id = obj.getString("id"),
                        service = service,
                        address = address,
                        scheduledAt = obj.optString("scheduledAt", ""),
                        status = statusEnum,
                        workerName = if (obj.has("workerName") && !obj.isNull("workerName")) obj.getString("workerName") else null,
                        workerPhone = if (obj.has("workerPhone") && !obj.isNull("workerPhone")) obj.getString("workerPhone") else null,
                        totalAmount = obj.getInt("totalAmount"),
                        createdAt = obj.optString("createdAt", "")
                    )
                )
            }
            list
        } catch (e: Exception) {
            e.printStackTrace()
            null
        }
    }

    suspend fun createBooking(serviceId: String, address: Address, scheduledAt: String): Booking? {
        val payload = JSONObject().apply {
            put("serviceId", serviceId)
            put("scheduledAt", scheduledAt)
            put("address", JSONObject().apply {
                put("id", address.id)
                put("label", address.label)
                put("line1", address.line1)
                put("city", address.city)
                put("state", address.state)
                put("pincode", address.pincode)
            })
        }

        val raw = httpPost("/bookings", payload.toString()) ?: return null
        return try {
            val json = JSONObject(raw)
            if (!json.optBoolean("success")) return null
            val obj = json.getJSONObject("booking")
            val svcObj = obj.getJSONObject("service")
            val addrObj = obj.getJSONObject("address")

            val service = Service(
                id = svcObj.getString("id"),
                name = svcObj.getString("name"),
                categoryId = svcObj.getString("category"),
                subcategory = svcObj.optString("subcategory", ""),
                description = svcObj.optString("description", ""),
                basePrice = svcObj.getInt("basePrice"),
                discountedPrice = if (svcObj.has("discountedPrice") && !svcObj.isNull("discountedPrice")) svcObj.getInt("discountedPrice") else null,
                durationMinutes = svcObj.optInt("duration", 60),
                rating = svcObj.optDouble("rating", 4.8).toFloat(),
                reviewCount = svcObj.optInt("reviewCount", 1000),
                inclusions = emptyList(),
                exclusions = emptyList()
            )

            Booking(
                id = obj.getString("id"),
                service = service,
                address = address,
                scheduledAt = obj.optString("scheduledAt", scheduledAt),
                status = BookingStatus.BOOKING_CONFIRMED,
                workerName = obj.optString("workerName", "Assigned Technician"),
                workerPhone = obj.optString("workerPhone", "+91 98765 00000"),
                totalAmount = obj.getInt("totalAmount"),
                createdAt = obj.optString("createdAt", "Today")
            )
        } catch (e: Exception) {
            e.printStackTrace()
            null
        }
    }
}
