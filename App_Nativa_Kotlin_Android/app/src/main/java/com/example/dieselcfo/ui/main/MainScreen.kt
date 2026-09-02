package com.example.dieselcfo.ui.main

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.dieselcfo.data.*
import com.example.dieselcfo.theme.*
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MainScreen(
    modifier: Modifier = Modifier,
    viewModel: MainScreenViewModel = viewModel()
) {
    val currentTab by viewModel.currentTab.collectAsStateWithLifecycle()
    val summary by viewModel.summary.collectAsStateWithLifecycle()
    val operations by viewModel.operations.collectAsStateWithLifecycle()
    val clients by viewModel.clients.collectAsStateWithLifecycle()
    val stressParams by viewModel.stressParams.collectAsStateWithLifecycle()
    val projection by viewModel.projection.collectAsStateWithLifecycle()

    Scaffold(
        modifier = modifier.fillMaxSize(),
        containerColor = ExecutiveDarkBg,
        topBar = {
            TopAppBar(
                title = {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Box(
                                modifier = Modifier
                                    .size(36.dp)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(ExecutiveSecondary),
                                contentAlignment = Alignment.Center
                            ) {
                                Text("⛽", fontSize = 18.sp)
                            }
                            Spacer(modifier = Modifier.width(10.dp))
                            Column {
                                Text(
                                    text = "DIESEL CFO",
                                    fontSize = 16.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color.White
                                )
                                Text(
                                    text = "Control Ejecutivo (Demo)",
                                    fontSize = 11.sp,
                                    color = ExecutivePrimary
                                )
                            }
                        }
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(12.dp))
                                .background(Color(0xFFF59E0B).copy(alpha = 0.15f))
                                .border(1.dp, Color(0xFFF59E0B).copy(alpha = 0.4f), RoundedCornerShape(12.dp))
                                .padding(horizontal = 8.dp, vertical = 3.dp)
                        ) {
                            Text(
                                text = "⚠️ DEMO SINTÉTICA",
                                fontSize = 9.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFFFBBF24)
                            )
                        }
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = ExecutiveDarkBg
                )
            )
        },
        bottomBar = {
            NavigationBar(
                containerColor = Color(0xFF0F172A),
                tonalElevation = 8.dp
            ) {
                NavigationBarItem(
                    selected = currentTab == NavTab.DASHBOARD,
                    onClick = { viewModel.selectTab(NavTab.DASHBOARD) },
                    icon = { Text("🏠", fontSize = 16.sp) },
                    label = { Text("Inicio", fontSize = 10.sp) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = ExecutivePrimary,
                        selectedTextColor = ExecutivePrimary,
                        unselectedIconColor = ExecutiveTextMuted,
                        unselectedTextColor = ExecutiveTextMuted,
                        indicatorColor = ExecutiveCardBg
                    )
                )
                NavigationBarItem(
                    selected = currentTab == NavTab.PROJECTION_30D,
                    onClick = { viewModel.selectTab(NavTab.PROJECTION_30D) },
                    icon = { Text("📈", fontSize = 16.sp) },
                    label = { Text("30 Días", fontSize = 10.sp) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = ExecutivePrimary,
                        selectedTextColor = ExecutivePrimary,
                        unselectedIconColor = ExecutiveTextMuted,
                        unselectedTextColor = ExecutiveTextMuted,
                        indicatorColor = ExecutiveCardBg
                    )
                )
                NavigationBarItem(
                    selected = currentTab == NavTab.KPIS,
                    onClick = { viewModel.selectTab(NavTab.KPIS) },
                    icon = { Text("📊", fontSize = 16.sp) },
                    label = { Text("KPIs", fontSize = 10.sp) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = ExecutivePrimary,
                        selectedTextColor = ExecutivePrimary,
                        unselectedIconColor = ExecutiveTextMuted,
                        unselectedTextColor = ExecutiveTextMuted,
                        indicatorColor = ExecutiveCardBg
                    )
                )
                NavigationBarItem(
                    selected = currentTab == NavTab.CAPTURE,
                    onClick = { viewModel.selectTab(NavTab.CAPTURE) },
                    icon = { Text("📝", fontSize = 16.sp) },
                    label = { Text("Captura", fontSize = 10.sp) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = ExecutivePrimary,
                        selectedTextColor = ExecutivePrimary,
                        unselectedIconColor = ExecutiveTextMuted,
                        unselectedTextColor = ExecutiveTextMuted,
                        indicatorColor = ExecutiveCardBg
                    )
                )
                NavigationBarItem(
                    selected = currentTab == NavTab.REPORT,
                    onClick = { viewModel.selectTab(NavTab.REPORT) },
                    icon = { Text("📥", fontSize = 16.sp) },
                    label = { Text("Excel", fontSize = 10.sp) },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = ExecutivePrimary,
                        selectedTextColor = ExecutivePrimary,
                        unselectedIconColor = ExecutiveTextMuted,
                        unselectedTextColor = ExecutiveTextMuted,
                        indicatorColor = ExecutiveCardBg
                    )
                )
            }
        }
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .padding(horizontal = 14.dp)
        ) {
            when (currentTab) {
                NavTab.DASHBOARD -> DashboardScreen(summary = summary, operations = operations)
                NavTab.PROJECTION_30D -> ProjectionScreen(
                    summary = summary,
                    stressParams = stressParams,
                    projection = projection,
                    onUpdateStress = { d, c, v -> viewModel.updateStress(d, c, v) }
                )
                NavTab.KPIS -> KpisScreen()
                NavTab.CAPTURE -> CaptureScreen(
                    operations = operations,
                    clients = clients,
                    onSaveOperation = { l, sp, bc, f, c, p, s ->
                        viewModel.addOperation(l, sp, bc, f, c, p, s)
                    }
                )
                NavTab.REPORT -> ReportScreen(
                    summary = summary,
                    onReset = { viewModel.resetData() }
                )
            }
        }
    }
}

// -------------------------------------------------------------
// 1. PANTALLA DASHBOARD ("TEMPERATURA DE LA EMPRESA")
// -------------------------------------------------------------
@Composable
fun DashboardScreen(summary: FinancialSummary, operations: List<OperationRecord>) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        contentPadding = PaddingValues(vertical = 12.dp)
    ) {
        // Hero Card: Temperatura
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = ExecutiveCardBg),
                border = CardDefaults.outlinedCardBorder().copy(brush = androidx.compose.ui.graphics.SolidColor(ExecutiveBorder))
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "TEMPERATURA GENERAL",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = ExecutiveTextMuted
                        )
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(20.dp))
                                .background(Color(summary.statusColorHex).copy(alpha = 0.2f))
                                .border(1.dp, Color(summary.statusColorHex), RoundedCornerShape(20.dp))
                                .padding(horizontal = 10.dp, vertical = 4.dp)
                        ) {
                            Text(
                                text = "● ${summary.statusText}",
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(summary.statusColorHex)
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = "Saldo Disponible Inmediato (Bancos)",
                        fontSize = 11.sp,
                        color = ExecutiveTextMuted
                    )
                    Text(
                        text = DataRepository.formatCurrency(summary.bankBalance),
                        fontSize = 28.sp,
                        fontWeight = FontWeight.ExtraBold,
                        color = Color.White
                    )

                    Spacer(modifier = Modifier.height(14.dp))
                    HorizontalDivider(color = Color.White.copy(alpha = 0.08f))
                    Spacer(modifier = Modifier.height(14.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column {
                            Text("Cash Runway", fontSize = 10.sp, color = ExecutiveTextMuted)
                            Text(
                                "${summary.runwayDays} Días",
                                fontSize = 15.sp,
                                fontWeight = FontWeight.Bold,
                                color = ExecutivePrimary
                            )
                        }
                        Column {
                            Text("Margen Bruto Unitario", fontSize = 10.sp, color = ExecutiveTextMuted)
                            Text(
                                "$${String.format(Locale.US, "%.2f", summary.unitMargin)} / L",
                                fontSize = 15.sp,
                                fontWeight = FontWeight.Bold,
                                color = ExecutiveGreen
                            )
                        }
                        Column {
                            Text("Volumen Diario", fontSize = 10.sp, color = ExecutiveTextMuted)
                            Text(
                                "${summary.dailyVolumeTarget} L",
                                fontSize = 15.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color.White
                            )
                        }
                    }
                }
            }
        }

        // Diagnóstico del CFO
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(containerColor = ExecutiveCardLight),
                border = CardDefaults.outlinedCardBorder().copy(brush = androidx.compose.ui.graphics.SolidColor(ExecutiveSecondary.copy(alpha = 0.4f)))
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text(
                        text = "👔 DIAGNÓSTICO DEL CFO",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = ExecutivePrimary
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = summary.cfoAdvice,
                        fontSize = 12.sp,
                        lineHeight = 16.sp,
                        color = Color(0xFFE2E8F0)
                    )
                }
            }
        }

        // Mini KPIs Grid (2x2)
        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                KpiMiniCard(
                    title = "LIQUIDEZ",
                    value = "$${String.format(Locale.US, "%.2f", summary.bankBalance / 1000000)}M",
                    caption = "Meta: >$1.0M",
                    color = ExecutiveGreen,
                    modifier = Modifier.weight(1f)
                )
                KpiMiniCard(
                    title = "MARGEN / LITRO",
                    value = "$${String.format(Locale.US, "%.2f", summary.unitMargin)}/L",
                    caption = "Meta: >$1.80/L",
                    color = ExecutiveGreen,
                    modifier = Modifier.weight(1f)
                )
            }
        }
        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                KpiMiniCard(
                    title = "DÍAS COBRO (DSO)",
                    value = "23 Días",
                    caption = "Meta: < 25 Días",
                    color = ExecutiveGreen,
                    modifier = Modifier.weight(1f)
                )
                KpiMiniCard(
                    title = "GAP DSO vs DPO",
                    value = "16 Días",
                    caption = "Descalce Terminal",
                    color = ExecutiveYellow,
                    modifier = Modifier.weight(1f)
                )
            }
        }

        // Estructura de Compromisos a 30 Días
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(containerColor = ExecutiveCardBg)
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text(
                        "ESTRUCTURA DE SALIDAS (30 DÍAS)",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = ExecutiveTextMuted
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    ExpenseProgressBar("Compra Diesel Terminal (Refinería)", 0.82f, "82% ($14.8M)", ExecutivePrimary)
                    ExpenseProgressBar("Fletes y Casetas Pipas", 0.05f, "4.5% ($720k)", ExecutiveSecondary)
                    ExpenseProgressBar("Nómina y Operadores", 0.04f, "4.0% ($640k)", ExecutiveAccent)
                    ExpenseProgressBar("Impuestos (IVA / ISR)", 0.035f, "3.5% ($580k)", ExecutiveYellow)
                    ExpenseProgressBar("Mantenimiento y Otros Fijos", 0.055f, "6.0% ($570k)", ExecutiveTextMuted)
                }
            }
        }
    }
}

@Composable
fun KpiMiniCard(
    title: String,
    value: String,
    caption: String,
    color: Color,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier,
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = ExecutiveCardBg),
        border = CardDefaults.outlinedCardBorder().copy(brush = androidx.compose.ui.graphics.SolidColor(ExecutiveBorder))
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(title, fontSize = 9.sp, fontWeight = FontWeight.Bold, color = ExecutiveTextMuted)
                Box(modifier = Modifier.size(7.dp).clip(CircleShape).background(color))
            }
            Spacer(modifier = Modifier.height(6.dp))
            Text(value, fontSize = 17.sp, fontWeight = FontWeight.Bold, color = Color.White)
            Text(caption, fontSize = 9.sp, color = ExecutivePrimary)
        }
    }
}

@Composable
fun ExpenseProgressBar(label: String, fraction: Float, valueLabel: String, color: Color) {
    Column(modifier = Modifier.padding(vertical = 4.dp)) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(label, fontSize = 11.sp, color = Color.White)
            Text(valueLabel, fontSize = 10.sp, fontWeight = FontWeight.Bold, color = color)
        }
        Spacer(modifier = Modifier.height(3.dp))
        LinearProgressIndicator(
            progress = { fraction },
            modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(3.dp)),
            color = color,
            trackColor = Color(0xFF0F172A)
        )
    }
}

// -------------------------------------------------------------
// 2. PANTALLA PROYECCIÓN A 30 DÍAS & SIMULADOR DE ESTRÉS
// -------------------------------------------------------------
@Composable
fun ProjectionScreen(
    summary: FinancialSummary,
    stressParams: StressParameters,
    projection: List<ProjectionDay>,
    onUpdateStress: (Int, Double, Int) -> Unit
) {
    var delayDays by remember { mutableStateOf(stressParams.delayDays.toFloat()) }
    var costDelta by remember { mutableStateOf(stressParams.costDelta.toFloat()) }
    var volumeDelta by remember { mutableStateOf(stressParams.volumeDeltaPercent.toFloat()) }

    val valleyDay = projection.find { it.isValley } ?: projection.firstOrNull()
    val totalIn = projection.sumOf { it.totalIn }
    val totalOut = projection.sumOf { it.totalOut }
    val coverage = if (totalOut > 0) (summary.bankBalance + totalIn) / totalOut else 1.0

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        contentPadding = PaddingValues(vertical = 12.dp)
    ) {
        // Tarjeta Simulador
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = ExecutiveCardBg)
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            "🎛️ SIMULADOR DE ESTRÉS DE CAJA",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = ExecutiveTextMuted
                        )
                        TextButton(
                            onClick = {
                                delayDays = 0f
                                costDelta = 0f
                                volumeDelta = 0f
                                onUpdateStress(0, 0.0, 0)
                            }
                        ) {
                            Text("Reset", fontSize = 10.sp, color = ExecutivePrimary)
                        }
                    }

                    // Slider 1: Retraso Cobranza
                    Text("Retraso Cobranza Clientes: +${delayDays.toInt()} Días", fontSize = 11.sp, color = Color.White)
                    Slider(
                        value = delayDays,
                        onValueChange = {
                            delayDays = it
                            onUpdateStress(it.toInt(), costDelta.toDouble(), volumeDelta.toInt())
                        },
                        valueRange = 0f..15f,
                        steps = 14
                    )

                    // Slider 2: Costo Diesel
                    val sign = if (costDelta >= 0) "+" else ""
                    Text("Variación Costo Diesel: $sign$${String.format(Locale.US, "%.2f", costDelta)}/L", fontSize = 11.sp, color = Color.White)
                    Slider(
                        value = costDelta,
                        onValueChange = {
                            costDelta = it
                            onUpdateStress(delayDays.toInt(), it.toDouble(), volumeDelta.toInt())
                        },
                        valueRange = -1.0f..1.50f
                    )

                    // Slider 3: Volumen
                    val volSign = if (volumeDelta >= 0) "+" else ""
                    Text("Variación Volumen Litros: $volSign${volumeDelta.toInt()}%", fontSize = 11.sp, color = Color.White)
                    Slider(
                        value = volumeDelta,
                        onValueChange = {
                            volumeDelta = it
                            onUpdateStress(delayDays.toInt(), costDelta.toDouble(), it.toInt())
                        },
                        valueRange = -30f..30f
                    )
                }
            }
        }

        // Métricas Proyectadas
        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                KpiMiniCard(
                    title = "VALLE CRÍTICO (SALDO MÍN)",
                    value = DataRepository.formatCurrency(valleyDay?.endBalance ?: 0.0),
                    caption = "Día ${valleyDay?.dayNumber ?: 1}",
                    color = if ((valleyDay?.endBalance ?: 0.0) < 0) ExecutiveRed else ExecutivePrimary,
                    modifier = Modifier.weight(1f)
                )
                KpiMiniCard(
                    title = "COBERTURA 30D",
                    value = "${String.format(Locale.US, "%.2f", coverage)}x",
                    caption = "Entradas / Salidas",
                    color = if (coverage < 1.0) ExecutiveRed else ExecutiveGreen,
                    modifier = Modifier.weight(1f)
                )
            }
        }

        // Resumen de Proyección Diaria
        item {
            Text(
                "CALENDARIO DIARIO DE CAJA (30 DÍAS)",
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                color = ExecutiveTextMuted
            )
        }

        items(projection) { day ->
            val isValley = day.isValley
            val bgColor = if (isValley) ExecutiveSecondary.copy(alpha = 0.25f) else ExecutiveCardBg
            val borderColor = if (isValley) ExecutivePrimary else Color.Transparent

            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(8.dp),
                colors = CardDefaults.cardColors(containerColor = bgColor),
                border = if (isValley) CardDefaults.outlinedCardBorder().copy(brush = androidx.compose.ui.graphics.SolidColor(borderColor)) else null
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 12.dp, vertical = 8.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text("Día ${day.dayNumber}", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color.White)
                            if (isValley) {
                                Spacer(modifier = Modifier.width(6.dp))
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(4.dp))
                                        .background(ExecutivePrimary)
                                        .padding(horizontal = 4.dp, vertical = 1.dp)
                                ) {
                                    Text("VALLE", fontSize = 8.sp, fontWeight = FontWeight.Bold, color = ExecutiveDarkBg)
                                }
                            }
                        }
                        Text(
                            "+${DataRepository.formatCurrency(day.totalIn)} | -${DataRepository.formatCurrency(day.totalOut)}",
                            fontSize = 10.sp,
                            color = ExecutiveTextMuted
                        )
                    }

                    Text(
                        DataRepository.formatCurrency(day.endBalance),
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Bold,
                        color = if (day.endBalance < 0) ExecutiveRed else if (day.endBalance < summary.safetyCashThreshold) ExecutiveYellow else Color.White
                    )
                }
            }
        }
    }
}

// -------------------------------------------------------------
// 3. PANTALLA MATRIZ DE KPIS
// -------------------------------------------------------------
@Composable
fun KpisScreen() {
    val kpiList = listOf(
        Triple("1. Cash Runway (Días de Vida)", "Saldo en Bancos / Gasto Promedio Diario", "Mide cuántos días puede operar la distribuidora sin recibir un solo cobro adicional. Umbral verde > 21 días."),
        Triple("2. Margen Bruto por Litro ($/L)", "(Ingreso Total - Costo Diesel - Flete) / Litros", "Ganancia unitaria neta por cada litro comercializado tras pagar refinería y logística. Meta > $1.80/L."),
        Triple("3. Cobertura de Pagos (30D)", "(Caja + Cobranza Prevista) / Pagos Comprometidos", "Garantiza no caer en default con compras de producto, nóminas e impuestos en 30 días. Meta > 1.30x."),
        Triple("4. Descalce Financiero (DSO vs DPO)", "Días Cobro Cartera - Días Pago Terminal", "Brecha de días entre lo que tardamos en cobrar a clientes y lo que nos da la terminal. Meta ≤ 7 días."),
        Triple("5. Mermas y Faltantes (%)", "(Litros Comprados - Litros Entregados) / Comprados * 100", "Control de evaporación o descalibración en descarga de pipas. Meta < 0.30%.")
    )

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(10.dp),
        contentPadding = PaddingValues(vertical = 12.dp)
    ) {
        item {
            Text(
                "MATRIZ DE KPIS ESTRATÉGICOS (CFO)",
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                color = ExecutiveTextMuted
            )
        }

        items(kpiList) { (name, formula, desc) ->
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(containerColor = ExecutiveCardBg)
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text(name, fontSize = 13.sp, fontWeight = FontWeight.Bold, color = ExecutivePrimary)
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(desc, fontSize = 11.sp, color = Color(0xFFCBD5E1), lineHeight = 15.sp)
                    Spacer(modifier = Modifier.height(8.dp))
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(6.dp))
                            .background(Color(0xFF0F172A))
                            .padding(8.dp)
                    ) {
                        Text(formula, fontSize = 11.sp, fontFamily = FontFamily.Monospace, color = ExecutiveAccent)
                    }
                }
            }
        }
    }
}

// -------------------------------------------------------------
// 4. PANTALLA CAPTURA RÁPIDA DE OPERACIONES
// -------------------------------------------------------------
@Composable
fun CaptureScreen(
    operations: List<OperationRecord>,
    clients: List<ClientCredit>,
    onSaveOperation: (Int, Double, Double, Double, Double, Double, Double) -> Unit
) {
    var litersText by remember { mutableStateOf("35000") }
    var sellPriceText by remember { mutableStateOf("24.50") }
    var buyCostText by remember { mutableStateOf("22.10") }
    var freightText by remember { mutableStateOf("0.55") }
    var collectedText by remember { mutableStateOf("750000") }
    var paymentsText by remember { mutableStateOf("820000") }
    var shrinkageText by remember { mutableStateOf("0.20") }
    var showMessage by remember { mutableStateOf(false) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        contentPadding = PaddingValues(vertical = 12.dp)
    ) {
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = ExecutiveCardBg)
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text("📝 REGISTRO DIARIO DE OPERACIONES", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = ExecutiveTextMuted)
                    Spacer(modifier = Modifier.height(10.dp))

                    OutlinedTextField(
                        value = litersText,
                        onValueChange = { litersText = it },
                        label = { Text("Litros Vendidos Hoy") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                        modifier = Modifier.fillMaxWidth()
                    )

                    Spacer(modifier = Modifier.height(6.dp))
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(
                            value = sellPriceText,
                            onValueChange = { sellPriceText = it },
                            label = { Text("Precio Venta ($/L)") },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                            modifier = Modifier.weight(1f)
                        )
                        OutlinedTextField(
                            value = buyCostText,
                            onValueChange = { buyCostText = it },
                            label = { Text("Costo Terminal ($/L)") },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                            modifier = Modifier.weight(1f)
                        )
                    }

                    Spacer(modifier = Modifier.height(6.dp))
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(
                            value = collectedText,
                            onValueChange = { collectedText = it },
                            label = { Text("Cobranza ($)") },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            modifier = Modifier.weight(1f)
                        )
                        OutlinedTextField(
                            value = paymentsText,
                            onValueChange = { paymentsText = it },
                            label = { Text("Pagos Salidas ($)") },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            modifier = Modifier.weight(1f)
                        )
                    }

                    Spacer(modifier = Modifier.height(12.dp))
                    Button(
                        onClick = {
                            val l = litersText.toIntOrNull() ?: 35000
                            val sp = sellPriceText.toDoubleOrNull() ?: 24.50
                            val bc = buyCostText.toDoubleOrNull() ?: 22.10
                            val f = freightText.toDoubleOrNull() ?: 0.55
                            val col = collectedText.toDoubleOrNull() ?: 700000.0
                            val pay = paymentsText.toDoubleOrNull() ?: 800000.0
                            val sh = shrinkageText.toDoubleOrNull() ?: 0.20

                            onSaveOperation(l, sp, bc, f, col, pay, sh)
                            showMessage = true
                        },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(8.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = ExecutiveSecondary)
                    ) {
                        Text("Guardar y Recalcular Tablero", fontWeight = FontWeight.Bold)
                    }

                    if (showMessage) {
                        Spacer(modifier = Modifier.height(8.dp))
                        Text("✅ Registro guardado. Tablero actualizado.", fontSize = 11.sp, color = ExecutiveGreen)
                    }
                }
            }
        }

        item {
            Text("CARTERA DE CLIENTES B2B", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = ExecutiveTextMuted)
        }

        items(clients) { c ->
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(8.dp),
                colors = CardDefaults.cardColors(containerColor = ExecutiveCardBg)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 12.dp, vertical = 8.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(c.name, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color.White)
                        Text("Plazo: ${c.termsDays} días | Vence: Día ${c.dueDay}", fontSize = 10.sp, color = ExecutiveTextMuted)
                    }
                    Text(
                        DataRepository.formatCurrency(c.balanceDue),
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = ExecutivePrimary
                    )
                }
            }
        }
    }
}

// -------------------------------------------------------------
// 5. PANTALLA REPORTE & EXPORTACIÓN
// -------------------------------------------------------------
@Composable
fun ReportScreen(summary: FinancialSummary, onReset: () -> Unit) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        contentPadding = PaddingValues(vertical = 12.dp)
    ) {
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = ExecutiveCardBg)
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text("📊", fontSize = 32.sp)
                    Spacer(modifier = Modifier.height(4.dp))
                    Text("MÓDULO DE REPORTES Y EXCEL", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = Color.White)
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        "Estructura lista para exportar y compartir con el Director General y el Consejo.",
                        fontSize = 11.sp,
                        color = ExecutiveTextMuted,
                        textAlign = androidx.compose.ui.text.style.TextAlign.Center
                    )
                }
            }
        }

        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(containerColor = ExecutiveCardBg)
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text("ESTRUCTURA DE HOJAS EN EXCEL / SHEETS", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = ExecutivePrimary)
                    Spacer(modifier = Modifier.height(8.dp))
                    Text("1. Resumen_Ejecutivo_CEO (Semáforos y Diagnóstico)", fontSize = 11.sp, color = Color.White)
                    Text("2. Flujo_Caja_30D (Día por día con entradas, compras y saldo)", fontSize = 11.sp, color = Color.White)
                    Text("3. Registro_Diario_Diesel (Litros, márgenes $/L y mermas)", fontSize = 11.sp, color = Color.White)
                    Text("4. Cartera_Clientes_B2B (Plazos de crédito y saldos comprometidos)", fontSize = 11.sp, color = Color.White)
                }
            }
        }

        item {
            OutlinedButton(
                onClick = onReset,
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(8.dp),
                colors = ButtonDefaults.outlinedButtonColors(contentColor = ExecutiveRed)
            ) {
                Text("Restablecer Valores de Demostración")
            }
        }
    }
}
