package com.example.homiesapp.ui.healthcard

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.homiesapp.data.*
import com.example.homiesapp.theme.*
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HealthCardScreen(
    services: List<Service>,
    onBookService: (Service) -> Unit,
    onBack: () -> Unit,
) {
    val scope = rememberCoroutineScope()

    var houseType by remember { mutableStateOf("apartment") }
    var propertyAge by remember { mutableIntStateOf(6) }
    var wiringCondition by remember { mutableStateOf("good") }
    var mcbStatus by remember { mutableStateOf("functional") }
    var earthing by remember { mutableStateOf("present") }
    var pipelineAge by remember { mutableIntStateOf(5) }
    var waterPump by remember { mutableStateOf(false) }
    var waterTankCondition by remember { mutableStateOf("good") }
    var notes by remember { mutableStateOf("") }

    var loading by remember { mutableStateOf(false) }
    var report by remember { mutableStateOf<HealthCardReport?>(null) }

    fun computeLocalReport(): HealthCardReport {
        var score = 100
        val alerts = mutableListOf<String>()
        if (wiringCondition == "average") {
            score -= 10
            alerts.add("Schedule preventive switchboard & load inspection.")
        } else if (wiringCondition == "poor") {
            score -= 22
            alerts.add("Aging/poor wiring detected — priority electrical inspection recommended.")
        }
        if (mcbStatus == "tripped") {
            score -= 12
            alerts.add("Frequent MCB tripping signals circuit overload risk.")
        } else if (mcbStatus == "absent") {
            score -= 20
            alerts.add("Install MCB/RCCB trip protection to avoid short-circuit hazards.")
        }
        if (earthing != "present") {
            score -= 8
            alerts.add("Verify proper home earthing before running geysers or split ACs.")
        }
        if (pipelineAge > 12) {
            score -= 10
            alerts.add("Inspect concealed joints & valves for seepage.")
        }
        if (waterTankCondition == "average" || waterTankCondition == "poor") {
            score -= 8
            alerts.add("Book overhead water tank deep sanitization.")
        }
        val clamped = score.coerceIn(25, 100)
        val grade = when {
            clamped >= 85 -> "A"
            clamped >= 70 -> "B"
            clamped >= 50 -> "C"
            else -> "D"
        }
        val risk = when {
            clamped >= 80 -> "low"
            clamped >= 60 -> "moderate"
            clamped >= 40 -> "high"
            else -> "critical"
        }
        val actions = buildList {
            if (mcbStatus != "functional" || wiringCondition != "good") {
                val match = services.firstOrNull { it.categoryId == "electrical" }
                add(
                    HealthCardAction(
                        title = match?.name ?: "Electrical Safety & MCB Inspection",
                        reason = "Recommended based on your wiring & MCB inputs.",
                        urgency = if (mcbStatus == "absent") "high" else "medium",
                        suggestedCategory = "electrical",
                        suggestedServiceId = match?.id,
                        estimatedPriceMin = match?.displayPrice ?: 199,
                    )
                )
            }
            if (pipelineAge > 10 || waterTankCondition != "good") {
                val match = services.firstOrNull { it.categoryId == "plumbing" || it.categoryId == "cleaning" }
                add(
                    HealthCardAction(
                        title = match?.name ?: "Plumbing & Water Hygiene Check",
                        reason = "Recommended from your pipeline & overhead tank age.",
                        urgency = "medium",
                        suggestedCategory = match?.categoryId ?: "plumbing",
                        suggestedServiceId = match?.id,
                        estimatedPriceMin = match?.displayPrice ?: 249,
                    )
                )
            }
            if (isEmpty()) {
                val match = services.firstOrNull { it.categoryId == "appliances" } ?: services.firstOrNull()
                if (match != null) {
                    add(
                        HealthCardAction(
                            title = match.name,
                            reason = "Keep your Grade $grade home protected with seasonal upkeep.",
                            urgency = "low",
                            suggestedCategory = match.categoryId,
                            suggestedServiceId = match.id,
                            estimatedPriceMin = match.displayPrice,
                        )
                    )
                }
            }
        }
        return HealthCardReport(
            score = clamped,
            grade = grade,
            riskLevel = risk,
            aiSummary = if (alerts.isEmpty()) "Your home electrical and plumbing safety indicators look healthy."
                else "Detected ${alerts.size} priority safety gap(s) across your $propertyAge-year $houseType.",
            seasonalTip = "Prayagraj care tip: Check AC cooling coils, geyser MCB load, and overhead water tank cleaning every 6 months.",
            aiPowered = false,
            alerts = alerts,
            priorityActions = actions,
        )
    }

    fun runAudit() {
        loading = true
        scope.launch {
            val remote = if (ApiService.configured) {
                ApiService.assessHealthCard(
                    houseType = houseType,
                    propertyAge = propertyAge,
                    wiringCondition = wiringCondition,
                    mcbStatus = mcbStatus,
                    earthing = earthing,
                    pipelineAge = pipelineAge,
                    waterPump = waterPump,
                    waterTankCondition = waterTankCondition,
                    notes = notes,
                )
            } else null
            report = remote ?: computeLocalReport()
            loading = false
        }
    }

    LaunchedEffect(Unit) {
        if (report == null) {
            report = computeLocalReport()
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text("AI Home Health Card", fontWeight = FontWeight.ExtraBold, color = White, fontSize = 18.sp)
                        Text("Free Instant Home Safety Audit", fontSize = 11.sp, color = HomiesAmberLight)
                    }
                },
                navigationIcon = {
                    IconButton(onClick = onBack) { Icon(Icons.Filled.ArrowBack, "Back", tint = White) }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = HomiesTeal),
            )
        },
        containerColor = CanvasLight,
    ) { inner ->
        Column(
            Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(inner)
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            // ─── Active Safety Pass Header Card ─────────────────────────────
            val active = report ?: computeLocalReport()
            Box(
                Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(20.dp))
                    .background(Brush.linearGradient(listOf(Color(0xFF0F3D39), Color(0xFF0A181D))))
                    .padding(18.dp),
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(
                        Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Column {
                            Text(
                                "HOMIES · SAFETY PASS",
                                style = MaterialTheme.typography.labelSmall,
                                color = HomiesAmber,
                                fontWeight = FontWeight.ExtraBold,
                            )
                            Text(
                                "${active.score}/100 · Grade ${active.grade}",
                                style = MaterialTheme.typography.headlineSmall,
                                color = White,
                                fontWeight = FontWeight.Black,
                            )
                        }
                        Surface(
                            shape = RoundedCornerShape(50),
                            color = HomiesAmber,
                        ) {
                            Text(
                                if (active.aiPowered) "Gemini AI" else "Smart Pass",
                                Modifier.padding(horizontal = 10.dp, vertical = 5.dp),
                                style = MaterialTheme.typography.labelSmall,
                                fontWeight = FontWeight.ExtraBold,
                                color = TextPrimaryLight,
                            )
                        }
                    }
                    Text(
                        active.aiSummary,
                        style = MaterialTheme.typography.bodySmall,
                        color = Color(0xFFD6E6E3),
                    )
                    Text(
                        active.seasonalTip,
                        style = MaterialTheme.typography.labelSmall,
                        color = HomiesAmberLight,
                    )
                }
            }

            // ─── 1-Tap Quick Presets ────────────────────────────────────────
            Text("Quick Presets", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedButton(
                    onClick = {
                        houseType = "apartment"; propertyAge = 4; wiringCondition = "good"
                        mcbStatus = "functional"; earthing = "present"; pipelineAge = 4
                        waterPump = false; waterTankCondition = "good"; notes = ""
                        runAudit()
                    },
                    modifier = Modifier.weight(1f),
                    shape = RoundedCornerShape(12.dp),
                ) {
                    Text("Modern 2BHK", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
                Button(
                    onClick = {
                        houseType = "independent"; propertyAge = 18; wiringCondition = "average"
                        mcbStatus = "tripped"; earthing = "unknown"; pipelineAge = 18
                        waterPump = true; waterTankCondition = "average"
                        notes = "MCB trips when geyser and AC run together."
                        runAudit()
                    },
                    modifier = Modifier.weight(1f),
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = HomiesAmber, contentColor = TextPrimaryLight),
                ) {
                    Text("Older House (15+y)", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold)
                }
            }

            // ─── Quick Home Checklist ───────────────────────────────────────
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = White),
                elevation = CardDefaults.cardElevation(1.dp),
            ) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("Check Your Home Systems", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.ExtraBold, color = TextPrimary)

                    ChoiceRow("Wiring Condition", listOf("good", "average", "poor"), wiringCondition) { wiringCondition = it }
                    ChoiceRow("MCB / Breaker Status", listOf("functional", "tripped", "absent"), mcbStatus) { mcbStatus = it }
                    ChoiceRow("Water Tank", listOf("good", "average", "poor"), waterTankCondition) { waterTankCondition = it }

                    OutlinedTextField(
                        value = notes,
                        onValueChange = { notes = it.take(300) },
                        label = { Text("Symptoms or fault note (optional)") },
                        placeholder = { Text("e.g., Geyser MCB trips or AC not cooling") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                    )

                    Button(
                        onClick = { runAudit() },
                        enabled = !loading,
                        modifier = Modifier.fillMaxWidth().height(48.dp),
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = HomiesTeal),
                    ) {
                        if (loading) {
                            CircularProgressIndicator(Modifier.size(18.dp), color = White, strokeWidth = 2.dp)
                            Spacer(Modifier.width(8.dp))
                            Text("Running AI Audit...", fontWeight = FontWeight.Bold)
                        } else {
                            Icon(Icons.Filled.AutoAwesome, null, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(8.dp))
                            Text("Generate AI Safety Pass", fontWeight = FontWeight.ExtraBold)
                        }
                    }
                }
            }

            // ─── Matched Priority Actions ───────────────────────────────────
            if (active.priorityActions.isNotEmpty()) {
                Text("Recommended Fixes", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.ExtraBold, color = TextPrimary)
                active.priorityActions.forEach { action ->
                    val matchedService = services.firstOrNull {
                        it.id == action.suggestedServiceId || it.categoryId == action.suggestedCategory
                    }
                    Card(
                        shape = RoundedCornerShape(14.dp),
                        colors = CardDefaults.cardColors(containerColor = White),
                        elevation = CardDefaults.cardElevation(1.dp),
                    ) {
                        Row(
                            Modifier.fillMaxWidth().padding(14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                Text(action.title, fontWeight = FontWeight.Bold, fontSize = 14.sp, color = TextPrimary)
                                Text(action.reason, fontSize = 12.sp, color = TextSecondary)
                                val price = matchedService?.displayPrice ?: action.estimatedPriceMin
                                if (price != null) {
                                    Text("Est. ₹$price · ${action.urgency.uppercase()}", fontSize = 11.sp, fontWeight = FontWeight.ExtraBold, color = HomiesTeal)
                                }
                            }
                            if (matchedService != null) {
                                Button(
                                    onClick = { onBookService(matchedService) },
                                    shape = RoundedCornerShape(10.dp),
                                    colors = ButtonDefaults.buttonColors(containerColor = HomiesTeal),
                                ) {
                                    Text("Book", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun ChoiceRow(
    label: String,
    options: List<String>,
    selected: String,
    onSelect: (String) -> Unit,
) {
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text(label, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold, color = TextSecondary)
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            options.forEach { opt ->
                val isSelected = selected == opt
                Box(
                    Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(10.dp))
                        .background(if (isSelected) HomiesTealTint else ElevatedLight)
                        .border(1.dp, if (isSelected) HomiesTeal else BorderLight, RoundedCornerShape(10.dp))
                        .clickable { onSelect(opt) }
                        .padding(vertical = 8.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        opt.replaceFirstChar { it.uppercase() },
                        fontSize = 12.sp,
                        fontWeight = if (isSelected) FontWeight.ExtraBold else FontWeight.Medium,
                        color = if (isSelected) HomiesTealDeep else TextSecondary,
                    )
                }
            }
        }
    }
}
