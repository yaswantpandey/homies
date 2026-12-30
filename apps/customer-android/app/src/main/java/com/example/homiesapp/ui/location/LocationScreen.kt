package com.example.homiesapp.ui.location

import android.Manifest.permission.ACCESS_COARSE_LOCATION
import android.Manifest.permission.ACCESS_FINE_LOCATION
import android.annotation.SuppressLint
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.location.Location
import android.location.LocationManager
import android.os.CancellationSignal
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.view.ViewGroup.LayoutParams
import android.webkit.WebViewClient
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.MyLocation
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.core.location.LocationManagerCompat
import com.example.homiesapp.data.Address
import com.example.homiesapp.theme.BrandBlack
import com.example.homiesapp.theme.BrandSurface
import com.example.homiesapp.theme.FkBlue
import com.example.homiesapp.theme.White
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withTimeoutOrNull
import org.json.JSONObject
import kotlin.coroutines.resume

private const val MAP_ORIGIN = "https://appassets.androidplatform.net/"
private val assets = setOf("map.html", "leaflet.js", "leaflet.css", "zones.js", "coverage.js", "picker.js")

// Only packaged code runs here. No JavaScript bridge or device location access in WebView.
private class MapClient(private val initial: Address?, val ready: () -> Unit) : WebViewClient() {
    override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
        val uri = request.url
        if (uri.scheme == "https" && uri.host == "tile.openstreetmap.org") return null
        val name = uri.lastPathSegment
        if (name != null && name in assets && uri.toString() == MAP_ORIGIN + name) {
            val mime = when (name.substringAfterLast('.')) {
                "js" -> "application/javascript"
                "css" -> "text/css"
                else -> "text/html"
            }
            return WebResourceResponse(mime, "utf-8", view.context.assets.open(name))
        }
        return WebResourceResponse("text/plain", "utf-8", null)
    }

    override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
        val uri = request.url
        if (uri.scheme == "https" && uri.host in setOf("www.openstreetmap.org", "bharatlas.com")) {
            runCatching { view.context.startActivity(Intent(Intent.ACTION_VIEW, uri)) }
        }
        return true
    }

    override fun onPageFinished(view: WebView, url: String) {
        if (initial?.latitude != null && initial.longitude != null) {
            view.evaluateJavascript("setPin(${initial.latitude},${initial.longitude})", null)
        }
        // Some WebView versions report zero viewport height inside a weighted Compose column.
        view.evaluateJavascript("document.body.style.height = '" + (view.height / view.resources.displayMetrics.density) + "px'", null)
        ready()
    }
}

private fun Context.granted(permission: String) =
    ContextCompat.checkSelfPermission(this, permission) == PackageManager.PERMISSION_GRANTED

@SuppressLint("MissingPermission")
private suspend fun currentLocation(context: Context): Location? {
    if (!context.granted(ACCESS_COARSE_LOCATION) && !context.granted(ACCESS_FINE_LOCATION)) return null
    val manager = context.getSystemService(LocationManager::class.java) ?: return null
    val providers = manager.getProviders(true)
    val provider = when {
        context.granted(ACCESS_FINE_LOCATION) && LocationManager.GPS_PROVIDER in providers -> LocationManager.GPS_PROVIDER
        LocationManager.NETWORK_PROVIDER in providers -> LocationManager.NETWORK_PROVIDER
        else -> return null
    }
    return withTimeoutOrNull(15000) {
        suspendCancellableCoroutine { continuation ->
            val signal = CancellationSignal()
            continuation.invokeOnCancellation { signal.cancel() }
            LocationManagerCompat.getCurrentLocation(manager, provider, signal, ContextCompat.getMainExecutor(context)) {
                if (continuation.isActive) continuation.resume(it)
            }
        }
    }
}

@SuppressLint("SetJavaScriptEnabled")
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun LocationScreen(initial: Address?, onBack: () -> Unit, onConfirm: (Address) -> Unit) {
    val context = LocalContext.current
    var line by rememberSaveable { mutableStateOf(initial?.line1.orEmpty()) }
    var error by remember { mutableStateOf("") }
    var locating by remember { mutableStateOf(false) }
    var ready by remember { mutableStateOf(false) }
    var map by remember { mutableStateOf<WebView?>(null) }
    val permissions = rememberLauncherForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) {
        if (it.values.any { allowed -> allowed }) locating = true
        else error = "Location permission denied. Tap the map to place your pin."
    }
    LaunchedEffect(locating) {
        if (!locating) return@LaunchedEffect
        error = ""
        val location = try { currentLocation(context) } catch (_: SecurityException) { null }
        if (location == null) error = "Location unavailable. Turn on GPS or place the pin manually."
        else map?.evaluateJavascript("setPin(${location.latitude},${location.longitude},${location.accuracy})", null)
        locating = false
    }
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Service location", fontWeight = FontWeight.ExtraBold, color = White) },
                navigationIcon = { IconButton(onClick = onBack) { Icon(Icons.Filled.ArrowBack, "Back", tint = White) } },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = FkBlue),
            )
        },
        containerColor = BrandSurface,
    ) { inset ->
        Column(Modifier.fillMaxSize().padding(inset).imePadding().padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)) {
            TextButton(
                enabled = ready,
                onClick = {
                    if (locating) locating = false
                    else if (context.granted(ACCESS_COARSE_LOCATION)) locating = true
                    else permissions.launch(arrayOf(ACCESS_FINE_LOCATION, ACCESS_COARSE_LOCATION))
                }
            ) {
                Icon(Icons.Filled.MyLocation, null)
                Spacer(Modifier.width(8.dp))
                Text(if (locating) "Locating… Cancel" else "Use my location")
            }
            AndroidView(
                modifier = Modifier.fillMaxWidth().weight(1f),
                factory = { ctx ->
                    WebView(ctx).apply {
                        layoutParams = LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT)
                        settings.javaScriptEnabled = true
                        settings.allowFileAccess = false
                        settings.allowContentAccess = false
                        settings.setGeolocationEnabled(false)
                        settings.userAgentString += " HomiesApp/1.0 (${ctx.packageName})"
                        webViewClient = MapClient(initial) { ready = true }
                        addOnLayoutChangeListener { v, _, top, _, bottom, _, _, _, _ ->
                            if (bottom > top) evaluateJavascript("document.body.style.height = '" + ((bottom - top) / v.resources.displayMetrics.density) + "px'", null)
                        }
                        map = this
                        loadUrl(MAP_ORIGIN + "map.html")
                    }
                },
                onRelease = { it.destroy() },
            )
            OutlinedTextField(value = line, onValueChange = { line = it.take(200); error = "" },
                singleLine = true, label = { Text("House, street and locality") }, modifier = Modifier.fillMaxWidth())
            if (error.isNotEmpty()) Text(error, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
            Button(
                enabled = ready && !locating && line.isNotBlank(),
                modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp),
                colors = ButtonDefaults.buttonColors(containerColor = BrandBlack, contentColor = White),
                onClick = {
                    map?.evaluateJavascript("getPin()") { value ->
                        val pin = runCatching { JSONObject(value) }.getOrNull()
                        if (pin == null) error = "Choose a pin inside the service area."
                        else onConfirm(Address("service", "Home", line.trim(), city = "Prayagraj",
                            state = "Uttar Pradesh", pincode = pin.getString("pincode"),
                            latitude = pin.getDouble("latitude"), longitude = pin.getDouble("longitude")))
                    }
                },
            ) { Text("Confirm location") }
        }
    }
}
