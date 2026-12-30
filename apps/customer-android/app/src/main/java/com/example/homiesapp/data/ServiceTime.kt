package com.example.homiesapp.data

import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale
import java.util.TimeZone

private val serviceZone = TimeZone.getTimeZone("Asia/Kolkata")
private fun dateFormat(pattern: String) = SimpleDateFormat(pattern, Locale.ENGLISH).apply {
    timeZone = serviceZone
}

private const val timestamp = "yyyy-MM-dd'T'HH:mm:ssXXX"

fun formatServiceTime(value: String): String {
    val normalized = value.replace(Regex("""\.\d+(?=Z|[+-])"""), "")
    val date = runCatching { dateFormat(timestamp).parse(normalized) }.getOrNull() ?: return value
    return dateFormat("EEE, d MMM · h:mm a 'IST'").format(date)
}

fun requestedTime(dayOffset: Int, hour: Int): String {
    val date = Calendar.getInstance(serviceZone).apply {
        add(Calendar.DAY_OF_MONTH, dayOffset)
        set(Calendar.HOUR_OF_DAY, hour)
        set(Calendar.MINUTE, 0)
        set(Calendar.SECOND, 0)
    }
    return dateFormat(timestamp).format(date.time)
}
